import { useMemo } from 'react';
import { getFit } from '../lib/fit.js';
import { applyAllInGroup, getLengthenOptions, getShortenOptions } from '../lib/suggest.js';
import { cleanPoint, makeId } from '../lib/text.js';
import { fromPx, round } from '../lib/units.js';
import { useFlash } from '../lib/useFlash.js';
import FitMeter from './FitMeter.jsx';
import LinePreview from './LinePreview.jsx';
import PointsList from './PointsList.jsx';
import SuggestionPanel from './SuggestionPanel.jsx';

export const EMPTY_DRAFT = { text: '', editingId: null, history: [] };

export default function LineFitter({ template, draft, setDraft, points, setPoints, onOpenSettings }) {
  const { settings, measure, limits, fontAvailable } = template;
  const [message, flash] = useFlash();

  const text = cleanPoint(draft.text);
  const fit = getFit(text, measure, limits);
  const editing = points.find((p) => p.id === draft.editingId) || null;
  const history = draft.history || [];

  const options = useMemo(() => {
    if (fit.status === 'long') return { mode: 'shorten', ...getShortenOptions(text, measure, limits) };
    if (fit.status === 'short') return { mode: 'lengthen', ...getLengthenOptions(text, measure, limits) };
    return null;
  }, [fit.status, text, measure, limits]);

  // Typing: keep it to one line.
  const onType = (value) => setDraft((d) => ({ ...d, text: value.replace(/[\r\n]+/g, ' ') }));

  // Applying a fix: remember the old text so it can be undone.
  const applyText = (newText) =>
    setDraft((d) => ({ ...d, text: newText, history: [...(d.history || []), d.text].slice(-30) }));

  const undo = () =>
    setDraft((d) => {
      const past = [...(d.history || [])];
      const previous = past.pop();
      return previous == null ? d : { ...d, text: previous, history: past };
    });

  function save() {
    if (!text) return;
    if (editing) {
      setPoints((list) => list.map((p) => (p.id === editing.id ? { ...p, text } : p)));
      flash('Point updated');
    } else {
      setPoints((list) => [...list, { id: makeId(), text, createdAt: Date.now() }]);
      flash('Point saved to My CV points');
    }
    setDraft(EMPTY_DRAFT);
  }

  function editPoint(point) {
    setDraft({ text: point.text, editingId: point.id, history: [] });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const unit = settings.unit;
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Measuring in <strong>{settings.fontName}</strong> {settings.fontSizePt}pt · line{' '}
        {round(fromPx(limits.maxWidth, unit), 2)} {unit}
        {limits.usingCalibration ? ' (calibrated)' : ''} ·{' '}
        <button type="button" className="text-indigo-700 underline" onClick={onOpenSettings}>
          change
        </button>
      </p>
      {!fontAvailable && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          ⚠ “{settings.fontName}” is not available in this browser, so these widths are not reliable. See the
          Template tab.
        </p>
      )}

      <section className="card space-y-4">
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="fitter-text" className="label">
              {editing ? 'Editing a saved point' : 'Your point'}
            </label>
            {editing && (
              <button type="button" className="text-sm text-indigo-700 underline" onClick={() => setDraft(EMPTY_DRAFT)}>
                Cancel edit
              </button>
            )}
          </div>
          <textarea
            id="fitter-text"
            className="input min-h-24"
            value={draft.text}
            onChange={(e) => onType(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            placeholder="Paste or type one CV point, e.g. Led a 6-member team to cut onboarding time by 30% in 2 months"
            spellCheck
          />
        </div>

        <FitMeter fit={fit} settings={settings} />
        {text && <LinePreview text={text} settings={settings} fit={fit} />}

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-primary" onClick={save} disabled={!text}>
            {editing ? 'Update point' : 'Save point'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={undo} disabled={!history.length}>
            Undo last fix
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setDraft(EMPTY_DRAFT)}
            disabled={!draft.text && !editing}
          >
            Clear
          </button>
          {message && <span className="text-sm text-emerald-700">{message}</span>}
        </div>
      </section>

      {options && (
        <SuggestionPanel
          mode={options.mode}
          options={options}
          onApply={applyText}
          onApplyAll={(groupId) => applyText(applyAllInGroup(text, groupId, measure))}
        />
      )}

      <PointsList
        points={points}
        setPoints={setPoints}
        template={template}
        onEdit={editPoint}
        editingId={draft.editingId}
      />
    </div>
  );
}
