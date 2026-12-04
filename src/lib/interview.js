// Interview Prep: finds the figures in a point and builds likely interview questions
// from the rule bank in /src/data/interviewRules.js.

import interviewRules from '../data/interviewRules.js';
import tools from '../data/tools.js';
import { escapeRegExp } from './text.js';
import { openingVerb } from './checker.js';
import { categoriesOf } from './verbs.js';

// ---------- Figures ----------

const CURRENCY = String.raw`(?:INR|Rs\.?|₹|USD|US\$|\$|€|EUR)\s?`;
const NUMBER = String.raw`[~≈]?\d[\d,]*(?:\.\d+)?`;
const UNIT = [
  String.raw`\s?(?:%|percent\b|per cent\b|pp\b|bps\b)`,
  String.raw`\s?[x×](?![A-Za-z])`,
  String.raw`\s?(?:lakhs?|crores?|Cr|L|K|k|Mn|mn|Bn|bn|million|billion|thousand)(?![A-Za-z])`,
  String.raw`[\s-](?:hours?|hrs?|days?|weeks?|months?|quarters?|years?|yrs?|semesters?|minutes?|mins?)(?![A-Za-z])`,
  String.raw`(?:st|nd|rd|th)(?![A-Za-z])`,
  String.raw`-[A-Za-z]+`,
].join('|');
const FIGURE_RE = new RegExp(String.raw`(?<![A-Za-z0-9.,])(?:${CURRENCY})?${NUMBER}(?:${UNIT})?\+?`, 'g');

const MAGNITUDE_RE = /(lakhs?|crores?|Cr|L|K|k|Mn|mn|Bn|bn|million|billion|thousand)\+?$/;
const TIME_RE = /(hours?|hrs?|days?|weeks?|months?|quarters?|years?|yrs?|semesters?|minutes?|mins?)$/i;
const YEAR_RE = /^(19[5-9]\d|20[0-3]\d)$/;
// Words that cannot be the thing being counted ("40 of", "6 in").
const NOT_A_NOUN = new Set([
  'to', 'in', 'of', 'and', 'by', 'for', 'the', 'a', 'an', 'with', 'across', 'over', 'per',
  'from', 'on', 'at', 'as', 'into', 'within', 'than', 'or', '&', 'via', 'through', 'under',
]);

/**
 * Every figure in a point, with what kind it is:
 *   percent "18%", multiplier "3x", money "INR 2.4 lakh", time "3 months",
 *   rank "top 5", "2nd", count "40 stores", "6-member".
 * Bare years ("in 2023") are skipped. Returns [{ start, end, text, kind }].
 */
