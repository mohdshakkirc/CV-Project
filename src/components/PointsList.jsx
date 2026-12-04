// The student's saved CV points, with fit status, reordering and export.

import { getFit } from '../lib/fit.js';
import { copyText, downloadText } from '../lib/exportText.js';
import { countChars } from '../lib/text.js';
import { useFlash } from '../lib/useFlash.js';
import { FitBadge } from './FitMeter.jsx';

export default function PointsList({ points, setPoints, template, onEdit, editingId }) {
  const { measure, limits } = template;
  const [message, flash] = useFlash();
  const allText = points.map((p) => p.text).join('\n');

  function move(index, step) {
    setPoints((list) => {
      const next = [...list];
      const target = index + step;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function remove(point) {
    if (window.confirm(`Delete this point?\n\n${point.text}`)) {
      setPoints((list) => list.filter((p) => p.id !== point.id));
    }
  }

  async function copyAll() {
    flash((await copyText(allText)) ? `Copied ${points.length} points` : 'Could not copy. Try Download instead.');
  }

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">My CV points ({points.length})</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary" onClick={copyAll} disabled={!points.length}>
            Copy all
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => downloadText(`${allText}\n`, 'cv-points.txt')}
            disabled={!points.length}
          >
            Download .txt
          </button>
        </div>
      </div>
      {message && <p className="mt-2 text-sm text-emerald-700">{message}</p>}

      {points.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">No saved points yet. Fit a point above and click “Save point”.</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {points.map((point, i) => {
            const fit = getFit(point.text, measure, limits);
            return (
              <li
                key={point.id}
                className={`rounded-lg border p-3 ${editingId === point.id ? 'border-indigo-400 bg-indigo-50/50' : 'border-slate-200'}`}
              >
                <div className="flex gap-2 text-sm text-slate-800">
                  <span className="shrink-0 text-slate-400">{i + 1}.</span>
                  <p className="min-w-0 break-words">{point.text}</p>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <FitBadge fit={fit} short />
                  <span className="hint">{countChars(point.text)} chars</span>
                  <div className="ml-auto flex gap-1">
                    <button type="button" className="btn btn-ghost px-2 py-1" onClick={() => onEdit(point)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost px-2 py-1"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label="Move up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost px-2 py-1"
                      onClick={() => move(i, 1)}
                      disabled={i === points.length - 1}
                      aria-label="Move down"
                    >
                      ↓
                    </button>
                    <button type="button" className="btn btn-ghost px-2 py-1 text-rose-700" onClick={() => remove(point)}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
