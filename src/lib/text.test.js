import { describe, expect, it } from 'vitest';
import { checkRange, cleanPoint, countChars, countWords, firstWord, splitPoints, tidySpaces } from './text.js';

describe('text helpers', () => {
  it('cleanPoint strips bullets, line breaks and double spaces', () => {
    expect(cleanPoint('•   Led a\nteam  of 5 ')).toBe('Led a team of 5');
    expect(cleanPoint('- Built X')).toBe('Built X');
    expect(cleanPoint(null)).toBe('');
  });

  it('splitPoints gives one clean point per line', () => {
    expect(splitPoints('• One\n\n  - Two  \r\nThree')).toEqual(['One', 'Two', 'Three']);
  });

  it('counts characters (with spaces) and words', () => {
    expect(countChars('Led 5')).toBe(5);
    expect(countChars('₹5 Cr')).toBe(5);
    expect(countWords('  Led a  team ')).toBe(3);
    expect(countWords('')).toBe(0);
  });

  it('tidySpaces removes spaces left before punctuation', () => {
    expect(tidySpaces('Cut cost by 20 % ,  fast')).toBe('Cut cost by 20%, fast');
  });

  it('firstWord finds the opening verb', () => {
    expect(firstWord('Co-founded a club')).toEqual({ word: 'Co-founded', start: 0, end: 10 });
    expect(firstWord('20% growth')).toBeNull();
  });

  it('checkRange treats empty limits as unset', () => {
    expect(checkRange(95, 90, 100)).toBe('within');
    expect(checkRange(85, 90, 100)).toBe('below');
    expect(checkRange(105, 90, 100)).toBe('above');
    expect(checkRange(12, '', '')).toBe('unset');
    expect(checkRange(12, 14, '')).toBe('below');
  });
});
