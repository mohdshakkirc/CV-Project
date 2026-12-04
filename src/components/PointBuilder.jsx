import { useMemo } from 'react';
import { analyseResult, buildVersions, numberPhrase } from '../lib/builder.js';
import { findWeakPhrases, openingVerb } from '../lib/checker.js';
import { getFit } from '../lib/fit.js';
import { KEYS, useLocalStorage } from '../lib/storage.js';
import { cleanPoint, countChars, makeId, phraseRegex } from '../lib/text.js';
import { useFlash } from '../lib/useFlash.js';
import { categoriesOf } from '../lib/verbs.js';
import { FitBadge } from './FitMeter.jsx';
import { SectionTitle } from './Fields.jsx';
import VerbPicker from './VerbPicker.jsx';
import VoiceField from './VoiceField.jsx';
import AiAssist from './AiAssist.jsx';

export const EMPTY_FORM = { verb: '', what: '', tool: '', number: '', result: '' };

/** One line of advice about the chosen verb. Returns { tone, text } or null. */
function verbAdvice(verbText, points) {
  const word = cleanPoint(verbText).split(' ')[0];
  if (!word) return null;
  const opening = openingVerb(word);
  if (opening.kind === 'weak' || opening.kind === 'none') {
    return { tone: 'warn', text: `“${word}” is not a strong action verb. Pick one from the list.` };
  }
  if (opening.tense === 'present' || opening.tense === 'ing') {
    return { tone: 'warn', text: `Use the past tense: “${opening.pastForm}”.` };
  }
  const used = points.filter((p) => phraseRegex(word).test(p.text)).length;
  const category = opening.listed ? categoriesOf(opening.pastForm || word).join(', ') : '';
  const parts = [category ? `${category} verb.` : 'Not in the verb list; fine if it is a strong past-tense verb.'];
  if (used) parts.push(`Already used in ${used} of your saved points.`);
  return { tone: used ? 'warn' : 'ok', text: parts.join(' ') };
}

