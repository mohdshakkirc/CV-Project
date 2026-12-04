// One point's results in the Quality Checker: the text with problem words coloured,
// then each issue with a short tip.

import { splitByHighlights } from '../lib/checker.js';
import { countChars } from '../lib/text.js';
import { FitBadge } from './FitMeter.jsx';

const HIGHLIGHT = {
  weak: 'rounded bg-amber-100 px-0.5',
  tense: 'underline decoration-rose-500 decoration-wavy underline-offset-2',
  repeat: 'rounded bg-violet-100 px-0.5',
};

const SEVERITY = {
  error: { icon: '✕', badge: 'bg-rose-100 text-rose-700', label: 'Problem' },
  warning: { icon: '!', badge: 'bg-amber-100 text-amber-800', label: 'Warning' },
  info: { icon: 'i', badge: 'bg-slate-100 text-slate-600', label: 'Note' },
};

export default function PointReport({ result, onOpenInFitter }) {
  const { number, text, issues, highlights, fit } = result;
  const parts = splitByHighlights(text, highlights);
  const serious = issues.filter((i) => i.severity !== 'info');

  return (
    <li className="card p-3 sm:p-4">
      <div className="flex gap-2 text-sm text-slate-900">
        <span className="shrink-0 font-medium text-slate-400">{number}.</span>
        <p className="min-w-0 break-words">
          {parts.map((part, i) =>
            part.kind ? (
              <span key={i} className={HIGHLIGHT[part.kind]}>
                {part.text}
              </span>
            ) : (
              <span key={i}>{part.text}</span>
            ),
          )}
        </p>
      </div>

      {serious.length === 0 && <p className="mt-2 text-sm font-medium text-emerald-700">✓ No problems found</p>}

      {issues.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {issues.map((issue, i) => {
            const s = SEVERITY[issue.severity];
            return (
              <li key={i} className="flex gap-2 text-sm">
                <span
                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${s.badge}`}
                  title={s.label}
                  aria-label={s.label}
                >
                  {s.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-slate-800">{issue.message}</p>
                  {issue.tip && <p className="text-xs text-slate-500">{issue.tip}</p>}
                  {issue.alternatives?.length > 0 && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      Unused verbs from the same category:{' '}
                      {issue.alternatives.map((v) => (
                        <span key={v} className="mr-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 font-medium">
                          {v}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2">
        <FitBadge fit={fit} short />
        <span className="hint">{countChars(text)} chars</span>
        <button type="button" className="btn btn-ghost ml-auto px-2 py-1 text-indigo-700" onClick={onOpenInFitter}>
          Fix in Line Fitter →
        </button>
      </div>
    </li>
  );
}
