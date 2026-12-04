import { describe, expect, it } from 'vitest';
import {
  analyseResult,
  buildVersions,
  filterVerbs,
  ingToPast,
  numberPhrase,
  pastToIng,
  toolPhrase,
  whatPhrase,
} from './builder.js';
import powerVerbs from '../data/powerVerbs.js';

describe('verb forms', () => {
  it('turns past tense into -ing', () => {
    expect(pastToIng('Analysed')).toBe('analysing');
    expect(pastToIng('reduced')).toBe('reducing');
    expect(pastToIng('planned')).toBe('planning');
    expect(pastToIng('identified')).toBe('identifying');
    expect(pastToIng('led')).toBe('leading');
    expect(pastToIng('cut')).toBe('cutting');
    expect(pastToIng('built')).toBe('building');
    expect(pastToIng('oversaw')).toBe('overseeing');
    expect(pastToIng('Pitch')).toBeNull();
  });

  it('gives an -ing form for every listed verb', () => {
    for (const verb of Object.values(powerVerbs).flat()) expect(pastToIng(verb), verb).toMatch(/ing$/);
  });

  it('turns -ing back into past tense', () => {
    expect(ingToPast('reducing')).toBe('reduced');
    expect(ingToPast('cutting')).toBe('cut');
    expect(ingToPast('planning')).toBe('planned');
    expect(ingToPast('identifying')).toBe('identified');
    expect(ingToPast('leading')).toBe('led');
    expect(ingToPast('boosting')).toBe('boosted');
  });
});

describe('reading the result box', () => {
  it('accepts past, present and -ing verbs', () => {
    expect(analyseResult('cut drop-offs')).toMatchObject({ kind: 'verb', past: 'cut', ing: 'cutting', rest: 'drop-offs' });
    expect(analyseResult('Reduce dead stock')).toMatchObject({ past: 'reduced', ing: 'reducing' });
    expect(analyseResult('lowering churn')).toMatchObject({ past: 'lowered', ing: 'lowering' });
    expect(analyseResult('grew sales')).toMatchObject({ past: 'grew', ing: 'growing' });
  });

  it('treats anything else as a phrase', () => {
    expect(analyseResult('18% fewer drop-offs')).toMatchObject({ kind: 'phrase', text: '18% fewer drop-offs' });
    expect(analyseResult('Speed of delivery rose')).toMatchObject({ kind: 'phrase' });
    expect(analyseResult('NPS rose to 62')).toMatchObject({ kind: 'phrase', text: 'NPS rose to 62' });
    expect(analyseResult('')).toMatchObject({ kind: 'none' });
  });
});

describe('small phrases', () => {
  it('joins the number with a small word, without changing it', () => {
    expect(numberPhrase('18%')).toBe('by 18%');
    expect(numberPhrase('3x')).toBe('by 3x');
    expect(numberPhrase('by 18%')).toBe('by 18%');
    expect(numberPhrase('18% to 25%')).toBe('from 18% to 25%');
    expect(numberPhrase('INR 2.4 lakh')).toBe('worth INR 2.4 lakh');
    expect(numberPhrase('3 months')).toBe('in 3 months');
    expect(numberPhrase('40 stores')).toBe('for 40 stores');
    expect(numberPhrase('')).toBe('');
  });

  it('joins the tool with "using" unless a joining word is there', () => {
    expect(toolPhrase('Figma')).toBe('using Figma');
    expect(toolPhrase('in Excel')).toBe('in Excel');
    expect(toolPhrase('')).toBe('');
  });

  it('cleans the "what" box', () => {
    expect(whatPhrase('The onboarding flow.')).toBe('the onboarding flow');
    expect(whatPhrase('Amazon seller data')).toBe('Amazon seller data');
  });
});

describe('buildVersions', () => {
  const form = {
    verb: 'Led',
    what: 'a 6-member team to redesign the onboarding flow',
    tool: 'Figma',
    number: '18%',
    result: 'cut drop-offs',
  };

  it('builds three versions when the result starts with a verb', () => {
    expect(buildVersions(form).map((v) => v.text)).toEqual([
      'Led a 6-member team to redesign the onboarding flow using Figma, cutting drop-offs by 18%',
      'Led a 6-member team to redesign the onboarding flow using Figma and cut drop-offs by 18%',
      'Cut drop-offs by 18% by leading a 6-member team to redesign the onboarding flow using Figma',
    ]);
  });

  it('builds phrase versions when the result is not a verb', () => {
    const texts = buildVersions({ ...form, result: '18% fewer drop-offs', number: '' }).map((v) => v.text);
    expect(texts).toEqual([
      'Led a 6-member team to redesign the onboarding flow using Figma, resulting in 18% fewer drop-offs',
      'Led a 6-member team to redesign the onboarding flow using Figma, with 18% fewer drop-offs',
    ]);
  });

  it('works without a result, tool or number', () => {
    expect(buildVersions({ verb: 'Organised', what: 'a case competition' }).map((v) => v.text)).toEqual([
      'Organised a case competition',
    ]);
    expect(buildVersions({ verb: 'Built', what: 'a dashboard', tool: 'Power BI', number: '12 KPIs' }).map((v) => v.text)).toEqual([
      'Built a dashboard using Power BI for 12 KPIs',
      'Built a dashboard for 12 KPIs using Power BI',
    ]);
  });

  it('never adds a number the student did not type', () => {
    const noNumber = { ...form, number: '', what: 'the onboarding redesign', result: 'cut drop-offs' };
    for (const v of buildVersions(noNumber)) expect(v.text).not.toMatch(/\d/);
  });

  it('needs a verb and a "what"', () => {
    expect(buildVersions({ verb: 'Led', what: '' })).toEqual([]);
    expect(buildVersions({ verb: '', what: 'a team' })).toEqual([]);
  });

  it('handles multi-word verbs', () => {
    const [, , third] = buildVersions({ verb: 'Set up', what: 'a CRM', number: '30%', result: 'raised follow-ups' });
    expect(third.text).toBe('Raised follow-ups by 30% by setting up a CRM');
  });
});

describe('filterVerbs', () => {
  it('matches verbs and whole categories', () => {
    expect(filterVerbs('').length).toBe(Object.keys(powerVerbs).length);
    const lead = filterVerbs('lead');
    expect(lead.find((g) => g.category === 'Leadership').verbs).toEqual(powerVerbs.Leadership);
    const opt = filterVerbs('optim');
    expect(opt).toEqual([{ category: 'Improvement', verbs: ['Optimised'] }]);
    expect(filterVerbs('zzz')).toEqual([]);
  });
});
