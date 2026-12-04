// The Quality Checker: runs fixed rules over every point of a CV.
//
// checkCv(points, measure, limits) returns
//   results: one entry per point, each with a list of issues
//   summary: totals for the top of the page
//
// An issue looks like:
//   { type, severity: 'error' | 'warning' | 'info', message, tip?, alternatives? }
// and a point's `highlights` mark words to colour in the text: { start, end, kind }.

import powerVerbs from '../data/powerVerbs.js';
import weakPhrases from '../data/weakPhrases.js';
import checkerRules from '../data/checkerRules.js';
import { getFit } from './fit.js';
import { cleanPoint, firstWord, phraseRegex } from './text.js';
import { categoriesOf, classifyVerb } from './verbs.js';

export const ISSUE_TYPES = {
  verb: 'Action verb',
  number: 'Number',
  weak: 'Weak phrase',
  repeat: 'Repeated verb',
  tense: 'Tense',
  fit: 'Line fit',
};

const SEVERITY_ORDER = { error: 0, warning: 1, info: 2 };

// ---------- Single-point rules ----------

/** True if the point contains a digit or a number word ("doubled", "two"). */
export function hasFigure(text) {
  if (/\d/.test(text)) return true;
  return checkerRules.numberWords.some((w) => phraseRegex(w).test(text));
}

/** Weak phrases in the point, longest first, never overlapping: [{ phrase, start, end, tip }] */
export function findWeakPhrases(text, phrases = weakPhrases) {
  const keys = Object.keys(phrases).sort((a, b) => b.length - a.length);
  const found = [];
  for (const phrase of keys) {
    for (const m of text.matchAll(phraseRegex(phrase))) {
      const start = m.index;
      const end = start + m[0].length;
      if (found.some((f) => start < f.end && end > f.start)) continue;
      found.push({ phrase: m[0], start, end, tip: phrases[phrase] });
    }
  }
  return found.sort((a, b) => a.start - b.start);
}

/** The opening word and what kind of verb it is. */
export function openingVerb(text) {
  const first = firstWord(text);
  if (!first) return { word: text.split(/\s+/)[0] || '', start: 0, end: 0, kind: 'none' };
  const lower = first.word.toLowerCase();
  if (checkerRules.weakStarters.includes(lower)) return { ...first, kind: 'weak' };
  const verb = classifyVerb(first.word);
  if (!verb) return { ...first, kind: 'none' };
  return { ...first, kind: 'verb', ...verb };
}

function isObjectStarter(word) {
  if (/^[\d₹$~]/.test(word)) return true;
  return checkerRules.objectStarters.includes(word.toLowerCase().replace(/[^a-z.-]/g, ''));
}

function isAlsoNoun(word) {
  const w = word.toLowerCase();
  const nouns = checkerRules.alsoNouns;
  return nouns.includes(w) || nouns.includes(w.slice(0, -1)) || nouns.includes(w.slice(0, -2)); // plans, processes
}

/**
 * A second action in the same point, in a different tense from the opening verb:
 * "Led a team and manage the budget". Only checks verbs from the power verb list.
 * Words that are also nouns ("budget", "plan") count only when "the", "a", a number
 * or similar follows them, so "Managed P&L and budget of INR 2 Cr" is not flagged.
 */
export function findTenseClashes(text, openingTense) {
  if (openingTense !== 'past' && openingTense !== 'present') return [];
  const clashes = [];
  for (const m of text.matchAll(/(?:,|\band\b|&)\s+([A-Za-z-]+)\s+(\S+)/dgi)) {
    const [word, next] = [m[1], m[2]];
    const verb = classifyVerb(word);
    if (!verb || !verb.listed || verb.tense === 'ing') continue;
    const nextWord = next.toLowerCase().replace(/[^a-z-]/g, '');
    const surelyVerb = isObjectStarter(next);
    const probablyVerb = !isAlsoNoun(word) && !checkerRules.functionWords.includes(nextWord);
    if (!surelyVerb && !probablyVerb) continue;
    if (verb.tense !== openingTense) {
      const [start, end] = m.indices[1];
      clashes.push({ word, start, end, tense: verb.tense, pastForm: verb.pastForm });
    }
  }
  return clashes;
}

