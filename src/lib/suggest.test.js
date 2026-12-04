import { describe, expect, it } from 'vitest';
import {
  applyAllInGroup,
  bestFix,
  evaluate,
  findArticleRemovals,
  findExpansions,
  findShortForms,
  findVerbSwaps,
  findWordSwaps,
  getLengthenOptions,
  getShortenOptions,
} from './suggest.js';

// Fake measurer: every character is 5 px wide.
const measure = (text) => [...text].length * 5;
const texts = (list) => list.map((s) => s.newText);

describe('a) article removal', () => {
  it('removes articles in the middle of a point', () => {
    const out = findArticleRemovals('Led the redesign of an app for a bank');
    expect(texts(out)).toEqual([
      'Led redesign of an app for a bank',
      'Led the redesign of app for a bank',
      'Led the redesign of an app for bank',
    ]);
  });

  it('never removes the first word', () => {
    expect(findArticleRemovals('A team of 5 built the app').map((s) => s.context.match)).toEqual(['the']);
  });

  it('keeps capitalised articles inside names and grades', () => {
    expect(findArticleRemovals('Quoted in The Economic Times for Grade A work')).toEqual([]);
  });

  it('keeps articles in "twice a week", "a few" and fixed phrases', () => {
    expect(findArticleRemovals('Ran sessions twice a week')).toEqual([]);
    expect(findArticleRemovals('Hired a few interns')).toEqual([]);
    expect(findArticleRemovals('Built a state of the art lab')).toHaveLength(1); // only the first "a"
    expect(findArticleRemovals('Named employee of the year')).toEqual([]);
    expect(findArticleRemovals('Saved 6 hours a week within a month')).toEqual([]);
  });

  it('ignores "a" inside abbreviations like a.m.', () => {
    expect(findArticleRemovals('Opened stores at 9 a.m. daily')).toEqual([]);
  });
});

describe('b) shorter word swaps', () => {
  it('swaps long words and keeps a capital first letter', () => {
    const out = findWordSwaps('Utilised SQL to analyse approximately 2,000 records');
    expect(texts(out)).toContain('Used SQL to analyse approximately 2,000 records');
    expect(texts(out)).toContain('Utilised SQL to analyse about 2,000 records');
  });

  it('replaces wordy phrases', () => {
    const out = findWordSwaps('Ran surveys in order to map demand');
    expect(texts(out)).toEqual(['Ran surveys to map demand']);
  });

  it('deletes filler words and tidies spaces', () => {
    const out = findWordSwaps('Trained a total of 50 staff');
    expect(texts(out)).toEqual(['Trained 50 staff']);
  });

  it('re-capitalises when the first word is deleted', () => {
    expect(texts(findWordSwaps('Successfully led 5 events'))).toEqual(['Led 5 events']);
  });

  it('prefers the longest phrase and never overlaps', () => {
    const out = findWordSwaps('Team comprising of 5 analysts');
    expect(texts(out)).toEqual(['Team of 5 analysts']);
  });

  it('does not match inside other words', () => {
    expect(findWordSwaps('Revery is a brand')).toEqual([]); // contains "very"
  });
});

describe('c) short forms', () => {
  it('turns "and" into "&"', () => {
    expect(texts(findShortForms('Led sales and marketing'))).toEqual(['Led sales & marketing']);
  });

  it('glues % to the number', () => {
    expect(texts(findShortForms('Cut costs by 20 percent'))).toEqual(['Cut costs by 20%']);
    expect(texts(findShortForms('Cut costs by 20 per cent'))).toEqual(['Cut costs by 20%']);
  });

  it('only uses number-based forms next to a number', () => {
    expect(findShortForms('Tracked the percent of returns')).toEqual([]);
    expect(texts(findShortForms('Raised INR 2.5 crore'))).toEqual(['Raised INR 2.5 Cr']);
    expect(texts(findShortForms('Saved approximately 30 hours'))).toEqual(['Saved ~30 hours']);
  });

  it('uses accepted business short forms', () => {
    expect(texts(findShortForms('Built key performance indicators dashboard'))).toEqual(['Built KPIs dashboard']);
    expect(texts(findShortForms('Grew revenue year-on-year'))).toEqual(['Grew revenue YoY']);
  });

  it('expands "&" back to "and" but leaves P&L alone', () => {
    expect(texts(findExpansions('Owned P&L & pricing'))).toEqual(['Owned P&L and pricing']);
  });
});

describe('d) verb swaps', () => {
  it('offers only shorter verbs from the same category', () => {
    const out = findVerbSwaps('Spearheaded a 5-member team', measure, 'shorter');
    expect(out.length).toBeGreaterThan(0);
    for (const s of out) {
      const verb = s.newText.split(' ')[0];
      expect(verb.length).toBeLessThan('Spearheaded'.length);
      expect(s.category).toBe('Leadership');
    }
  });

  it('offers longer verbs when asked', () => {
    const out = findVerbSwaps('Led a 5-member team', measure, 'longer');
    expect(out.every((s) => s.newText.split(' ')[0].length > 3)).toBe(true);
  });

  it('returns nothing when the point does not start with a known verb', () => {
    expect(findVerbSwaps('Responsible for sales', measure, 'shorter')).toEqual([]);
  });
});

describe('width effect and ranking', () => {
  const limits = { maxWidth: 100, minWidth: 90 }; // 20 chars max, 18 min

  it('measures each suggestion and flags those that fit', () => {
    const text = 'Led the sales and ops'; // 21 chars, 1 too long
    const items = evaluate(text, findShortForms(text), measure, limits);
    expect(items[0].newText).toBe('Led the sales & ops');
    expect(items[0].deltaPx).toBe(-10);
    expect(items[0].deltaChars).toBeCloseTo(-2);
    expect(items[0].status).toBe('fits');
  });

  it('bestFix picks the smallest edit that fits', () => {
    const items = [
      { id: 'big', status: 'fits', deltaPx: -30 },
      { id: 'small', status: 'fits', deltaPx: -6 },
      { id: 'nofit', status: 'long', deltaPx: -2 },
    ];
    expect(bestFix(items).id).toBe('small');
    expect(bestFix([{ id: 'x', status: 'long', deltaPx: -1 }])).toBeNull();
  });

  it('getShortenOptions returns the four groups in order', () => {
    const text = 'Spearheaded the launch of a new app and utilised the feedback';
    const { groups } = getShortenOptions(text, measure, { maxWidth: 250, minWidth: 200 });
    expect(groups.map((g) => g.id)).toEqual(['articles', 'swaps', 'shortForms', 'verbs']);
    expect(groups.every((g) => g.items.length > 0)).toBe(true);
  });

  it('getLengthenOptions asks for a figure when there is no number', () => {
    const withoutNumber = getLengthenOptions('Led the team', measure, { maxWidth: 500, minWidth: 450 });
    const withNumber = getLengthenOptions('Led 5 people', measure, { maxWidth: 500, minWidth: 450 });
    expect(withoutNumber.tips[0]).toMatch(/figure/);
    expect(withNumber.tips.some((t) => /Add a figure/.test(t))).toBe(false);
  });

  it('applyAllInGroup applies every fix in a group', () => {
    expect(applyAllInGroup('Led the team and the vendors and the budget', 'articles', measure)).toBe(
      'Led team and vendors and budget',
    );
    expect(applyAllInGroup('Led A and B and C', 'shortForms', measure)).toBe('Led A & B & C');
  });
});