export function findFigures(text) {
  const out = [];
  for (const m of String(text || '').matchAll(FIGURE_RE)) {
    let start = m.index;
    let end = start + m[0].length;
    let figure = m[0];
    const before = text.slice(0, start);
    // The word or two after a number, if they could be what is counted ("40 stores", "5 regional heads").
    const next = text.slice(end).match(/^\s([A-Za-z][A-Za-z-]*)(?:\s([A-Za-z][A-Za-z-]*))?/);
    const nextWord = next && !NOT_A_NOUN.has(next[1].toLowerCase()) ? next[1] : null;
    const secondWord = nextWord && next[2] && !NOT_A_NOUN.has(next[2].toLowerCase()) ? next[2] : null;
    const bare = /^[~≈]?\d[\d,]*(?:\.\d+)?\+?$/.test(figure);

    let kind;
    if (/(top|rank(ed)?|AIR|#|No\.?|position)\s*$/i.test(before) || /\d(st|nd|rd|th)$/i.test(figure) || /^percentile/i.test(nextWord || '')) {
      kind = 'rank';
    } else if (/(%|percent|per cent|pp|bps)$/i.test(figure)) {
      kind = 'percent';
    } else if (/\d\s?[x×]$/i.test(figure)) {
      kind = 'multiplier';
    } else if (new RegExp(`^${CURRENCY}`).test(figure) || (MAGNITUDE_RE.test(figure) && !nextWord)) {
      kind = 'money';
    } else if (TIME_RE.test(figure)) {
      kind = 'time';
    } else {
      kind = 'count';
    }

    if (bare && YEAR_RE.test(figure) && !nextWord) continue; // "CAT 2023", "in 2024"
    if (kind === 'count' && nextWord) {
      end += ` ${nextWord}${secondWord ? ` ${secondWord}` : ''}`.length; // "40" -> "40 stores"
      figure = text.slice(start, end);
    }
    out.push({ start, end, text: figure.trim(), kind });
  }
  return out;
}

// ---------- Matching helpers ----------

/** Tools named in the point. Case-sensitive, whole words only. */
export function findTools(text, toolList = tools) {
  return toolList.filter((tool) => new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(tool)}(?![A-Za-z0-9+])`).test(text));
}

/** True if any word in the text starts with this keyword ("negotiat" -> "negotiated"). */
function hasWordStarting(text, keyword) {
  return new RegExp(`(?<![A-Za-z])${escapeRegExp(keyword)}`, 'i').test(text);
}

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
}

// ---------- Questions ----------

/**
 * Likely interview questions for one point, in rule order.
 * Each: { key, group, question }. `key` stays the same while the point keeps the same
 * tool / word and the same number of figures, so saved answers stay attached.
 */
export function questionsFor(text, rules = interviewRules, toolList = tools) {
  const figures = findFigures(text);
  const opening = openingVerb(text);
  const pastVerb = opening.kind === 'verb' ? opening.pastForm || opening.word : '';
  const categories = pastVerb ? categoriesOf(pastVerb) : [];
  const foundTools = findTools(text, toolList);

  const out = [];
  const seen = new Set();
  const add = (rule, values, match = '') => {
    rule.questions.forEach((template, i) => {
      const question = fill(template, { verb: opening.word, ...values });
      if (seen.has(question.toLowerCase())) return;
      seen.add(question.toLowerCase());
      out.push({ key: `${rule.id}|${match.toLowerCase()}|${i}`, group: rule.group, question });
    });
  };

  for (const rule of rules) {
    const when = rule.when || {};
    if (when.always) {
      add(rule, {});
    } else if (when.noFigure) {
      if (figures.length === 0) add(rule, {});
    } else if (when.figure) {
      figures
        .filter((f) => when.figure.includes(f.kind))
        .slice(0, 4)
        // Keyed by position ("first % figure"), so editing 18% to 20% keeps the answer attached.
        .forEach((f, n) => add(rule, { figure: f.text }, `#${n + 1}`));
    } else if (when.verbs) {
      if (pastVerb && when.verbs.some((v) => v.toLowerCase() === pastVerb.toLowerCase())) add(rule, {});
    } else if (when.categories) {
      if (categories.some((c) => when.categories.includes(c))) add(rule, {});
    } else if (when.words) {
      const word = when.words.find((w) => hasWordStarting(text, w));
      if (word) add(rule, { word }, word);
    } else if (when.tool) {
      foundTools.slice(0, 2).forEach((tool) => add(rule, { tool }, tool));
    }
  }
  return out;
}

/** Plain-text revision sheet: every point, its figures, questions and answers. */
export function qaSheet(points, answers) {
  const lines = ['SIP CV – interview preparation', ''];
  points.forEach((point, i) => {
    lines.push(`${i + 1}. ${point.text}`);
    const figures = findFigures(point.text).map((f) => f.text);
    if (figures.length) lines.push(`   Keep proof for: ${figures.join(', ')}`);
    for (const q of questionsFor(point.text)) {
      lines.push(`   Q: ${q.question}`);
      lines.push(`   A: ${answers?.[point.id]?.[q.key]?.answer?.trim() || '(not answered yet)'}`);
    }
    lines.push('');
  });
  return lines.join('\n');
}
