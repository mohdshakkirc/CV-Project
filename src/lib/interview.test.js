import { describe, expect, it } from 'vitest';
import { findFigures, findTools, qaSheet, questionsFor } from './interview.js';
import interviewRules from '../data/interviewRules.js';

const kinds = (text) => findFigures(text).map((f) => [f.text, f.kind]);
const questionText = (text) => questionsFor(text).map((q) => q.question);

describe('findFigures', () => {
  it('finds each kind of figure', () => {
    expect(kinds('Cut drop-offs by 18% in 3 months for 40 stores')).toEqual([
      ['18%', 'percent'],
      ['3 months', 'time'],
      ['40 stores', 'count'],
    ]);
    expect(kinds('Saved INR 2.4 lakh and grew sales 3x')).toEqual([
      ['INR 2.4 lakh', 'money'],
      ['3x', 'multiplier'],
    ]);
    expect(kinds('Led a 6-member team; ranked 2nd of 120 teams')).toEqual([
      ['6-member team', 'count'],
      ['2nd', 'rank'],
      ['120 teams', 'count'],
    ]);
    expect(kinds('Placed in top 5 of 300; 99.5 percentile in CAT')).toEqual([
      ['5', 'rank'],
      ['300', 'count'],
      ['99.5', 'rank'],
    ]);
  });

  it('reads K and lakh as counts when a noun follows', () => {
    expect(kinds('Grew Instagram to 12K followers')).toEqual([['12K followers', 'count']]);
    expect(kinds('Raised ₹5 Cr in funding')).toEqual([['₹5 Cr', 'money']]);
  });

  it('skips bare years and digits inside words', () => {
    expect(findFigures('Won the B2B case challenge in 2023 for FY24 Q2')).toEqual([]);
    expect(kinds('Onboarded 2000 users')).toEqual([['2000 users', 'count']]);
    expect(kinds('Built a tracker for 5 regional heads, saving time')).toEqual([['5 regional heads', 'count']]);
  });
});

describe('findTools', () => {
  it('matches tool names as written, whole words only', () => {
    expect(findTools('Built a dashboard in Power BI using SQL and Excel')).toEqual(['Excel', 'Power BI', 'SQL']);
    expect(findTools('Helped the team excel at sales')).toEqual([]);
    expect(findTools('Wrote JavaScript and MySQL scripts')).toEqual(['MySQL', 'JavaScript']);
  });
});

describe('questionsFor', () => {
  it('asks how a number was measured and what the starting figure was', () => {
    const qs = questionText('Cut drop-offs by 18% in 3 months');
    expect(qs).toContain('How did you measure the 18%? What data did it come from?');
    expect(qs).toContain('What was the starting figure, and over what period did it change?');
    expect(qs).toContain('How did you track the 3 months, and what affected it most?');
  });

  it('asks about team size and disagreement for Led / Managed', () => {
    for (const verb of ['Led', 'Managed', 'Lead']) {
      const qs = questionText(`${verb} a team of 5 volunteers`);
      expect(qs).toContain('How big was the team, and what did each person do?');
      expect(qs).toContain('Tell me about a disagreement in the team. How did you handle it?');
    }
    expect(questionText('Analysed 3 years of sales data')).not.toContain('How big was the team, and what did each person do?');
  });

  it('asks why a tool was chosen', () => {
    expect(questionText('Built a tracker in Power BI for 5 heads')).toContain(
      'Why did you choose Power BI? What else did you consider?',
    );
  });

  it('always adds the general follow-ups', () => {
    const qs = questionText('Organised a seminar');
    expect(qs).toContain('What exactly was your role, and what did others do?');
    expect(qs).toContain('What would you do differently if you did it again?');
    expect(qs).toContain('Can you put a number on the result? How would you show it made a difference?');
  });

  it('adds topic questions from keywords', () => {
    const qs = questionText('Negotiated with 12 vendors to cut packaging cost by 15%');
    expect(qs).toContain('What was the other side’s position, and how did you move them?');
    expect(qs).toContain('Were the savings one-time or recurring? Who signed off on them?');
  });

  it('gives stable, unique keys', () => {
    const a = questionsFor('Led 5 people to cut cost by 18% using Excel');
    const b = questionsFor('Led 5 people to cut cost by 18% using Excel');
    expect(a.map((q) => q.key)).toEqual(b.map((q) => q.key));
    expect(new Set(a.map((q) => q.key)).size).toBe(a.length);
  });

  it('keeps a figure question attached when the figure is edited', () => {
    const before = questionsFor('Cut drop-offs by 18%')[0];
    const after = questionsFor('Cut drop-offs by 20%')[0];
    expect(after.key).toBe(before.key);
    expect(after.question).toContain('20%');
  });

  it('never repeats the same question twice in a point', () => {
    const qs = questionText('Led sales, cut cost by 10% and 20%, using Excel and Excel');
    expect(new Set(qs).size).toBe(qs.length);
  });
});

describe('rule bank', () => {
  it('has unique ids and a valid condition for every rule', () => {
    const ids = interviewRules.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    const known = ['always', 'noFigure', 'figure', 'verbs', 'categories', 'words', 'tool'];
    for (const rule of interviewRules) {
      expect(Object.keys(rule.when).length, rule.id).toBe(1);
      expect(known, rule.id).toContain(Object.keys(rule.when)[0]);
      expect(rule.questions.length, rule.id).toBeGreaterThan(0);
    }
  });
});

describe('qaSheet', () => {
  it('lists points, proof reminders, questions and answers', () => {
    const points = [{ id: 'p1', text: 'Cut drop-offs by 18%' }];
    const key = questionsFor(points[0].text)[0].key;
    const sheet = qaSheet(points, { p1: { [key]: { answer: 'From Mixpanel funnels' } } });
    expect(sheet).toContain('1. Cut drop-offs by 18%');
    expect(sheet).toContain('Keep proof for: 18%');
    expect(sheet).toContain('A: From Mixpanel funnels');
    expect(sheet).toContain('A: (not answered yet)');
  });
});
