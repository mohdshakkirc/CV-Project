// Lists the rule-based fixes for a point that is too long or too short.
// Each fix shows how it changes the width, with its own Apply button.

const SHORTEN_LETTERS = { articles: 'a', swaps: 'b', shortForms: 'c', verbs: 'd' };

function Effect({ item }) {
  const sign = item.deltaChars > 0 ? '+' : '−';
  const amount = Math.abs(item.deltaChars).toFixed(1);
  const result = {
    fits: ['✓ fits', 'text-emerald-700'],
    long: ['still long', 'text-rose-700'],
    short: ['short', 'text-amber-700'],
  }[item.status];
  return (
    <span className="text-xs whitespace-nowrap text-slate-600">
      {sign}
      {amount} ch · <span className={`font-semibold ${result[1]}`}>{result[0]}</span>
    </span>
  );
}

function Context({ context }) {
  return (
    <span className="text-xs text-slate-500">
      {context.before} <mark className="rounded bg-yellow-100 px-0.5 text-slate-800">{context.match}</mark>{' '}
      {context.after}
    </span>
  );
}

function Row({ item, onApply, highlight }) {
  return (
    <li className={`flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between ${highlight ? 'rounded-lg bg-emerald-50 px-2' : ''}`}>
      <div className="min-w-0">
        <div className="text-sm font-medium text-slate-800">{item.label}</div>
        <Context context={item.context} />
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Effect item={item} />
        <button type="button" className="btn btn-secondary px-2.5 py-1" onClick={() => onApply(item.newText)}>
          Apply
        </button>
      </div>
    </li>
  );
}

export default function SuggestionPanel({ mode, options, onApply, onApplyAll }) {
  const { groups, best, tips } = options;
  const hasAny = groups.some((g) => g.items.length > 0);
  const isShorten = mode === 'shorten';

  return (
    <section className="card">
      <h2 className="text-base font-semibold text-slate-900">
        {isShorten ? 'Ways to shorten this point' : 'Ways to fill the line'}
      </h2>
      <p className="mt-0.5 text-sm text-slate-600">
        “ch” is the change in width, counted in average characters of this point. Pick the smallest edit that fits.
      </p>

      {best && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">Smallest single fix that fits</p>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-medium text-slate-800">{best.label}</span>
            <button type="button" className="btn btn-primary px-2.5 py-1" onClick={() => onApply(best.newText)}>
              Apply
            </button>
          </div>
        </div>
      )}
      {isShorten && !best && hasAny && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          No single fix is enough on its own. Apply a few, or cut a detail that matters less.
        </p>
      )}
      {!hasAny && isShorten && (
        <p className="mt-3 text-sm text-slate-600">
          No rule-based fixes found. Try cutting a detail that matters less, or merging two ideas.
        </p>
      )}

      {groups.map(
        (group) =>
          group.items.length > 0 && (
            <div key={group.id} className="mt-4 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-800">
                  {isShorten && `${SHORTEN_LETTERS[group.id]}) `}
                  {group.title}
                </h3>
                {group.canApplyAll && group.items.length > 1 && (
                  <button type="button" className="btn btn-ghost px-2 py-0.5 text-xs" onClick={() => onApplyAll(group.id)}>
                    Apply all {group.items.length}
                  </button>
                )}
              </div>
              <p className="hint">{group.hint}</p>
              <ul className="divide-y divide-slate-100">
                {group.items.map((item) => (
                  <Row key={item.id} item={item} onApply={onApply} highlight={best?.id === item.id} />
                ))}
              </ul>
            </div>
          ),
      )}

      {tips && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <h3 className="text-sm font-semibold text-slate-800">Add substance, not padding</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
