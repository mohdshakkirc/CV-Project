// Measures how wide text really is when drawn in a given font, using the browser's
// canvas. This is the same engine that draws text on screen, so it accounts for
// every letter's real width (an "i" is much narrower than an "M").

const GENERIC_FAMILIES = ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui'];

function cleanFontName(name) {
  return String(name ?? '').replace(/["\\;{}]/g, '').trim();
}

/** CSS font-family value for a font name, e.g. '"Times New Roman"'. */
export function cssFamily(fontName) {
  const name = cleanFontName(fontName) || 'serif';
  return GENERIC_FAMILIES.includes(name.toLowerCase()) ? name : `"${name}"`;
}

/** Canvas font string, e.g. '10pt "Times New Roman"'. Canvas understands pt directly. */
export function cssFont(fontName, sizePt) {
  return `${Number(sizePt) || 10}pt ${cssFamily(fontName)}`;
}

let sharedContext;
function getContext() {
  if (typeof document === 'undefined') return null;
  if (!sharedContext) sharedContext = document.createElement('canvas').getContext('2d');
  return sharedContext;
}

/**
 * Returns a function: text -> width in CSS pixels, for this font and size.
 * Kerning is switched off because MS Word does not kern by default.
 */
export function createCanvasMeasurer(fontName, sizePt) {
  const ctx = getContext();
  const font = cssFont(fontName, sizePt);
  const cache = new Map();
  return function measure(text) {
    if (!ctx) return 0;
    const key = String(text ?? '');
    if (cache.has(key)) return cache.get(key);
    ctx.font = font;
    if ('fontKerning' in ctx) ctx.fontKerning = 'none';
    const width = ctx.measureText(key).width;
    if (cache.size > 5000) cache.clear();
    cache.set(key, width);
    return width;
  };
}

/**
 * Checks whether the browser really has this font. If it does not, the browser quietly
 * uses a fallback font and every measurement is wrong. We draw a sample string with
 * "Font, fallback" and with "fallback" alone: if the widths are identical for all three
 * fallbacks, the font is missing.
 */
export function isFontAvailable(fontName) {
  const ctx = getContext();
  if (!ctx) return true;
  const name = cleanFontName(fontName);
  if (!name) return false;
  if (GENERIC_FAMILIES.includes(name.toLowerCase())) return true;
  const sample = 'mmmmmmmmmmlli1WwQ@#&ÀÉ 0123456789';
  return ['monospace', 'serif', 'sans-serif'].some((fallback) => {
    ctx.font = `72px ${fallback}`;
    const fallbackWidth = ctx.measureText(sample).width;
    ctx.font = `72px "${name}", ${fallback}`;
    return ctx.measureText(sample).width !== fallbackWidth;
  });
}
