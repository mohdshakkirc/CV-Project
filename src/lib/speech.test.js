import { describe, expect, it } from 'vitest';
import { appendSpoken, getSpeechRecognition, speechErrorMessage } from './speech.js';

describe('voice typing helpers', () => {
  it('adds spoken words after existing text with one space', () => {
    expect(appendSpoken('Figma', ' and Miro ')).toBe('Figma and Miro');
    expect(appendSpoken('', 'Figma')).toBe('Figma');
    expect(appendSpoken('Figma ', '')).toBe('Figma ');
  });

  it('explains common errors in plain English', () => {
    expect(speechErrorMessage('not-allowed')).toMatch(/Microphone access is blocked/);
    expect(speechErrorMessage('aborted')).toBe('');
  });

  it('reports no speech support outside a browser', () => {
    expect(getSpeechRecognition()).toBeNull();
  });
});
