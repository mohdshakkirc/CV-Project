import { describe, expect, it } from 'vitest';
import {
  checkCv,
  findTenseClashes,
  findWeakPhrases,
  hasFigure,
  isHeading,
  openingVerb,
  splitByHighlights,
} from './checker.js';
import { baseForms, classifyVerb } from './verbs.js';
import powerVerbs from '../data/powerVerbs.js';
import checkerRules from '../data/checkerRules.js';

// Fake measurer: every character is 5 px wide. Lines hold 100 characters.
const measure = (text) => [...text].length * 5;
const limits = { maxWidth: 500, minWidth: 0 }; // minWidth 0: short test points still "fit"

const issuesOf = (result, type) => result.issues.filter((i) => i.type === type);

describe('verb recognition', () => {
  it('knows past, present and -ing forms of listed verbs', () => {
    expect(classifyVerb('Managed')).toMatchObject({ tense: 'past', listed: true });
    expect(classifyVerb('manage')).toMatchObject({ tense: 'present', pastForm: 'Managed' });
    expect(classifyVerb('Manages')).toMatchObject({ tense: 'present', pastForm: 'Managed' });
    expect(classifyVerb('Managing')).toMatchObject({ tense: 'ing', pastForm: 'Managed' });
    expect(classifyVerb('Lead')).toMatchObject({ tense: 'present', pastForm: 'Led' });
    expect(classifyVerb('Planning')).toMatchObject({ tense: 'ing', pastForm: 'Planned' });
    expect(classifyVerb('Identifies')).toMatchObject({ tense: 'present', pastForm: 'Identified' });
  });

  it('treats unknown -ed words as past but not listed, and nouns as not verbs', () => {
    expect(classifyVerb('Bootstrapped')).toMatchObject({ tense: 'past', listed: false });
    expect(classifyVerb('Member')).toBeNull();
  });

  it('every listed verb ends in "ed" or is in the irregular list', () => {
    for (const verb of Object.values(powerVerbs).flat()) {
      const key = verb.toLowerCase();
      expect(key.endsWith('ed') || key in checkerRules.irregularPast, `${verb} needs an irregularPast entry`).toBe(true);
    }
  });

  it('baseForms covers regular patterns', () => {
    expect(baseForms('created')).toContain('create');
    expect(baseForms('launched')).toContain('launch');
    expect(baseForms('planned')).toContain('plan');
    expect(baseForms('identified')).toEqual(['identify']);
    expect(baseForms('led')).toEqual(['lead']);
  });
});

describe('single-point rules', () => {
  it('finds figures as digits or number words', () => {
    expect(hasFigure('Cut costs by 20%')).toBe(true);
    expect(hasFigure('Doubled sales in a quarter')).toBe(true);
    expect(hasFigure('Ranked first in class')).toBe(true);
    expect(hasFigure('Improved team morale')).toBe(false);
  });

  it('finds weak phrases, longest first and whole words only', () => {
    const found = findWeakPhrases('Was responsible for many vendors in Germany');
    expect(found.map((f) => f.phrase)).toEqual(['responsible for', 'many']);
  });

  it('classifies the opening word', () => {
    expect(openingVerb('Led a team').kind).toBe('verb');
    expect(openingVerb('Responsible for sales').kind).toBe('weak');
    expect(openingVerb('Member of the club').kind).toBe('none');
    expect(openingVerb('20% growth').kind).toBe('none');
  });

  it('catches mixed tense inside a point, but not nouns', () => {
    expect(findTenseClashes('Led a team and manage the budget', 'past').map((c) => c.word)).toEqual(['manage']);
    expect(findTenseClashes('Led sales, drive 20% growth', 'past').map((c) => c.word)).toEqual(['drive']);
    expect(findTenseClashes('Managed P&L and budget of INR 2 Cr', 'past')).toEqual([]);
    expect(findTenseClashes('Led design and research of 3 apps', 'past')).toEqual([]);
    expect(findTenseClashes('Led a team, cutting costs by 20%', 'past')).toEqual([]);
  });

  it('catches verbs that are rarely nouns even without "the" or a number after them', () => {
    expect(
      findTenseClashes('Analysed data of 40 stores and identify slow-moving SKUs', 'past').map((c) => c.word),
    ).toEqual(['identify']);
    expect(findTenseClashes('Drove growth and market share by 10%', 'past')).toEqual([]);
    expect(findTenseClashes('Built pricing tool and plan for 3 SKUs', 'past')).toEqual([]);
    expect(findTenseClashes('Revamped website and design team rituals', 'past')).toEqual([]);
  });
});

