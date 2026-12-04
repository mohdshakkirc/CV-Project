import { useState } from 'react';
import { commonFonts, metricTwins } from '../data/fonts.js';
import { DEFAULT_SETTINGS } from '../lib/settings.js';
import { cssFamily } from '../lib/measure.js';
import { estimateCharsPerLine, SAMPLE_POINT } from '../lib/fit.js';
import { cleanPoint, countChars } from '../lib/text.js';
import { convertLength, fromPx, round } from '../lib/units.js';
import { NumberField, SectionTitle } from './Fields.jsx';

export default function TemplateSettings({ template, setSettings }) {
  const { settings, measure, limits, fontAvailable } = template;
  const unit = settings.unit;
  const update = (patch) => setSettings((prev) => ({ ...prev, ...patch }));

  const [calDraft, setCalDraft] = useState(settings.calibrationText || '');
  const calClean = cleanPoint(calDraft);
  const calWidth = calClean ? measure(calClean) : 0;
  const calDiffPercent = limits.manualPx ? ((calWidth - limits.manualPx) / limits.manualPx) * 100 : 0;
  const calChanged = calClean !== cleanPoint(settings.calibrationText);

  const twin = metricTwins[String(settings.fontName).trim().toLowerCase()];
  const show = (px) => `${round(fromPx(px, unit), 2)} ${unit}`;

  function changeUnit(next) {
    if (next === unit) return;
    update({
      unit: next,
      lineWidth: round(convertLength(settings.lineWidth, unit, next), 2),
      bulletIndent: round(convertLength(settings.bulletIndent, unit, next), 2),
    });
  }

  function applyCalibration() {
    update({ calibrationText: calClean, useCalibration: true });
  }

  function resetAll() {
    if (window.confirm('Reset all template settings to the defaults? Your saved points are not affected.')) {
      setSettings(DEFAULT_SETTINGS);
      setCalDraft('');
    }
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <section className="card border-indigo-200 bg-indigo-50/60">
        <p className="text-sm text-slate-700">
          A point may be up to <strong>{show(limits.maxWidth)}</strong> wide
          {limits.usingCalibration ? ' (from your calibration bullet)' : ' (from the line width below)'}. That
          is roughly <strong>{estimateCharsPerLine(measure, limits.maxWidth)} characters</strong> of typical
          text in {settings.fontName} {settings.fontSizePt}pt.
        </p>
      </section>

      {/* Font */}
      <section className="card">
        <SectionTitle sub="Use exactly the font and size of your CV file.">Font</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <div>
            <label htmlFor="font-name" className="label">
              Font name
            </label>
            <input
              id="font-name"
              className="input"
              list="font-list"
              value={settings.fontName}
              onChange={(e) => update({ fontName: e.target.value })}
              autoComplete="off"
            />
            <datalist id="font-list">
              {commonFonts.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </div>
          <NumberField
            label="Font size"
            value={settings.fontSizePt}
            onChange={(v) => update({ fontSizePt: v })}
            step={0.5}
            min={6}
            max={16}
            suffix="pt"
          />
        </div>

        {fontAvailable ? (
          <p className="mt-3 text-sm text-emerald-700">✓ “{settings.fontName}” is available in this browser.</p>
        ) : (
          <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-semibold">⚠ “{settings.fontName}” is not available in this browser.</p>
            <p className="mt-1">
              The browser is quietly using a different font, so every width on this site will be wrong. To fix it:
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              <li>Check the spelling of the font name.</li>
              <li>Install the font on this computer, then reload the page.</li>
              <li>Try Chrome or Edge. Safari hides many installed fonts from websites.</li>
              {twin && (
                <li>
                  Or install <strong>{twin}</strong>, a free font with identical character widths, and type its
                  name here.
                </li>
              )}
            </ul>
          </div>
        )}

        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <p
            className="whitespace-nowrap text-slate-800"
            style={{ fontFamily: cssFamily(settings.fontName), fontSize: `${Number(settings.fontSizePt) || 10}pt` }}
          >
            {SAMPLE_POINT}
          </p>
        </div>
        <p className="hint mt-1">Sample in your chosen font and size.</p>
      </section>

      {/* Line width */}
      <section className="card">
        <SectionTitle sub="Measure from your CV template: the space between the margins that a bullet line can use.">
          Line width
        </SectionTitle>
        <div className="mb-4 inline-flex rounded-lg border border-slate-300 p-0.5" role="group" aria-label="Units">
          {[
            ['cm', 'Centimetres'],
            ['in', 'Inches'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => changeUnit(value)}
              className={`rounded-md px-3 py-1 text-sm ${unit === value ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}
              aria-pressed={unit === value}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Usable line width"
            value={settings.lineWidth}
            onChange={(v) => update({ lineWidth: v })}
            step={0.05}
            min={0}
            suffix={unit}
            hint="Left margin of the bullet column to the right margin."
          />
          <NumberField
            label="Bullet indent"
            value={settings.bulletIndent}
            onChange={(v) => update({ bulletIndent: v })}
            step={0.05}
            min={0}
            suffix={unit}
            hint="Space taken by the bullet symbol and the gap after it."
          />
        </div>
        <p className="mt-3 text-sm text-slate-600">
          Space left for text: <strong>{show(limits.manualPx)}</strong>
          {limits.usingCalibration && ' (not used right now, because calibration is on)'}
        </p>
      </section>

      {/* Targets */}
      <section className="card">
        <SectionTitle sub="Width decides whether a point fits. These counts are a second check.">Targets</SectionTitle>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <NumberField label="Min characters" value={settings.charMin} onChange={(v) => update({ charMin: v })} min={0} />
          <NumberField label="Max characters" value={settings.charMax} onChange={(v) => update({ charMax: v })} min={0} />
          <NumberField
            label="Min words"
            value={settings.wordMin}
            onChange={(v) => update({ wordMin: v })}
            min={0}
            hint="Optional"
          />
          <NumberField
            label="Max words"
            value={settings.wordMax}
            onChange={(v) => update({ wordMax: v })}
            min={0}
            hint="Optional"
          />
        </div>
        <div className="mt-4 max-w-xs">
          <NumberField
            label="Minimum line fill"
            value={settings.minFillPercent}
            onChange={(v) => update({ minFillPercent: v })}
            min={0}
            max={100}
            suffix="%"
            hint="A point using less of the line than this is marked “too short”."
          />
        </div>
      </section>

      {/* Calibration */}
      <section className="card">
        <SectionTitle sub="Recommended. Browsers and MS Word do not measure text in exactly the same way.">
          Calibrate against your real CV
        </SectionTitle>
        <ol className="mb-3 list-decimal space-y-0.5 pl-5 text-sm text-slate-700">
          <li>Set the font and size above to match your CV.</li>
          <li>
            In Word, find a bullet that fills its line completely: the last word nearly touches the right margin and
            one more word would wrap.
          </li>
          <li>Copy only its words (not the bullet symbol) and paste below.</li>
        </ol>
        <label htmlFor="calibration" className="label">
          Bullet that exactly fills one line
        </label>
        <textarea
          id="calibration"
          className="input min-h-20"
          value={calDraft}
          onChange={(e) => setCalDraft(e.target.value)}
          placeholder="Paste the full-line bullet here"
        />
        {calClean && (
          <p className="mt-2 text-sm text-slate-700">
            This bullet measures <strong>{show(calWidth)}</strong> in this browser ({countChars(calClean)}{' '}
            characters). Your manual line width gives {show(limits.manualPx)}, which is{' '}
            {Math.abs(calDiffPercent).toFixed(1)}% {calDiffPercent >= 0 ? 'narrower' : 'wider'}.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={applyCalibration}
            disabled={!calClean || (limits.usingCalibration && !calChanged)}
          >
            Use this bullet as my line width
          </button>
          {settings.useCalibration && (
            <button type="button" className="btn btn-secondary" onClick={() => update({ useCalibration: false })}>
              Turn calibration off
            </button>
          )}
        </div>
        {limits.usingCalibration && (
          <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            ✓ Calibration is on. Maximum width is {show(limits.calibratedPx)}, taken from your bullet. It is
            re-measured automatically if you change the font or size.
            {calChanged && calClean && ' You have edited the bullet above; click the button to use the new one.'}
          </p>
        )}
      </section>

      <div className="flex justify-end">
        <button type="button" className="btn btn-ghost" onClick={resetAll}>
          Reset to defaults
        </button>
      </div>
    </div>
  );
}