/** The guided form: five boxes in, two or three versions out. */
function GuidedForm({ template, points, setPoints, onOpenInFitter }) {
  const { measure, limits } = template;
  const [storedForm, setForm] = useLocalStorage(KEYS.builderForm, EMPTY_FORM);
  const form = useMemo(() => ({ ...EMPTY_FORM, ...storedForm }), [storedForm]);
  const [message, flash] = useFlash();
  const set = (field) => (value) => setForm((f) => ({ ...EMPTY_FORM, ...f, [field]: value }));

  const versions = useMemo(() => buildVersions(form), [form]);
  const advice = verbAdvice(form.verb, points);
  const resultKind = analyseResult(form.result).kind;
  const noNumber = !cleanPoint(form.number);
  // "by 18%" with no result reads oddly: 18% of what?
  const changeWithoutResult = resultKind === 'none' && /^(by|from)\b/.test(numberPhrase(form.number));

  function save(text) {
    setPoints((list) => [...list, { id: makeId(), text, createdAt: Date.now() }]);
    flash(`Saved as point ${points.length + 1} in My CV points`);
  }

  function clearForm() {
    if (Object.values(form).some(Boolean) && !window.confirm('Clear all the boxes?')) return;
    setForm(EMPTY_FORM);
  }

  return (
    <div className="space-y-4">
      <section className="card space-y-4">
        <SectionTitle sub="Fill in the boxes; the tool arranges them into CV points. Use the mic to speak instead of typing.">
          Build a point
        </SectionTitle>

        <div>
          <label htmlFor="builder-verb" className="label">
            Action verb
          </label>
          <VerbPicker id="builder-verb" value={form.verb} onChange={set('verb')} />
          {advice && (
            <p className={`mt-1 text-xs ${advice.tone === 'warn' ? 'text-amber-700' : 'text-slate-500'}`}>{advice.text}</p>
          )}
        </div>

        <VoiceField
          id="builder-what"
          label="What did you do?"
          value={form.what}
          onChange={set('what')}
          multiline
          placeholder="a 6-member team to redesign the app onboarding flow"
          hint="The task or project, written as it should read after the verb."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <VoiceField
            id="builder-tool"
            label="Platform or tool"
            optional
            value={form.tool}
            onChange={set('tool')}
            placeholder="Figma, Excel, Python, SAP"
            hint="“using” is added unless you start with in, on or with."
          />
          <VoiceField
            id="builder-number"
            label="Number or metric"
            value={form.number}
            onChange={set('number')}
            placeholder="18%, 40 stores, INR 2.4 lakh"
            hint="Type it as it should read. “18%” becomes “by 18%”, “3 months” becomes “in 3 months”."
          />
        </div>

        {noNumber && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
            <p className="font-medium">Can you add a figure?</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li>By how much did something change? (%, INR, time saved)</li>
              <li>How many? (people, users, stores, cities, events)</li>
              <li>Over what period? (weeks, months, a quarter)</li>
            </ul>
            <p className="mt-1 text-xs text-sky-800">Only use a real figure you can prove. This tool never makes one up.</p>
          </div>
        )}

        <VoiceField
          id="builder-result"
          label="Result or impact"
          optional
          value={form.result}
          onChange={set('result')}
          placeholder="cut drop-offs"
          hint={
            resultKind === 'phrase'
              ? 'Tip: start with a verb (“cut drop-offs”, “raised NPS”) to get a “result first” version too.'
              : 'Start with a verb for the most versions: “cut drop-offs”, “raised NPS”.'
          }
        />

        <div className="flex justify-end">
          <button type="button" className="btn btn-ghost" onClick={clearForm}>
            Clear boxes
          </button>
        </div>
      </section>

      <section className="card">
        <SectionTitle sub="Pick the version that reads best, then save it or fine-tune it in the Line Fitter.">
          Versions
        </SectionTitle>
        {message && <p className="mb-2 text-sm text-emerald-700">{message}</p>}
        {changeWithoutResult && versions.length > 0 && (
          <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            “{numberPhrase(form.number)}” is a change. Add what changed in the Result box, e.g. “cut drop-offs”.
          </p>
        )}
        {versions.length === 0 ? (
          <p className="text-sm text-slate-600">Choose a verb and say what you did to see versions here.</p>
        ) : (
          <ol className="space-y-3">
            {versions.map((v) => {
              const fit = getFit(v.text, measure, limits);
              const weak = findWeakPhrases(v.text);
              return (
                <li key={v.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{v.label}</p>
                  <p className="mt-1 text-sm text-slate-900">{v.text}</p>
                  {weak.length > 0 && (
                    <p className="mt-1 text-xs text-amber-700">
                      Weak phrase: {weak.map((w) => `“${w.phrase}”`).join(', ')}. {weak[0].tip}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <FitBadge fit={fit} />
                    <span className="hint">{countChars(v.text)} chars</span>
                    <div className="ml-auto flex gap-2">
                      <button type="button" className="btn btn-secondary px-2.5 py-1" onClick={() => onOpenInFitter(v.text)}>
                        Edit in Line Fitter
                      </button>
                      <button type="button" className="btn btn-primary px-2.5 py-1" onClick={() => save(v.text)}>
                        Save point
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

const MODES = [
  ['form', 'Guided form'],
  ['ai', 'With ChatGPT or Claude'],
];

export default function PointBuilder(props) {
  const [mode, setMode] = useLocalStorage(KEYS.builderMode, 'form');
  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5" role="group" aria-label="How to write">
        {MODES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            className={`rounded-md px-3 py-1.5 text-sm ${mode === value ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}
            aria-pressed={mode === value}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === 'ai' ? <AiAssist {...props} /> : <GuidedForm {...props} />}
    </div>
  );
}
