// "Copy prompt for ChatGPT / Claude": builds a ready-made prompt from the student's story
// and the template rules, then reads the AI's answer back so the code can check it.
// Nothing is sent anywhere by this tool: the student copies and pastes by hand.

import { cleanPoint } from './text.js';
import { findWeakPhrases, hasFigure, openingVerb } from './checker.js';

const has = (v) => v !== '' && v != null && !Number.isNaN(Number(v));

/**
 * The prompt text. `usedVerbs` are opening verbs already on the CV, so the AI can avoid them.
 */
export function buildPrompt({ story, settings, usedVerbs = [] }) {
  const rules = [];
  if (has(settings.charMin) && has(settings.charMax)) {
    rules.push(`One line only: between ${settings.charMin} and ${settings.charMax} characters, counting spaces.`);
  } else if (has(settings.charMax)) {
    rules.push(`One line only: at most ${settings.charMax} characters, counting spaces.`);
  } else {
    rules.push('One line only.');
  }
  if (has(settings.wordMin) && has(settings.wordMax)) {
    rules.push(`Between ${settings.wordMin} and ${settings.wordMax} words.`);
  } else if (has(settings.wordMax)) {
    rules.push(`At most ${settings.wordMax} words.`);
  } else if (has(settings.wordMin)) {
    rules.push(`At least ${settings.wordMin} words.`);
  }
  rules.push(
    'Start with a strong action verb in the past tense, such as Led, Built or Analysed. Never start with "Responsible for", "Helped", "Worked on" or "Involved in".',
    'Use only numbers that appear in my story. Never invent, estimate or round up a figure.',
    'If a point has no number, first ask me questions (by how much, how many, over what period) and wait for my answers before writing that point.',
    'Show the result or impact wherever my story gives one.',
    'Use Indian English spelling (utilised, organised, programme) and lakh / crore for Indian amounts.',
    'No full stop at the end. No "I", "my" or "we".',
  );
  if (usedVerbs.length) {
    rules.push(`These verbs already start other points on my CV, so avoid them: ${usedVerbs.join(', ')}.`);
  }

  return [
    'I am an MBA student at IIM Udaipur writing my CV for the Summer Internship Process. Each line of the CV is one point. Turn my experience below into CV points.',
    '',
    'Rules for every point:',
    ...rules.map((r, i) => `${i + 1}. ${r}`),
    '',
    'Give 3 options for each point.',
    '',
    'When you give the final points, use exactly this format and put nothing else on these lines:',
    'Point 1: <short title>',
    '- <option 1>',
    '- <option 2>',
    '- <option 3>',
    '',
    'My story:',
    '"""',
    cleanStory(story),
    '"""',
  ].join('\n');
}

