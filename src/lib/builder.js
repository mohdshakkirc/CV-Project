// The Point Builder: turns the form boxes into 2–3 CV points using fixed sentence patterns.
//
// It only rearranges the student's own words and adds small joining words
// ("using", "by", "and"). It never adds a number the student did not type.

import powerVerbs from '../data/powerVerbs.js';
import checkerRules from '../data/checkerRules.js';
import { cleanPoint, tidySpaces } from './text.js';
import { classifyVerb } from './verbs.js';

const { irregularPast } = checkerRules;

// ---------- Verb forms ----------

/** base form -> -ing form, for irregular verbs ("run" -> "running", "make" -> "making"). */
function baseToIng(base) {
  if (base.endsWith('ie')) return `${base.slice(0, -2)}ying`;
  if (/[^e]e$/.test(base)) return `${base.slice(0, -1)}ing`;
  if (/(^|[^aeiou])[aeiou][b-df-hj-np-tvz]$/.test(base)) return `${base}${base.slice(-1)}ing`; // run -> running (not w, x, y)
  return `${base}ing`;
}

// "leading" -> "led", "building" -> "built", ... for every irregular verb we know.
const IRREGULAR_ING = new Map(Object.entries(irregularPast).map(([past, base]) => [baseToIng(base), past]));
// "lead" -> "led", "build" -> "built"
const IRREGULAR_BASE = new Map(Object.entries(irregularPast).map(([past, base]) => [base, past]));

/** Past tense -> -ing form: "Analysed" -> "analysing", "led" -> "leading". Null if unsure. */
export function pastToIng(word) {
  const w = String(word || '').toLowerCase();
  if (irregularPast[w]) return baseToIng(irregularPast[w]);
  if (w.endsWith('ied')) return `${w.slice(0, -3)}ying`; // identified -> identifying
  if (w.endsWith('eed')) return `${w.slice(0, -1)}ing`; // agreed -> agreeing
  if (w.endsWith('ed')) return `${w.slice(0, -2)}ing`; // reduced -> reducing, planned -> planning
  return null;
}

/** -ing form -> past tense: "reducing" -> "reduced", "cutting" -> "cut". Null if unsure. */
export function ingToPast(word) {
  const w = String(word || '').toLowerCase();
  if (IRREGULAR_ING.has(w)) return IRREGULAR_ING.get(w);
  if (!w.endsWith('ing') || w.length < 6) return null;
  const stem = w.slice(0, -3);
  if (/[^aeiou]y$/.test(stem)) return `${stem.slice(0, -1)}ied`; // identifying -> identified
  if (stem.endsWith('ee')) return `${stem}d`; // agreeing -> agreed
  return `${stem}ed`; // reducing -> reduced, planning -> planned
}

const capitalise = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Lower-cases a word unless it looks like an acronym or name written in capitals ("NPS"). */
function lowerFirst(word) {
  return /^[A-Z][A-Z0-9&]+$/.test(word) ? word : word.toLowerCase();
}

/**
 * Reads the "result" box. If it starts with a verb we can work with, returns its past
 * and -ing forms so the patterns can use either:
 *   "cut drop-offs" -> { kind: 'verb', past: 'cut', ing: 'cutting', rest: 'drop-offs' }
 * Otherwise it is treated as a phrase: "18% fewer drop-offs" -> { kind: 'phrase' }.
 */
export function analyseResult(result) {
  const text = cleanPoint(result).replace(/[.;,]+$/, '');
  if (!text) return { kind: 'none', text: '' };
  const [first, ...restWords] = text.split(' ');
  const rest = restWords.join(' ');
  const w = first.toLowerCase();

  let past = null;
  if (w.endsWith('ing')) {
    past = ingToPast(w);
  } else {
    const verb = classifyVerb(w);
    if (verb?.tense === 'past' && !(w.endsWith('eed') && !verb.listed)) past = w;
    else if (verb?.tense === 'present' && verb.pastForm) past = verb.pastForm.toLowerCase();
    else if (IRREGULAR_BASE.has(w)) past = IRREGULAR_BASE.get(w);
  }
  const ing = past && pastToIng(past);
  if (!past || !ing) return { kind: 'phrase', text: lowerFirst(first) + (rest ? ` ${rest}` : '') };
  return { kind: 'verb', past, ing, rest };
}

// ---------- Small phrases ----------

const NUMBER_PREPOSITIONS = [
  'by', 'for', 'in', 'over', 'across', 'of', 'to', 'from', 'within', 'at', 'worth', 'with',
  'on', 'under', 'per', 'saving', 'up', 'down', 'among', 'through', 'after', 'before',
  'during', 'covering', 'reaching',
];
const TOOL_PREPOSITIONS = ['using', 'with', 'in', 'on', 'via', 'through', 'by', 'across', 'leveraging'];

