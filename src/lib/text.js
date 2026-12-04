// Small text helpers shared by every tab. No browser APIs here, so they are easy to test.

// Bullet symbols people often copy along with a point from Word or PDF.
const LEADING_BULLETS = /^[\s•●▪■◦‣·∙○◆♦➢➤►▶✓✔*–—-]+/;

/** Turns pasted text into one clean CV point: one line, no bullet symbol, single spaces. */
export function cleanPoint(text) {
  return String(text ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(LEADING_BULLETS, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Splits pasted text into points: one per line, cleaned, blank lines dropped. */
export function splitPoints(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map(cleanPoint)
    .filter(Boolean);
}

/** Characters including spaces (₹ and other symbols count as one). */
export function countChars(text) {
  return [...String(text ?? '')].length;
}

export function countWords(text) {
  const t = String(text ?? '').trim();
  return t ? t.split(/\s+/).length : 0;
}

export function hasNumber(text) {
  return /\d/.test(String(text ?? ''));
}

/** Collapses spaces and removes stray spaces before punctuation, e.g. after a word is deleted. */
export function tidySpaces(text) {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?)%])/g, '$1')
    .replace(/\(\s+/g, '(')
    .trim();
}

export function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Finds a word or phrase as a whole word (not inside another word), ignoring capitals. */
export function phraseRegex(phrase) {
  return new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(phrase)}(?![A-Za-z0-9])`, 'gi');
}

/** First word of a point with its position, e.g. { word: 'Led', start: 0, end: 3 }. */
export function firstWord(text) {
  const m = String(text ?? '').match(/^\s*([A-Za-z][A-Za-z'-]*)/);
  if (!m) return null;
  const start = m[0].length - m[1].length;
  return { word: m[1], start, end: start + m[1].length };
}

/** Gives the replacement a capital first letter if the original word had one. */
export function matchCase(original, replacement) {
  if (!replacement) return replacement;
  if (/^[A-Z]/.test(original) && /^[a-z]/.test(replacement)) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

/** Replaces text[start..end] and tidies the result. Keeps the point's first letter capitalised. */
export function applyEdit(text, start, end, replacement) {
  let out = tidySpaces(text.slice(0, start) + replacement + text.slice(end));
  if (/^[A-Z]/.test(text) && /^[a-z]/.test(out)) out = out[0].toUpperCase() + out.slice(1);
  return out;
}

/** A few words either side of a match, for showing "…improved the onboarding…". */
export function contextOf(text, start, end, words = 3) {
  const pre = text.slice(0, start).trim().split(/\s+/).filter(Boolean);
  const post = text.slice(end).trim().split(/\s+/).filter(Boolean);
  return {
    before: (pre.length > words ? '… ' : '') + pre.slice(-words).join(' '),
    match: text.slice(start, end).trim(),
    after: post.slice(0, words).join(' ') + (post.length > words ? ' …' : ''),
  };
}

/** Is a value inside an optional min–max range? Empty min or max means "no limit". */
export function checkRange(value, min, max) {
  const lo = min === '' || min == null ? null : Number(min);
  const hi = max === '' || max == null ? null : Number(max);
  if (lo == null && hi == null) return 'unset';
  if (lo != null && value < lo) return 'below';
  if (hi != null && value > hi) return 'above';
  return 'within';
}

export function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
