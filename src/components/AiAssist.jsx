// "With ChatGPT or Claude": the student tells their story, copies a ready-made prompt,
// pastes the AI's answer back, and the code checks every option.
// This tool sends nothing anywhere; the student copies and pastes by hand.

import { useMemo } from 'react';
import { copyText } from '../lib/exportText.js';
import { getFit } from '../lib/fit.js';
import { buildPrompt, checkOption, parseAiAnswer, usedOpeningVerbs } from '../lib/prompt.js';
import { KEYS, readStored, useLocalStorage, writeStored } from '../lib/storage.js';
import { countChars, hasNumber, makeId } from '../lib/text.js';
import { useFlash } from '../lib/useFlash.js';
import { SectionTitle } from './Fields.jsx';
import { FitBadge } from './FitMeter.jsx';
import VoiceField from './VoiceField.jsx';

const ISSUE_STYLE = { error: 'text-rose-700', warning: 'text-amber-700' };

export default function AiAssist({ template, points, setPoints, onOpenInFitter, onGoTo }) {
  const { settings, measure, limits } = template;
  const [story, setStory] = useLocalStorage(KEYS.aiStory, '');
  const [answer, setAnswer] = useLocalStorage(KEYS.aiAnswer, '');
  const [copyMessage, flashCopy] = useFlash(4000);
  const [saveMessage, flashSave] = useFlash();

  const prompt = useMemo(
    () => buildPrompt({ story, settings, usedVerbs: usedOpeningVerbs(points) }),
    [story, settings, points],
  );
  const options = useMemo(() => parseAiAnswer(answer), [answer]);
  const hasStory = story.trim().length > 0;

  async function copyPrompt() {
    const ok = await copyText(prompt);
    flashCopy(ok ? 'Prompt copied. Paste it into ChatGPT or Claude.' : 'Could not copy. Select the prompt below and copy it by hand.');
  }

  function save(text) {
    setPoints((list) => [...list, { id: makeId(), text, createdAt: Date.now() }]);
    flashSave(`Saved as point ${points.length + 1} in My CV points`);
  }

  function checkAllInChecker() {
    const text = options.map((o) => o.text).join('\n');
    const current = readStored(KEYS.checkerText, '');
    if (current.trim() && current.trim() !== text && !window.confirm('Replace the text in Quality Check’s paste box with these options?')) {
      return;
    }
    writeStored(KEYS.checkerText, text);
    writeStored(KEYS.checkerMode, 'paste');
    onGoTo('checker');
  }

  // Group options under the "Point 1: ..." headings the AI wrote.
  const groups = [];
  for (const o of options) {
    const last = groups.at(-1);
    if (last && last.heading === o.heading) last.items.push(o);
    else groups.push({ heading: o.heading, items: [o] });
  }

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <SectionTitle sub="Write or speak everything about one or more experiences: the situation, what you did, tools, numbers and results.">
          1. Tell your story
        </SectionTitle>
        <VoiceField
          id="ai-story"
          label="Your story"
          value={story}
          onChange={setStory}
          multiline
          rows={8}
          placeholder="In my summer job at a D2C startup, I led a team of 6 to redesign the app's onboarding. We tested 3 versions in Figma. Drop-offs fell from 40% to 22% in 3 months…"
        />
        {hasStory && !hasNumber(story) && (
          <p className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
            Your story has no figures yet. The AI is told to ask you for them, but adding real ones here first (how
            much, how many, over what period) saves a round.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-primary" onClick={copyPrompt} disabled={!hasStory}>
            Copy prompt for ChatGPT / Claude
          </button>
          {copyMessage && <span className="text-sm text-emerald-700">{copyMessage}</span>}
        </div>
        <p className="text-xs text-slate-500">
          Copying sends nothing. When you paste the prompt into ChatGPT or Claude, your story goes to that service.
        </p>
        {hasStory && (
          <details className="rounded-lg border border-slate-200">
            <summary className="cursor-pointer px-3 py-2 text-sm text-slate-700">See the prompt</summary>
            <pre className="max-h-80 overflow-auto border-t border-slate-200 bg-slate-50 p-3 text-xs whitespace-pre-wrap text-slate-800">
              {prompt}
            </pre>
          </details>
        )}
      </section>

      <section className="card space-y-3">
        <SectionTitle sub="Paste the AI's whole reply. The tool picks out the points and checks each one with the same rules as the Line Fitter and Quality Check.">
          2. Paste the AI’s answer
        </SectionTitle>
        <textarea
          id="ai-answer"
          aria-label="The AI's answer"
          className="input min-h-40 text-sm"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={'Point 1: Onboarding redesign\n- Led a 6-member team to redesign onboarding in Figma, cutting drop-offs from 40% to 22%\n- …'}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-secondary" onClick={checkAllInChecker} disabled={!options.length}>
            Check all together in Quality Check
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setAnswer('')}
            disabled={!answer}
          >
            Clear
          </button>
          {saveMessage && <span className="text-sm text-emerald-700">{saveMessage}</span>}
        </div>

        {answer.trim() && options.length === 0 && (
          <p className="text-sm text-amber-800">
            No CV points found in this text. If the AI asked you questions, answer them there first, then paste its
            final list (the lines starting with “-”).
          </p>
        )}

        {groups.map((group, g) => (
          <div key={`${group.heading}-${g}`} className="space-y-2">
            {group.heading && <h3 className="pt-2 text-sm font-semibold text-slate-800">{group.heading}</h3>}
            <ol className="space-y-2">
              {group.items.map((o) => {
                const fit = getFit(o.text, measure, limits);
                const issues = checkOption(o.text, story);
                return (
                  <li key={o.text} className="rounded-lg border border-slate-200 p-3">
                    <p className="text-sm text-slate-900">{o.text}</p>
                    {issues.length > 0 && (
                      <ul className="mt-1 space-y-0.5">
                        {issues.map((issue) => (
                          <li key={issue.message} className={`text-xs ${ISSUE_STYLE[issue.severity]}`}>
                            {issue.severity === 'error' ? '✕' : '!'} {issue.message}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <FitBadge fit={fit} />
                      <span className="hint">{countChars(o.text)} chars</span>
                      <div className="ml-auto flex gap-2">
                        <button type="button" className="btn btn-secondary px-2.5 py-1" onClick={() => onOpenInFitter(o.text)}>
                          Edit in Line Fitter
                        </button>
                        <button type="button" className="btn btn-primary px-2.5 py-1" onClick={() => save(o.text)}>
                          Save point
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </section>
    </div>
  );
}
