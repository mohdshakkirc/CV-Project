// Sanity checks on the word lists, so a typo while editing them is caught early.
import { describe, expect, it } from 'vitest';
import powerVerbs from './powerVerbs.js';
import shorterWords from './shorterWords.js';
import shortForms from './shortForms.js';
import articleRules from './articleRules.js';

describe('data files', () => {
  it('has at least 150 distinct power verbs, all capitalised', () => {
    const all = Object.values(powerVerbs).flat();
    expect(new Set(all.map((v) => v.toLowerCase())).size).toBeGreaterThanOrEqual(150);
    for (const verb of all) expect(verb).toMatch(/^[A-Z][a-z-]+$/);
  });

  it('has at least 100 shorter-word swaps, each actually shorter', () => {
    const pairs = Object.entries(shorterWords);
    expect(pairs.length).toBeGreaterThanOrEqual(100);
    for (const [long, short] of pairs) {
      expect(long, 'write the long form in lower case').toBe(long.toLowerCase());
      expect(short.length, `"${short}" should be shorter than "${long}"`).toBeLessThan(long.length);
    }
  });

  it('every short form is shorter than its long form', () => {
    for (const { from, to } of shortForms) {
      expect(to.length, `"${to}" should be shorter than "${from}"`).toBeLessThan(from.length);
      expect(from).toBe(from.toLowerCase());
    }
  });

  it('article rules are written in lower case', () => {
    const words = [...articleRules.keepAfter, ...articleRules.keepBefore, ...articleRules.keepPhrases];
    for (const w of words) expect(w).toBe(w.toLowerCase());
  });
});