function cleanStory(story) {
  return String(story || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Opening verbs of the saved points, without repeats, in CV order. */
export function usedOpeningVerbs(points) {
  const seen = new Set();
  const out = [];
  for (const p of points) {
    const o = openingVerb(p.text);
    if (o.kind !== 'verb') continue;
    const verb = o.word[0].toUpperCase() + o.word.slice(1);
    if (!seen.has(verb.toLowerCase())) {
      seen.add(verb.toLowerCase());
      out.push(verb);
    }
  }
  return out;
}

// ---------- Reading the AI's answer ----------

const CHATTER = /^(here (are|is)|sure|certainly|of course|note|notes|these|this|that|let me|i('ve| have| can| will| would|'d|'ll)|below|feel free|if you|would you|okay|ok|great|thanks|thank you|hope|happy to|option \d+ is|all (options|points))\b/i;
const OPTION_LABEL = /^(?:option|version|alt(?:ernative)?)\s*[\dA-Za-z]?\s*[:.)–—-]\s*/i;
const LIST_MARKER = /^(?:[-*•–—●▪]+|\(?\d{1,2}[.)]|\(?[a-cA-C][.)]|\d{1,2}:)\s+/;
const TRAILING_COUNT = /\s*[([]\s*~?\d+\s*(?:characters?|chars?|words?)[^)\]]*[)\]]\s*$|\s*[–—-]\s*~?\d+\s*(?:characters?|chars?)\s*$/i;

function stripLine(line) {
  return line
    .replace(/\*\*|__|`/g, '')
    .replace(/^\s*>\s*/, '')
    .trim()
    .replace(LIST_MARKER, '')
    .replace(OPTION_LABEL, '')
    .replace(/^["“'‘]+|["”'’]+$/g, '')
    .replace(TRAILING_COUNT, '')
    .replace(/^["“'‘]+|["”'’]+$/g, '')
    .replace(/^\*|\*$/g, '')
    .trim();
}

/**
 * Pulls the CV points out of an AI answer. Handles numbered or bulleted lists, bold text,
 * quotes, "Option 1:" labels and "(96 characters)" notes. Skips headings, questions and
 * chatty lines. Returns [{ text, heading }], where heading is the "Point 1: ..." line above.
 */
export function parseAiAnswer(answer) {
  const out = [];
  const seen = new Set();
  let heading = '';
  for (const raw of String(answer || '').split(/\r?\n/)) {
    if (/^\s*\|?\s*:?-{3,}/.test(raw)) continue; // table separator
    const isMarkdownHeading = /^\s*#+\s/.test(raw);
    const line = stripLine(raw.replace(/^\s*#+\s*/, '').replace(/^\s*\|/, '').replace(/\|\s*$/, ''));
    if (!line) continue;
    if (CHATTER.test(line)) continue; // "Here are three options:", "Let me know..."
    if (isMarkdownHeading || /:$/.test(line) || /^point\s*\d+\b/i.test(line)) {
      heading = line.replace(/:$/, '');
      continue;
    }
    if (/\?\s*$/.test(line)) continue; // a question for the student
    if (line.split(/\s+/).length < 5) continue; // labels and fragments
    const text = cleanPoint(line).replace(/\.$/, '');
    if (seen.has(text.toLowerCase())) continue;
    seen.add(text.toLowerCase());
    out.push({ text, heading });
  }
  return out;
}

// ---------- Invented numbers ----------

const NUMBER_WORDS = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
  ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', sixteen: '16',
  seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20', thirty: '30', forty: '40', fifty: '50',
  sixty: '60', seventy: '70', eighty: '80', ninety: '90', hundred: '100', thousand: '1000', dozen: '12',
};

function normaliseNumber(n) {
  const plain = n.replace(/,/g, '');
  return plain.includes('.') ? String(Number(plain)) : plain.replace(/^0+(?=\d)/, '');
}

/** Every number in a text, as plain strings: "2,000" -> "2000", "five" -> "5". */
export function numbersIn(text) {
  const t = String(text || '');
  const found = (t.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(normaliseNumber);
  for (const [word, digit] of Object.entries(NUMBER_WORDS)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(t)) found.push(digit);
  }
  return found;
}

/** Numbers in an AI option that do not appear anywhere in the student's story. */
export function inventedNumbers(option, story) {
  const known = new Set(numbersIn(story));
  return [...new Set((String(option).match(/\d[\d,]*(?:\.\d+)?/g) || []).filter((n) => !known.has(normaliseNumber(n))))];
}

// ---------- Checking one AI option ----------

/**
 * Quick rule checks on one AI option (line fit is shown separately).
 * Returns [{ severity: 'error' | 'warning', message }].
 */
export function checkOption(text, story) {
  const issues = [];
  for (const n of inventedNumbers(text, story)) {
    issues.push({ severity: 'error', message: `“${n}” is not in your story. Make sure the AI did not invent it.` });
  }
  const opening = openingVerb(text);
  if (opening.kind === 'weak' || opening.kind === 'none') {
    issues.push({ severity: 'error', message: `Does not start with an action verb (“${opening.word}”).` });
  } else if (opening.tense === 'present' || opening.tense === 'ing') {
    issues.push({ severity: 'warning', message: `Use the past tense: “${opening.pastForm}”.` });
  }
  if (!hasFigure(text)) issues.push({ severity: 'warning', message: 'No number in this option.' });
  for (const w of findWeakPhrases(text)) {
    if (w.start === 0 && opening.kind === 'weak') continue; // already reported as the opening
    issues.push({ severity: 'warning', message: `Weak phrase: “${w.phrase}”.` });
  }
  return issues;
}
