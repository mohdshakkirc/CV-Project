// Decides whether a point fits on one line.
// Every function takes `measure` (text -> width in px) as an argument, so the tests can
// pass a simple fake measurer and the app passes the real canvas one.

import { toPx } from './units.js';
import { cleanPoint, countChars } from './text.js';

// Allow for tiny rounding noise, so the calibration bullet itself counts as "fits".
const TOLERANCE_PX = 0.01;

/**
 * Works out the widest a point may be (maxWidth) and the narrowest before it looks
 * half-empty (minWidth), both in CSS px.
 * - Manual: usable line width minus the bullet indent.
 * - Calibrated: the measured width of a bullet that exactly fills one line in Word.
 */
export function getLineLimits(settings, measure) {
  const manualPx = Math.max(
    0,
    toPx(settings.lineWidth, settings.unit) - toPx(settings.bulletIndent, settings.unit),
  );
  const calibrationText = cleanPoint(settings.calibrationText);
  const calibratedPx = calibrationText ? measure(calibrationText) : 0;
  const usingCalibration = Boolean(settings.useCalibration) && calibratedPx > 0;
  const maxWidth = usingCalibration ? calibratedPx : manualPx;
  const fill = Math.min(100, Math.max(0, Number(settings.minFillPercent) || 0));
  return {
    maxWidth,
    minWidth: (maxWidth * fill) / 100,
    manualPx,
    calibratedPx,
    usingCalibration,
  };
}

/** 'long' | 'short' | 'fits' for a width in px. */
export function statusForWidth(width, limits) {
  if (width > limits.maxWidth + TOLERANCE_PX) return 'long';
  if (width < limits.minWidth) return 'short';
  return 'fits';
}

/**
 * Full fit report for one point. "Characters" in overChars / underChars are estimates
 * based on this point's own average character width, rounded up.
 */
export function getFit(text, measure, limits) {
  const clean = cleanPoint(text);
  const empty = {
    status: 'empty',
    text: clean,
    width: 0,
    maxWidth: limits.maxWidth,
    minWidth: limits.minWidth,
    fillPercent: 0,
    overPx: 0,
    underPx: 0,
    overChars: 0,
    underChars: 0,
    spareChars: 0,
    avgCharWidth: 0,
  };
  if (!clean) return empty;

  const width = measure(clean);
  const avgCharWidth = width / countChars(clean) || 1;
  const overPx = Math.max(0, width - limits.maxWidth);
  const underPx = Math.max(0, limits.minWidth - width);
  const status = statusForWidth(width, limits);
  return {
    ...empty,
    status,
    width,
    fillPercent: limits.maxWidth ? (width / limits.maxWidth) * 100 : 0,
    overPx: status === 'long' ? overPx : 0,
    underPx,
    overChars: status === 'long' ? Math.max(1, Math.ceil(overPx / avgCharWidth)) : 0,
    underChars: Math.ceil(underPx / avgCharWidth),
    spareChars: Math.max(0, Math.floor((limits.maxWidth - width) / avgCharWidth)),
    avgCharWidth,
  };
}

// A typical CV point, used to estimate how many characters fit on one line.
export const SAMPLE_POINT =
  'Led a team of 6 to redesign the onboarding flow in Figma, cutting drop-offs by 18% in 3 months for 40,000 users';

/** Roughly how many characters of typical CV text fit in maxWidth. */
export function estimateCharsPerLine(measure, maxWidth) {
  const perChar = measure(SAMPLE_POINT) / countChars(SAMPLE_POINT);
  return perChar > 0 ? Math.round(maxWidth / perChar) : 0;
}
