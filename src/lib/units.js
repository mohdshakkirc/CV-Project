// Length conversions. The browser measures text in CSS pixels, and
// CSS fixes 1 inch = 96 px, so 1 cm = 96 / 2.54 px.

export const PX_PER_INCH = 96;
export const CM_PER_INCH = 2.54;

/** Converts a length in 'cm' or 'in' to CSS pixels. */
export function toPx(value, unit) {
  const n = Number(value) || 0;
  return unit === 'in' ? n * PX_PER_INCH : (n / CM_PER_INCH) * PX_PER_INCH;
}

/** Converts CSS pixels back to 'cm' or 'in'. */
export function fromPx(px, unit) {
  return unit === 'in' ? px / PX_PER_INCH : (px / PX_PER_INCH) * CM_PER_INCH;
}

export function convertLength(value, fromUnit, toUnit) {
  return fromPx(toPx(value, fromUnit), toUnit);
}

export function round(n, digits = 2) {
  const f = 10 ** digits;
  return Math.round((Number(n) || 0) * f) / f;
}
