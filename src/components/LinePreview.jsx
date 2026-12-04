// Draws the point at real size in the chosen font, with a dashed line where the CV line ends.

import { cssFamily } from '../lib/measure.js';

const PAD = 10;

export default function LinePreview({ text, settings, fit }) {
  const lineEnd = PAD + fit.maxWidth;
  const innerWidth = Math.max(fit.maxWidth, fit.width) + PAD * 3;
  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <div className="relative py-3" style={{ width: innerWidth, paddingLeft: PAD }}>
          {fit.width > fit.maxWidth && (
            <div className="absolute inset-y-0 bg-rose-100" style={{ left: lineEnd, width: fit.width - fit.maxWidth }} />
          )}
          <div className="absolute inset-y-0 border-l-2 border-dashed border-rose-500" style={{ left: lineEnd }} />
          <span
            className="relative whitespace-pre text-slate-900"
            style={{
              fontFamily: cssFamily(settings.fontName),
              fontSize: `${Number(settings.fontSizePt) || 10}pt`,
              fontKerning: 'none',
            }}
          >
            {text || ' '}
          </span>
        </div>
      </div>
      <p className="hint mt-1">
        Real-size preview in {settings.fontName} {settings.fontSizePt}pt. The dashed red line is where your CV line
        ends. On a phone, scroll sideways.
      </p>
    </div>
  );
}
