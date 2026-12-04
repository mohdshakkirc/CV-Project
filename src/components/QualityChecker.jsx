import { useMemo, useState } from 'react';
import { checkCv, isHeading, ISSUE_TYPES } from '../lib/checker.js';
import { KEYS, useLocalStorage } from '../lib/storage.js';
import { cleanPoint, makeId } from '../lib/text.js';
import { useFlash } from '../lib/useFlash.js';
import PointReport from './PointReport.jsx';

function Tile({ label, value, total, good }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`mt-0.5 text-xl font-semibold ${good ? 'text-emerald-700' : 'text-slate-900'}`}>
        {value}
        {total != null && <span className="text-sm font-normal text-slate-400"> / {total}</span>}
      </p>
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-xs font-medium ${
        active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  );
}

export default function QualityChecker({ template, points, setPoints, onOpenInFitter }) {
  const { measure, limits } = template;
  const [storedMode, setMode] = useLocalStorage(KEYS.checkerMode, null);
  const [pasted, setPasted] = useLocalStorage(KEYS.checkerText, '');
  const [filter, setFilter] = useState('all');
  const [message, flash] = useFlash(3500);
  const mode = storedMode || (points.length ? 'saved' : 'paste');

  // The points to check, and (for saved points) their ids so they can be edited.
  const { texts, ids, headings } = useMemo(() => {
    if (mode === 'saved') return { texts: points.map((p) => p.text), ids: points.map((p) => p.id), headings: 0 };
    const lines = pasted.split(/\r?\n/).filter((l) => cleanPoint(l));
    const kept = lines.filter((l) => !isHeading(l));
    return { texts: kept.map(cleanPoint), ids: [], headings: lines.length - kept.length };
  }, [mode, points, pasted]);

  const { results, summary } = useMemo(() => checkCv(texts, measure, limits), [texts, measure, limits]);

  const withIssues = results.filter((r) => r.issues.some((i) => i.severity !== 'info'));
  const shown =
    filter === 'all'
      ? results
      : filter === 'issues'
        ? withIssues
        : results.filter((r) => r.issues.some((i) => i.type === filter && i.severity !== 'info'));

  function saveAsMyPoints() {
    if (!texts.length) return;
    if (
      points.length &&
      !window.confirm(
        `Replace your ${points.length} saved points with these ${texts.length}?\n\nCancel keeps your saved points as they are.`,
      )
    ) {
      return;
    }
    // Reuse the id of a saved point with the same text, so its interview answers stay attached.
    const existing = new Map(points.map((p) => [p.text, p]));
    setPoints(texts.map((text) => existing.get(text) || { id: makeId(), text, createdAt: Date.now() }));
    setMode('saved');
    flash(`Saved ${texts.length} points to My CV points`);
  }

  return (
    <div className="space-y-4">
      {/* Source */}
      <section className="card">
        <div className="inline-flex rounded-lg border border-slate-300 p-0.5" role="group" aria-label="Points to check">
          {[
            ['saved', `My CV points (${points.length})`],
            ['paste', 'Paste text'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setMode(value);
                setFilter('all');
              }}
              className={`rounded-md px-3 py-1 text-sm ${mode === value ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}
              aria-pressed={mode === value}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'saved' ? (
          <p className="mt-3 text-sm text-slate-600">
            {points.length
              ? 'Checking the points saved in the Line Fitter. Fix a point there and this page updates by itself.'
              : 'No saved points yet. Save points in the Line Fitter, or switch to “Paste text”.'}
          </p>
        ) : (
          <div className="mt-3">
            <label htmlFor="checker-text" className="label">
              Paste your whole CV, one point per line
            </label>
            <textarea
              id="checker-text"
              className="input min-h-48 font-mono text-sm sm:text-xs"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              placeholder={'Led a 6-member team to cut onboarding time by 30% in 2 months\nBuilt a pricing model in Excel for 40 SKUs, lifting margin by 3 pp'}
            />
            <p className="hint mt-1">
              Bullet symbols are removed. Lines in ALL CAPS or ending in “:” are treated as headings and skipped
              {headings > 0 && ` (${headings} skipped)`}.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-primary" onClick={saveAsMyPoints} disabled={!texts.length}>
                Save as My CV points
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setPasted('')}
                disabled={!pasted}
              >
                Clear
              </button>
            </div>
          </div>
        )}
        {message && <p className="mt-2 text-sm text-emerald-700">{message}</p>}
      </section>

      {results.length > 0 && (
        <>
          {/* Summary */}
          <section className="card space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Tile label="Points" value={summary.total} />
              <Tile
                label="With a number"
                value={summary.withNumbers}
                total={summary.total}
                good={summary.withNumbers === summary.total}
              />
              <Tile
                label="Fit on one line"
                value={summary.fitting}
                total={summary.total}
                good={summary.fitting === summary.total}
              />
              <Tile label="No problems" value={summary.clean} total={summary.total} good={summary.clean === summary.total} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-800">Verbs used more than once</h2>
              {summary.repeatedVerbs.length === 0 ? (
                <p className="mt-1 text-sm text-emerald-700">None. Good variety.</p>
              ) : (
                <ul className="mt-1 flex flex-wrap gap-2">
                  {summary.repeatedVerbs.map((v) => (
                    <li key={v.verb} className="rounded-lg bg-violet-50 px-2.5 py-1 text-sm text-violet-900">
                      <strong>{v.verb}</strong> ×{v.count}{' '}
                      <span className="text-xs text-violet-700">(points {v.points.join(', ')})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-800">Show</h2>
              <div className="mt-1 flex flex-wrap gap-2">
                <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
                  All ({results.length})
                </FilterChip>
                <FilterChip active={filter === 'issues'} onClick={() => setFilter('issues')}>
                  With problems ({withIssues.length})
                </FilterChip>
                {Object.entries(ISSUE_TYPES).map(
                  ([type, label]) =>
                    summary.issueCounts[type] > 0 && (
                      <FilterChip key={type} active={filter === type} onClick={() => setFilter(type)}>
                        {label} ({summary.issueCounts[type]})
                      </FilterChip>
                    ),
                )}
              </div>
            </div>
          </section>

          {/* Per point */}
          {shown.length === 0 ? (
            <p className="text-sm text-slate-600">No points match this filter.</p>
          ) : (
            <ol className="space-y-3">
              {shown.map((result) => (
                <PointReport
                  key={`${result.number}:${result.text}`}
                  result={result}
                  onOpenInFitter={() => onOpenInFitter(result.text, ids[result.number - 1] || null)}
                />
              ))}
            </ol>
          )}
          <p className="hint">
            Colours in the text: <span className="rounded bg-amber-100 px-1">weak phrase</span>{' '}
            <span className="rounded bg-violet-100 px-1">repeated verb</span>{' '}
            <span className="underline decoration-rose-500 decoration-wavy">tense</span>
          </p>
        </>
      )}
    </div>
  );
}
