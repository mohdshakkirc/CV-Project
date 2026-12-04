// Rule-based fixes for points that are too long or too short.
// Nothing here invents content: every fix comes from a word list in /src/data.
//
// A suggestion looks like:
//   { id, group, label, newText, context: { before, match, after } }
// evaluate() then adds the width effect: { width, deltaPx, deltaChars, status }.

import powerVerbs from '../data/powerVerbs.js';
import shorterWords from '../data/shorterWords.js';
import shortForms from '../data/shortForms.js';
import articleRules from '../data/articleRules.js';
import fillTips from '../data/fillTips.js';
import {
  applyEdit,
  contextOf,
  countChars,
  escapeRegExp,
  firstWord,
  hasNumber,
  matchCase,
  phraseRegex,
} from './text.js';
import { statusForWidth } from './fit.js';

const MAX_VERB_OPTIONS = 6;

function suggestion(group, text, start, end, replacement, label) {
  return {
    id: `${group}:${start}:${end}:${replacement}`,
    group,
    label,
    newText: applyEdit(text, start, end, replacement),
    context: contextOf(text, start, end),
  };
}

function lastWordBefore(text, index) {
  const words = text.slice(0, index).trim().split(/\s+/);
  return (words.pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function firstWordAfter(text, index) {
  const words = text.slice(index).trim().split(/\s+/);
  return (words[0] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Finds every match of the list's phrases, longest phrases first, never overlapping. */
function findPhrases(text, phrases) {
  const sorted = [...phrases].sort((a, b) => b.length - a.length);
  const taken = [];
  const found = [];
  for (const phrase of sorted) {
    for (const m of text.matchAll(phraseRegex(phrase))) {
      const start = m.index;
      const end = start + m[0].length;
      if (taken.some(([a, b]) => start < b && end > a)) continue;
      taken.push([start, end]);
      found.push({ phrase, start, end, matched: m[0] });
    }
  }
  return found.sort((a, b) => a.start - b.start);
}

// ---------- a) Remove articles ----------

export function findArticleRemovals(text, rules = articleRules) {
  const protectedRanges = [];
  for (const phrase of rules.keepPhrases) {
    for (const m of text.matchAll(phraseRegex(phrase))) {
      protectedRanges.push([m.index, m.index + m[0].length]);
    }
  }

  const pattern = new RegExp(`(^|\\s)(${rules.articles.map(escapeRegExp).join('|')})(?=\\s)`, 'gi');
  const out = [];
  for (const m of text.matchAll(pattern)) {
    const start = m.index + m[1].length;
    const word = m[2];
    const end = start + word.length;
    if (start === 0) continue; // never touch the opening word
    if (/^[A-Z]/.test(word)) continue; // "The Economic Times", "Grade A"
    if (rules.keepAfter.includes(lastWordBefore(text, start))) continue;
    if (rules.keepBefore.includes(firstWordAfter(text, end))) continue;
    if (protectedRanges.some(([a, b]) => start >= a && end <= b)) continue;
    out.push(suggestion('articles', text, start, end, '', `Remove “${word}”`));
  }
  return out;
}

// ---------- b) Shorter words ----------

export function findWordSwaps(text, swaps = shorterWords) {
  return findPhrases(text, Object.keys(swaps)).map(({ phrase, start, end, matched }) => {
    const replacement = matchCase(matched, swaps[phrase]);
    const label = replacement ? `“${matched}” → “${replacement}”` : `Remove “${matched}”`;
    return suggestion('swaps', text, start, end, replacement, label);
  });
}

// ---------- c) Short forms ----------

const NUMBER_BEFORE = /(\d[\d,.]*)(\s?)$/;
const NUMBER_AFTER = /^(\s?)\d/;

export function findShortForms(text, forms = shortForms) {
  const byPhrase = new Map(forms.map((f) => [f.from.toLowerCase(), f]));
  const out = [];
  for (const { phrase, start: s, end: e, matched } of findPhrases(text, [...byPhrase.keys()])) {
    const rule = byPhrase.get(phrase);
    let start = s;
    let end = e;
    if (rule.numberBefore) {
      const m = text.slice(0, start).match(NUMBER_BEFORE);
      if (!m) continue;
      if (rule.glue) start -= m[2].length; // "20 percent" -> "20%"
    }
    if (rule.numberAfter) {
      const m = text.slice(end).match(NUMBER_AFTER);
      if (!m) continue;
      if (rule.glue) end += m[1].length; // "approximately 30" -> "~30"
    }
    const replacement = matchCase(matched, rule.to);
    out.push(suggestion('shortForms', text, start, end, replacement, `“${matched}” → “${replacement}”`));
  }
  return out;
}

/** Reverse of the short forms marked expandWhenShort, e.g. "&" -> "and". */
export function findExpansions(text, forms = shortForms) {
  const out = [];
  for (const rule of forms.filter((f) => f.expandWhenShort)) {
    for (const m of text.matchAll(phraseRegex(rule.to))) {
      const start = m.index;
      const end = start + m[0].length;
      out.push(suggestion('expand', text, start, end, rule.from, `“${rule.to}” → “${rule.from}”`));
    }
  }
  return out;
}

// ---------- d) Swap the starting verb ----------

/** verb (lower case) -> { verb, categories } */
export function buildVerbIndex(verbs = powerVerbs) {
  const index = new Map();
  for (const [category, list] of Object.entries(verbs)) {
    for (const verb of list) {
      const key = verb.toLowerCase();
      if (!index.has(key)) index.set(key, { verb, categories: [] });
      index.get(key).categories.push(category);
    }
  }
  return index;
}

const DEFAULT_VERB_INDEX = buildVerbIndex(powerVerbs);

/**
 * Other verbs from the same category as the point's first word that are narrower
 * (direction 'shorter') or wider ('longer') in the chosen font.
 */
export function findVerbSwaps(text, measure, direction = 'shorter', verbs = powerVerbs) {
  const first = firstWord(text);
  if (!first) return [];
  const index = verbs === powerVerbs ? DEFAULT_VERB_INDEX : buildVerbIndex(verbs);
  const entry = index.get(first.word.toLowerCase());
  if (!entry) return [];

  const currentWidth = measure(first.word);
  const seen = new Set([first.word.toLowerCase()]);
  const out = [];
  for (const category of entry.categories) {
    for (const verb of verbs[category]) {
      const key = verb.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const w = measure(verb);
      if (direction === 'shorter' ? w >= currentWidth : w <= currentWidth) continue;
      const s = suggestion('verbs', text, first.start, first.end, verb, `${first.word} → ${verb}`);
      s.category = category;
      out.push(s);
    }
  }
  return out;
}

// ---------- Width effect and ranking ----------

/** Adds width effect to each suggestion: new width, change in px and in characters, new status. */
export function evaluate(text, suggestions, measure, limits) {
  const baseWidth = measure(text);
  const avgCharWidth = baseWidth / countChars(text) || 1;
  return suggestions.map((s) => {
    const width = measure(s.newText);
    const status = statusForWidth(width, limits);
    let distance = 0;
    if (width > limits.maxWidth) distance = width - limits.maxWidth;
    else if (width < limits.minWidth) distance = limits.minWidth - width;
    return {
      ...s,
      width,
      deltaPx: width - baseWidth,
      deltaChars: (width - baseWidth) / avgCharWidth,
      status,
      distance,
    };
  });
}

/** Ranks by "closest to fitting", then by "smallest change". Fitting edits come first. */
export function rankByFit(items) {
  return [...items].sort(
    (a, b) => a.distance - b.distance || Math.abs(a.deltaPx) - Math.abs(b.deltaPx),
  );
}

/** The smallest single edit that makes the point fit, or null. */
export function bestFix(items) {
  const fitting = items.filter((i) => i.status === 'fits');
  if (!fitting.length) return null;
  return fitting.reduce((best, i) => (Math.abs(i.deltaPx) < Math.abs(best.deltaPx) ? i : best));
}

// ---------- What the Line Fitter calls ----------

const SHORTEN_GROUPS = [
  {
    id: 'articles',
    title: 'Remove articles',
    hint: 'Drops “the”, “a” and “an” where it is safe. CV style allows this.',
    find: (text) => findArticleRemovals(text),
    canApplyAll: true,
  },
  {
    id: 'swaps',
    title: 'Shorter words',
    hint: 'Swaps wordy phrases for shorter ones, and drops filler words.',
    find: (text) => findWordSwaps(text),
    canApplyAll: true,
  },
  {
    id: 'shortForms',
    title: 'Symbols and short forms',
    hint: '“&”, “%”, “Cr”, “YoY”, “KPIs” and other forms CVs accept.',
    find: (text) => findShortForms(text),
    canApplyAll: true,
  },
  {
    id: 'verbs',
    title: 'Shorter starting verb',
    hint: 'Narrower verbs from the same category. Check the meaning still holds.',
    find: (text, measure) => findVerbSwaps(text, measure, 'shorter'),
    canApplyAll: false,
    rank: true,
  },
];

const LENGTHEN_GROUPS = [
  {
    id: 'verbs',
    title: 'Longer starting verb',
    hint: 'Wider verbs from the same category. Check the meaning still holds.',
    find: (text, measure) => findVerbSwaps(text, measure, 'longer'),
    canApplyAll: false,
    rank: true,
  },
  {
    id: 'expand',
    title: 'Write symbols in full',
    hint: 'Spell out “&” as “and”.',
    find: (text) => findExpansions(text),
    canApplyAll: true,
  },
];

function buildGroups(defs, text, measure, limits) {
  const groups = defs.map((def) => {
    let items = evaluate(text, def.find(text, measure), measure, limits);
    if (def.rank) items = rankByFit(items).slice(0, MAX_VERB_OPTIONS);
    return { id: def.id, title: def.title, hint: def.hint, canApplyAll: def.canApplyAll, items };
  });
  const all = groups.flatMap((g) => g.items);
  return { groups, best: bestFix(all) };
}

/** Fixes for a point that is too long: { groups, best }. */
export function getShortenOptions(text, measure, limits) {
  return buildGroups(SHORTEN_GROUPS, text, measure, limits);
}

/** Fixes and reminders for a point that is too short: { groups, best, tips }. */
export function getLengthenOptions(text, measure, limits) {
  const result = buildGroups(LENGTHEN_GROUPS, text, measure, limits);
  const tips = [...(hasNumber(text) ? [] : [fillTips.noNumber]), ...fillTips.general];
  return { ...result, tips };
}

/** Applies every fix in one group, one at a time, re-checking the text after each. */
export function applyAllInGroup(text, groupId, measure) {
  const def = [...SHORTEN_GROUPS, ...LENGTHEN_GROUPS].find((g) => g.id === groupId && g.canApplyAll);
  if (!def) return text;
  let current = text;
  for (let i = 0; i < 100; i += 1) {
    const [next] = def.find(current, measure);
    if (!next || next.newText === current) break;
    current = next.newText;
  }
  return current;
}
