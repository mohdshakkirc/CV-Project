// Recognises verbs and their tense, using the power verb list plus simple English rules.
//
// From each past-tense verb in powerVerbs.js ("Managed") we work out its other forms:
//   present  "manage", "manages"     -> tense 'present'
//   -ing     "managing"              -> tense 'ing'
// Any form maps back to the listed past verb, so the checker can suggest "Managed".

import powerVerbs from '../data/powerVerbs.js';
import checkerRules from '../data/checkerRules.js';

const { irregularPast } = checkerRules;

/** Possible present forms of a past-tense verb. Over-generates a little, which is harmless. */
export function baseForms(past) {
  const p = past.toLowerCase();
  if (irregularPast[p]) return [irregularPast[p]];
  const out = new Set();
  if (p.endsWith('ied')) {
    out.add(`${p.slice(0, -3)}y`); // identified -> identify
  } else if (p.endsWith('ed')) {
    const stem = p.slice(0, -2);
    out.add(stem); // launched -> launch
    out.add(p.slice(0, -1)); // created -> create
    if (/([b-df-hj-np-tv-z])\1$/.test(stem)) out.add(stem.slice(0, -1)); // planned -> plan
  }
  return [...out];
}

function presentForms(base) {
  const forms = [base, `${base}s`, `${base}es`];
  if (/[^aeiou]y$/.test(base)) forms.push(`${base.slice(0, -1)}ies`); // identify -> identifies
  return forms;
}

function ingForms(base) {
  const forms = [`${base}ing`];
  if (/[^e]e$/.test(base)) forms.push(`${base.slice(0, -1)}ing`); // manage -> managing
  if (/[^aeiou][aeiou][b-df-hj-np-tv-z]$/.test(base)) forms.push(`${base}${base.slice(-1)}ing`); // plan -> planning
  return forms;
}

/** Builds lookup tables from a verb list. Exported so tests can pass their own list. */
export function buildVerbTables(verbs = powerVerbs) {
  const past = new Map(); // 'managed' -> { verb: 'Managed', categories: [...] }
  for (const [category, list] of Object.entries(verbs)) {
    for (const verb of list) {
      const key = verb.toLowerCase();
      if (!past.has(key)) past.set(key, { verb, categories: [] });
      past.get(key).categories.push(category);
    }
  }
  const present = new Map(); // 'manage' / 'manages' -> 'Managed'
  const ing = new Map(); // 'managing' -> 'Managed'
  for (const [key, { verb }] of past) {
    for (const base of baseForms(key)) {
      for (const form of presentForms(base)) if (!past.has(form) && !present.has(form)) present.set(form, verb);
      for (const form of ingForms(base)) if (!ing.has(form)) ing.set(form, verb);
    }
  }
  return { past, present, ing };
}

const DEFAULT_TABLES = buildVerbTables(powerVerbs);

/**
 * What kind of verb is this word?
 *   { tense: 'past' | 'present' | 'ing', listed: true/false, pastForm: 'Managed' | null }
 * Returns null if the word does not look like a verb at all.
 * listed = it is (a form of) a verb in powerVerbs.js.
 */
export function classifyVerb(word, tables = DEFAULT_TABLES) {
  const w = String(word || '').toLowerCase();
  if (!w) return null;
  if (tables.past.has(w)) return { tense: 'past', listed: true, pastForm: tables.past.get(w).verb };
  if (irregularPast[w]) {
    // e.g. "forecast" is both past and present; treat it as past.
    const listedAs = tables.present.get(w) || null;
    return { tense: 'past', listed: Boolean(listedAs), pastForm: listedAs };
  }
  if (tables.present.has(w)) return { tense: 'present', listed: true, pastForm: tables.present.get(w) };
  if (tables.ing.has(w)) return { tense: 'ing', listed: true, pastForm: tables.ing.get(w) };
  if (/^[a-z][a-z-]{2,}ed$/.test(w)) return { tense: 'past', listed: false, pastForm: null };
  return null;
}

/** Categories a listed past verb belongs to, e.g. 'Led' -> ['Leadership']. */
export function categoriesOf(pastVerb, tables = DEFAULT_TABLES) {
  return tables.past.get(String(pastVerb || '').toLowerCase())?.categories || [];
}
