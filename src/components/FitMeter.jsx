// Shows how well a point fills its line: a status badge, a fill bar and the counts.

import { checkRange, countChars, countWords } from '../lib/text.js';

const STYLES = {
  fits: { badge: 'bg-emerald-100 text-emerald-800', bar: 'bg-emerald-500' },
  long: { badge: 'bg-rose-100 text-rose-800', bar: 'bg-rose-500' },
  short: { badge: 'bg-amber-100 text-amber-900', bar: 'bg-amber-400' },
  empty: { badge: 'bg-slate-100 text-slate-600', bar: 'bg-slate-300' },
};

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function statusText(fit) {
  if (fit.status === 'long') return `Too long by ~${plural(fit.overChars, 'character')}`;
  if (fit.status === 'short') return `Too short by ~${plural(fit.underChars, 'character')}`;
  if (fit.status === 'fits') return 'Fits on one line';
  return 'Nothing to measure yet';
}

export function FitBadge({ fit, short = false }) {
  let label = statusText(fit);
  if (short) {
    label = { fits: 'Fits', long: `Long +${fit.overChars}`, short: `Short −${fit.underChars}`, empty: '—' }[fit.status];
  }
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[fit.status].badge}`}>
      {label}
    </span>
  );
}

function Count({ label, value, min, max }) {
  const range = checkRange(value, min, max);
  const colour = range === 'within' ? 'text-emerald-700' : range === 'unset' ? 'text-slate-700' : 'text-amber-700';
  const target = range === 'unset' ? '' : ` (target ${min || 0}–${max || '∞'})`;
  return (
    <span className="text-slate-600">
      {label}: <strong className={colour}>{value}</strong>
      <span className="text-xs">{target}</span>
    </span>
  );
}

// The bar runs from 0% to 115% of the line, so an overflow is still visible.
const BAR_SCALE = 115;

export default function FitMeter({ fit, settings }) {
  const fill = Math.min(fit.fillPercent, BAR_SCALE);
  const minFill = Math.min(Number(settings.minFillPercent) || 0, 100);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STYLES[fit.status].badge}`} aria-live="polite">
          {statusText(fit)}
        </span>
        {fit.status !== 'empty' && (
          <span className="text-sm text-slate-600">
            {Math.round(fit.fillPercent)}% of the line used
            {fit.status !== 'long' && ` · room for ~${plural(fit.spareChars, 'more character')}`}
          </span>
        )}
      </div>

      <div className="relative mt-3 h-3 rounded-full bg-slate-100" aria-hidden="true">
        <div className={`h-3 rounded-full transition-all ${STYLES[fit.status].bar}`} style={{ width: `${(fill / BAR_SCALE) * 100}%` }} />
        <div
          className="absolute -top-1 -bottom-1 border-l border-dashed border-slate-500"
          style={{ left: `${(minFill / BAR_SCALE) * 100}%` }}
          title="Minimum fill"
        />
        <div className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-slate-900" style={{ left: `${(100 / BAR_SCALE) * 100}%` }} title="End of line" />
      </div>
      <div className="relative mt-1 h-4 text-[11px] whitespace-nowrap text-slate-400" aria-hidden="true">
        <span className="absolute left-0">0%</span>
        <span className="absolute -translate-x-full pr-1" style={{ left: `${(minFill / BAR_SCALE) * 100}%` }}>
          min {minFill}%
        </span>
        <span className="absolute pl-1.5" style={{ left: `${(100 / BAR_SCALE) * 100}%` }}>
          end
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Count label="Characters" value={countChars(fit.text)} min={settings.charMin} max={settings.charMax} />
        <Count label="Words" value={countWords(fit.text)} min={settings.wordMin} max={settings.wordMax} />
      </div>
    </div>
  );
}