describe('checkCv', () => {
  it('flags each rule on the right point', () => {
    const { results } = checkCv(
      [
        'Led a team of 5 to launch an app',
        'Responsible for social media',
        'Member of the cultural committee',
        'Managing vendors for 3 events',
        'Led sales and helped in hiring 4 interns',
        'Analyse data of 200 stores',
      ],
      measure,
      limits,
    );
    expect(results[0].issues.filter((i) => i.severity !== 'info').map((i) => i.type)).toEqual(['repeat']);
    expect(issuesOf(results[1], 'verb')[0].message).toMatch(/weak word, “Responsible for”/);
    expect(issuesOf(results[1], 'weak')).toHaveLength(0); // reported once, as the opening issue
    expect(issuesOf(results[1], 'number')).toHaveLength(1);
    expect(issuesOf(results[2], 'verb')[0].severity).toBe('error');
    expect(issuesOf(results[3], 'tense')[0].message).toMatch(/Managed/);
    expect(issuesOf(results[4], 'weak')[0].message).toMatch(/helped/);
    expect(issuesOf(results[4], 'repeat')[0].message).toMatch(/point 1/);
    expect(issuesOf(results[5], 'tense')[0].tip).toMatch(/Analysed/);
  });

  it('suggests unused verbs from the same category for repeats', () => {
    const { results } = checkCv(['Led a team of 5', 'Led 3 events', 'Headed a club of 40'], measure, limits);
    const alternatives = issuesOf(results[0], 'repeat')[0].alternatives;
    expect(alternatives.length).toBeGreaterThan(0);
    expect(alternatives).not.toContain('Headed'); // already used in the CV
    expect(alternatives).not.toContain('Led');
  });

  it('flags points that do not fit', () => {
    const { results } = checkCv(['Led ' + 'x'.repeat(110)], measure, limits);
    expect(issuesOf(results[0], 'fit')[0]).toMatchObject({ severity: 'error' });
  });

  it('builds the summary', () => {
    const { summary } = checkCv(
      ['Led a team of 5', 'Led 3 events', 'Built a website', 'Built 2 apps', 'Built a CRM'],
      measure,
      limits,
    );
    expect(summary.total).toBe(5);
    expect(summary.withNumbers).toBe(3);
    expect(summary.repeatedVerbs).toEqual([
      { verb: 'Built', count: 3, points: [3, 4, 5] },
      { verb: 'Led', count: 2, points: [1, 2] },
    ]);
    expect(summary.issueCounts.repeat).toBe(5);
    expect(summary.issueCounts.number).toBe(2);
  });

  it('ignores blank lines and pasted bullets', () => {
    const { summary, results } = checkCv(['• Led 5 people', '', '   '], measure, limits);
    expect(summary.total).toBe(1);
    expect(results[0].text).toBe('Led 5 people');
  });

  it('uses the CV majority tense', () => {
    const { results } = checkCv(['Manage 3 stores', 'Lead 5 people', 'Built 2 apps'], measure, limits);
    expect(issuesOf(results[2], 'tense')[0].message).toMatch(/most of your points are in present tense/);
    expect(issuesOf(results[0], 'tense')).toHaveLength(0);
  });
});

describe('helpers', () => {
  it('splitByHighlights splits text into coloured parts', () => {
    expect(splitByHighlights('Led many teams', [{ start: 4, end: 8, kind: 'weak' }])).toEqual([
      { text: 'Led ', kind: null },
      { text: 'many', kind: 'weak' },
      { text: ' teams', kind: null },
    ]);
  });

  it('isHeading spots headings', () => {
    expect(isHeading('WORK EXPERIENCE')).toBe(true);
    expect(isHeading('Positions of Responsibility:')).toBe(true);
    expect(isHeading('Led a team of 5')).toBe(false);
    expect(isHeading('Built CRM in SQL')).toBe(false);
  });
});
