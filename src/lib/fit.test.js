import { describe, expect, it } from 'vitest';
import { estimateCharsPerLine, getFit, getLineLimits, statusForWidth } from './fit.js';
import { convertLength, fromPx, toPx } from './units.js';
import { DEFAULT_SETTINGS } from './settings.js';

// Fake measurer for tests: every character is exactly 5 px wide.
const measure = (text) => [...text].length * 5;

describe('units', () => {
  it('converts cm and inches to CSS pixels', () => {
    expect(toPx(1, 'in')).toBe(96);
    expect(toPx(2.54, 'cm')).toBeCloseTo(96);
    expect(fromPx(96, 'cm')).toBeCloseTo(2.54);
    expect(convertLength(2.54, 'cm', 'in')).toBeCloseTo(1);
  });

  it('treats empty or bad input as zero', () => {
    expect(toPx('', 'cm')).toBe(0);
    expect(toPx('abc', 'in')).toBe(0);
  });
});

describe('getLineLimits', () => {
  it('uses line width minus bullet indent', () => {
    const limits = getLineLimits({ ...DEFAULT_SETTINGS, unit: 'in', lineWidth: 5, bulletIndent: 0.5 }, measure);
    expect(limits.maxWidth).toBeCloseTo(4.5 * 96);
    expect(limits.usingCalibration).toBe(false);
  });

  it('applies the minimum fill percentage', () => {
    const limits = getLineLimits(
      { ...DEFAULT_SETTINGS, unit: 'in', lineWidth: 5, bulletIndent: 0, minFillPercent: 90 },
      measure,
    );
    expect(limits.minWidth).toBeCloseTo(480 * 0.9);
  });

  it('uses the calibration bullet width when calibration is on', () => {
    const settings = { ...DEFAULT_SETTINGS, calibrationText: '• ' + 'x'.repeat(100), useCalibration: true };
    const limits = getLineLimits(settings, measure);
    expect(limits.usingCalibration).toBe(true);
    expect(limits.maxWidth).toBe(500); // bullet symbol is stripped before measuring
  });

  it('ignores calibration when it is switched off or empty', () => {
    const off = getLineLimits({ ...DEFAULT_SETTINGS, calibrationText: 'xxxx', useCalibration: false }, measure);
    const empty = getLineLimits({ ...DEFAULT_SETTINGS, calibrationText: '', useCalibration: true }, measure);
    expect(off.usingCalibration).toBe(false);
    expect(empty.usingCalibration).toBe(false);
  });
});

describe('getFit', () => {
  const limits = { maxWidth: 500, minWidth: 450 }; // 100 chars max, 90 chars min

  it('reports an exact fit as fitting', () => {
    expect(getFit('x'.repeat(100), measure, limits).status).toBe('fits');
    expect(getFit('x'.repeat(90), measure, limits).status).toBe('fits');
  });

  it('reports too long by the right number of characters', () => {
    const fit = getFit('x'.repeat(104), measure, limits);
    expect(fit.status).toBe('long');
    expect(fit.overChars).toBe(4);
    expect(fit.fillPercent).toBeCloseTo(104);
  });

  it('reports too short by the right number of characters', () => {
    const fit = getFit('x'.repeat(80), measure, limits);
    expect(fit.status).toBe('short');
    expect(fit.underChars).toBe(10);
    expect(fit.spareChars).toBe(20);
  });

  it('handles empty text', () => {
    expect(getFit('   ', measure, limits).status).toBe('empty');
  });

  it('measures the cleaned point, not pasted bullets or line breaks', () => {
    const fit = getFit('•  Led\nteam', measure, limits);
    expect(fit.text).toBe('Led team');
    expect(fit.width).toBe(40);
  });

  it('statusForWidth tolerates rounding noise at the edge', () => {
    expect(statusForWidth(500.005, limits)).toBe('fits');
    expect(statusForWidth(500.5, limits)).toBe('long');
  });
});

describe('estimateCharsPerLine', () => {
  it('estimates characters per line from average width', () => {
    expect(estimateCharsPerLine(measure, 500)).toBe(100);
  });
});
