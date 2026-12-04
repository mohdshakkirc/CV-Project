import { describe, expect, it } from 'vitest';
import { buildPrompt, checkOption, inventedNumbers, numbersIn, parseAiAnswer, usedOpeningVerbs } from './prompt.js';
import { DEFAULT_SETTINGS } from './settings.js';

describe('buildPrompt', () => {
  const story = 'At my internship I redesigned onboarding with 6 people.\n\n\n\nDrop-offs fell 18%.';

  it('includes the story and every rule', () => {
    const prompt = buildPrompt({ story, settings: DEFAULT_SETTINGS });
    expect(prompt).toContain('between 90 and 100 characters');
    expect(prompt).toContain('past tense');
    expect(prompt).toContain('One line only');
    expect(prompt).toContain('Never invent');
    expect(prompt).toContain('ask me questions');
    expect(prompt).toContain('Give 3 options for each point');
    expect(prompt).toContain('Drop-offs fell 18%.');
    expect(prompt).not.toMatch(/\n{3,}/); // extra blank lines in the story are squeezed
  });

  it('adds the word range only when it is set', () => {
    expect(buildPrompt({ story, settings: DEFAULT_SETTINGS })).not.toContain('words.');
    expect(buildPrompt({ story, settings: { ...DEFAULT_SETTINGS, wordMin: 14, wordMax: 18 } })).toContain(
      'Between 14 and 18 words.',
    );
  });

  it('lists verbs already used on the CV', () => {
    const prompt = buildPrompt({ story, settings: DEFAULT_SETTINGS, usedVerbs: ['Led', 'Built'] });
    expect(prompt).toContain('avoid them: Led, Built.');
  });
});

describe('usedOpeningVerbs', () => {
  it('collects opening verbs once each', () => {
    const points = [{ text: 'Led a team' }, { text: 'led a club' }, { text: 'Member of X' }, { text: 'Built a CRM' }];
    expect(usedOpeningVerbs(points)).toEqual(['Led', 'Built']);
  });
});

describe('parseAiAnswer', () => {
  it('reads the requested format', () => {
    const answer = [
      'Here are three options for each point:',
      '',
      'Point 1: Onboarding redesign',
      '- Led a 6-member team to redesign onboarding, cutting drop-offs by 18%',
      '- Redesigned onboarding with a 6-member team, reducing drop-offs by 18%',
      '',
      'Let me know if you want changes!',
    ].join('\n');
    expect(parseAiAnswer(answer)).toEqual([
      { text: 'Led a 6-member team to redesign onboarding, cutting drop-offs by 18%', heading: 'Point 1: Onboarding redesign' },
      { text: 'Redesigned onboarding with a 6-member team, reducing drop-offs by 18%', heading: 'Point 1: Onboarding redesign' },
    ]);
  });

  it('copes with numbering, bold, quotes, labels and character counts', () => {
    const answer = [
      '### Point 2 – Vendor talks',
      '1. **Option 1:** “Negotiated with 12 vendors, saving INR 2.4 lakh on fest costs” (68 characters)',
      '2) Option B - Secured INR 2.4 lakh savings by negotiating with 12 vendors – 66 chars',
      '* *Cut fest costs by INR 2.4 lakh through talks with 12 vendors*',
    ].join('\n');
    expect(parseAiAnswer(answer).map((o) => o.text)).toEqual([
      'Negotiated with 12 vendors, saving INR 2.4 lakh on fest costs',
      'Secured INR 2.4 lakh savings by negotiating with 12 vendors',
      'Cut fest costs by INR 2.4 lakh through talks with 12 vendors',
    ]);
  });

  it('skips the AI’s questions, short labels and repeats', () => {
    const answer = [
      'Before I write these, a few questions:',
      '1. How many users went through the new flow?',
      '2. Over what period did drop-offs fall?',
      'Options',
      '- Led a team to redesign onboarding for the app',
      '- Led a team to redesign onboarding for the app',
    ].join('\n');
    expect(parseAiAnswer(answer).map((o) => o.text)).toEqual(['Led a team to redesign onboarding for the app']);
  });
});

describe('invented numbers', () => {
  const story = 'We were five people. Drop-offs fell from 40% to 22% over 3 months, saving 2,000 hours.';

  it('reads numbers in digits and words', () => {
    expect(numbersIn(story)).toEqual(expect.arrayContaining(['5', '40', '22', '3', '2000']));
  });

  it('flags numbers that are not in the story', () => {
    expect(inventedNumbers('Led a 5-member team, cutting drop-offs by 18 points in 3 months', story)).toEqual(['18']);
    expect(inventedNumbers('Cut drop-offs from 40% to 22%, saving 2000 hours', story)).toEqual([]);
    expect(inventedNumbers('Saved 2,000 hours for 25 analysts', story)).toEqual(['25']);
  });
});

describe('checkOption', () => {
  const story = 'I led 6 people and drop-offs fell 18%.';

  it('passes a clean option', () => {
    expect(checkOption('Led a 6-member team to redesign onboarding, cutting drop-offs by 18%', story)).toEqual([]);
  });

  it('flags invented numbers, weak openings and missing figures', () => {
    const messages = checkOption('Responsible for onboarding of 300 users', story).map((i) => i.message);
    expect(messages[0]).toMatch(/“300” is not in your story/);
    expect(messages.some((m) => /action verb/.test(m))).toBe(true);
    expect(checkOption('Managing onboarding redesign for the app', story).map((i) => i.message)).toEqual([
      'Use the past tense: “Managed”.',
      'No number in this option.',
    ]);
  });
});