/** Verbs from the same category not used anywhere in the CV, in the list's own order. */
function unusedAlternatives(pastVerb, allText, limit = 4) {
  const seen = new Set([pastVerb.toLowerCase()]);
  const options = [];
  for (const category of categoriesOf(pastVerb)) {
    for (const verb of powerVerbs[category]) {
      const key = verb.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      if (!phraseRegex(verb).test(allText)) options.push(verb);
    }
  }
  return options.slice(0, limit);
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const listNumbers = (nums) =>
  nums.length === 1 ? `point ${nums[0]}` : `points ${nums.slice(0, -1).join(', ')} and ${nums.at(-1)}`;

// ---------- Whole CV ----------

export function checkCv(rawPoints, measure, limits) {
  const points = rawPoints.map(cleanPoint).filter(Boolean);
  const allText = points.join('\n');

  // First pass: facts about each point.
  const facts = points.map((text) => ({
    text,
    opening: openingVerb(text),
    hasFigure: hasFigure(text),
    weak: findWeakPhrases(text),
    fit: getFit(text, measure, limits),
  }));

  // Which tense do most points open with?
  const tenseCount = { past: 0, present: 0 };
  for (const f of facts) if (f.opening.kind === 'verb' && f.opening.tense in tenseCount) tenseCount[f.opening.tense] += 1;
  const mainTense = tenseCount.present > tenseCount.past ? 'present' : 'past';

  // Where does each opening verb appear? (1-based point numbers)
  const verbUse = new Map();
  facts.forEach((f) => {
    if (f.opening.kind !== 'verb') return;
    const key = f.opening.word.toLowerCase();
    if (verbUse.has(key)) return;
    const usedIn = [];
    points.forEach((p, j) => {
      if (phraseRegex(f.opening.word).test(p)) usedIn.push(j + 1);
    });
    verbUse.set(key, { verb: f.opening.word, usedIn });
  });

  const results = facts.map((f, i) => {
    const issues = [];
    const highlights = [];
    const { opening } = f;
    const number = i + 1;

    // A weak phrase at the very start ("Responsible for") is reported once, as the opening issue.
    const openingWeak = opening.kind === 'weak' ? f.weak.find((w) => w.start === opening.start) : null;

    // 1. Starts with an action verb
    if (opening.kind === 'weak') {
      issues.push({
        type: 'verb',
        severity: 'error',
        message: `Starts with a weak word, “${openingWeak ? openingWeak.phrase : opening.word}”.`,
        tip: openingWeak
          ? `${openingWeak.tip} Open with a strong past-tense action verb.`
          : 'Open with a strong past-tense action verb such as Led, Built or Analysed.',
      });
      if (!openingWeak) highlights.push({ start: opening.start, end: opening.end, kind: 'weak' });
    } else if (opening.kind === 'none') {
      issues.push({
        type: 'verb',
        severity: 'error',
        message: `Does not start with an action verb${opening.word ? ` (“${opening.word}”)` : ''}.`,
        tip: 'Most points should open with a past-tense action verb. A few award lines can be an exception.',
      });
    } else if (opening.tense === 'ing') {
      issues.push({
        type: 'tense',
        severity: 'warning',
        message: `Starts with “${opening.word}”. Use the past tense: “${opening.pastForm}”.`,
      });
      highlights.push({ start: opening.start, end: opening.end, kind: 'tense' });
    } else if (!opening.listed) {
      issues.push({
        type: 'verb',
        severity: 'info',
        message: `“${opening.word}” is not in the power verb list.`,
        tip: 'Fine if it is a strong verb. Add it to src/data/powerVerbs.js to stop this note.',
      });
    }

    // 2. Tense consistent with the rest of the CV
    if (opening.kind === 'verb' && opening.tense === 'present' && mainTense === 'past') {
      issues.push({
        type: 'tense',
        severity: 'warning',
        message: `Present tense “${opening.word}” while your other points are in past tense.`,
        tip: `Use “${opening.pastForm}” unless this role is still going on.`,
      });
      highlights.push({ start: opening.start, end: opening.end, kind: 'tense' });
    } else if (opening.kind === 'verb' && opening.tense === 'past' && mainTense === 'present') {
      issues.push({
        type: 'tense',
        severity: 'warning',
        message: `Past tense “${opening.word}” while most of your points are in present tense.`,
        tip: 'Keep one tense within a role: past for finished roles, present for ongoing ones.',
      });
    }

    // 3. Mixed tense inside the point
    if (opening.kind === 'verb') {
      for (const clash of findTenseClashes(f.text, opening.tense)) {
        issues.push({
          type: 'tense',
          severity: 'warning',
          message: `Mixed tense: “${opening.word}” and “${clash.word}” in the same point.`,
          tip: opening.tense === 'past' ? `Use “${clash.pastForm}”.` : 'Use one tense for both actions.',
        });
        highlights.push({ start: clash.start, end: clash.end, kind: 'tense' });
      }
    }

    // 4. Verb repeated elsewhere in the CV
    if (opening.kind === 'verb') {
      const use = verbUse.get(opening.word.toLowerCase());
      const others = use.usedIn.filter((n) => n !== number);
      if (others.length) {
        const pastVerb = opening.pastForm || opening.word;
        issues.push({
          type: 'repeat',
          severity: 'warning',
          message: `“${opening.word}” is also used in ${listNumbers(others)}.`,
          tip: 'Vary your verbs so each point reads fresh.',
          alternatives: unusedAlternatives(pastVerb, allText),
        });
        highlights.push({ start: opening.start, end: opening.end, kind: 'repeat' });
      }
    }

    // 5. Has a number
    if (!f.hasFigure) {
      issues.push({
        type: 'number',
        severity: 'warning',
        message: 'No number in this point.',
        tip: 'Add a real figure: by how much, how many, or over what period?',
      });
    }

    // 6. Weak phrases
    for (const w of f.weak) {
      highlights.push({ start: w.start, end: w.end, kind: 'weak' });
      if (w === openingWeak) continue;
      issues.push({ type: 'weak', severity: 'warning', message: `Weak phrase: “${w.phrase}”.`, tip: w.tip });
    }

    // 7. Fits on one line
    if (f.fit.status === 'long') {
      issues.push({
        type: 'fit',
        severity: 'error',
        message: `Does not fit on one line: too long by ~${plural(f.fit.overChars, 'character')}.`,
      });
    } else if (f.fit.status === 'short') {
      issues.push({
        type: 'fit',
        severity: 'info',
        message: `Uses only ${Math.round(f.fit.fillPercent)}% of the line (short by ~${plural(f.fit.underChars, 'character')}).`,
      });
    }

    issues.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
    return { number, text: f.text, fit: f.fit, opening, hasFigure: f.hasFigure, issues, highlights };
  });

  const repeatedVerbs = [...verbUse.values()]
    .filter((v) => v.usedIn.length > 1)
    .map((v) => ({ verb: v.verb, count: v.usedIn.length, points: v.usedIn }))
    .sort((a, b) => b.count - a.count);

  const issueCounts = {};
  for (const r of results) {
    for (const type of new Set(r.issues.filter((x) => x.severity !== 'info').map((x) => x.type))) {
      issueCounts[type] = (issueCounts[type] || 0) + 1;
    }
  }

  return {
    results,
    summary: {
      total: results.length,
      withNumbers: results.filter((r) => r.hasFigure).length,
      fitting: results.filter((r) => r.fit.status !== 'long').length,
      clean: results.filter((r) => !r.issues.some((x) => x.severity !== 'info')).length,
      repeatedVerbs,
      issueCounts, // points with at least one warning or error of each type
      mainTense,
    },
  };
}

/** Splits text into pieces for colouring: [{ text, kind | null }]. Overlaps keep the first. */
export function splitByHighlights(text, highlights) {
  const sorted = [...highlights].sort((a, b) => a.start - b.start);
  const parts = [];
  let pos = 0;
  for (const h of sorted) {
    if (h.start < pos) continue;
    if (h.start > pos) parts.push({ text: text.slice(pos, h.start), kind: null });
    parts.push({ text: text.slice(h.start, h.end), kind: h.kind });
    pos = h.end;
  }
  if (pos < text.length) parts.push({ text: text.slice(pos), kind: null });
  return parts;
}

/** Treats ALL-CAPS lines and lines ending in ":" as headings, not points. */
export function isHeading(line) {
  const t = cleanPoint(line);
  return Boolean(t) && (t.endsWith(':') || (/[A-Z]/.test(t) && !/[a-z]/.test(t)));
}