/**
 * Joins the "number or metric" box to the sentence with a small word, unless the student
 * already wrote one. The figure itself is never changed.
 *   "18%" -> "by 18%"      "18% to 25%" -> "from 18% to 25%"     "INR 2 lakh" -> "worth INR 2 lakh"
 *   "3 months" -> "in 3 months"     "40 stores" -> "for 40 stores"     "by 18%" -> "by 18%"
 */
export function numberPhrase(number) {
  const t = cleanPoint(number).replace(/[.;,]+$/, '');
  if (!t) return '';
  if (NUMBER_PREPOSITIONS.includes(t.split(' ')[0].toLowerCase())) return t;
  if (/^[~≈]?\d[\d,.]*\s*(%|x|×|pp|bps|percent|per cent|times)$/i.test(t)) return `by ${t}`;
  if (/^\S*\d\S*\s+to\s+\S*\d/i.test(t)) return `from ${t}`;
  if (/^(inr|rs\.?|₹|usd|\$|eur|€)/i.test(t)) return `worth ${t}`;
  if (/^[~≈]?\d[\d,.]*\+?\s+(hours?|days?|weeks?|months?|quarters?|years?|semesters?)\b/i.test(t)) return `in ${t}`;
  if (/^[~≈]?\d/.test(t)) return `for ${t}`;
  return t;
}

/** "Figma" -> "using Figma"; "in Excel" stays as typed. */
export function toolPhrase(tool) {
  const t = cleanPoint(tool).replace(/[.;,]+$/, '');
  if (!t) return '';
  return TOOL_PREPOSITIONS.includes(t.split(' ')[0].toLowerCase()) ? t : `using ${t}`;
}

/** The "what was done" box, with a leading "The/A/An" lower-cased and end punctuation removed. */
export function whatPhrase(what) {
  return cleanPoint(what)
    .replace(/[.;,]+$/, '')
    .replace(/^(The|A|An)\b/, (m) => m.toLowerCase());
}

const join = (...parts) => tidySpaces(parts.filter(Boolean).join(' '));

function finish(text) {
  return capitalise(tidySpaces(text).replace(/\s+,/g, ',').replace(/[.;,]+$/, ''));
}

// ---------- Patterns ----------

/**
 * Builds up to three versions from the form. Returns [] until there is a verb and
 * a "what". Each version: { id, label, text }.
 */
export function buildVersions({ verb = '', what = '', tool = '', number = '', result = '' }) {
  const verbText = cleanPoint(verb);
  const whatText = whatPhrase(what);
  if (!verbText || !whatText) return [];

  const [verbWord, ...verbRest] = verbText.split(' ');
  const V = join(capitalise(verbWord), verbRest.join(' '));
  const verbIng = pastToIng(verbWord);
  const vIng = verbIng && join(verbIng, verbRest.join(' '));
  const T = toolPhrase(tool);
  const N = numberPhrase(number);
  const R = analyseResult(result);

  const versions = [];
  if (R.kind === 'verb') {
    versions.push(
      { id: 'then-ing', label: 'Action, then result', text: `${join(V, whatText, T)}, ${join(R.ing, R.rest, N)}` },
      { id: 'two-actions', label: 'Two actions', text: join(V, whatText, T, 'and', R.past, R.rest, N) },
    );
    if (vIng) {
      versions.push({ id: 'result-first', label: 'Result first', text: join(capitalise(R.past), R.rest, N, 'by', vIng, whatText, T) });
    }
  } else if (R.kind === 'phrase') {
    versions.push(
      { id: 'resulting-in', label: 'Action, resulting in', text: `${join(V, whatText, T)}, resulting in ${join(R.text, N)}` },
      { id: 'with', label: 'Action, with result', text: `${join(V, whatText, T)}, with ${join(R.text, N)}` },
    );
  } else {
    versions.push({ id: 'plain', label: 'Action and detail', text: join(V, whatText, T, N) });
    if (T && N) versions.push({ id: 'plain-swap', label: 'Figure before tool', text: join(V, whatText, N, T) });
  }

  const seen = new Set();
  return versions
    .map((v) => ({ ...v, text: finish(v.text) }))
    .filter((v) => !seen.has(v.text) && seen.add(v.text));
}

// ---------- Verb picker ----------

/**
 * Filters the power verbs for the picker: a verb matches if it contains the search text,
 * and a whole category matches if its name does ("lead" shows the Leadership list).
 * Returns [{ category, verbs }] with empty categories removed.
 */
export function filterVerbs(query, verbs = powerVerbs) {
  const q = String(query || '').trim().toLowerCase();
  return Object.entries(verbs)
    .map(([category, list]) => ({
      category,
      verbs: !q || category.toLowerCase().includes(q) ? list : list.filter((v) => v.toLowerCase().includes(q)),
    }))
    .filter((g) => g.verbs.length > 0);
}
