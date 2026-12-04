// Voice typing with the browser's built-in Web Speech API, set to Indian English.
//
// PRIVACY: the page itself sends nothing, but the BROWSER's speech service may.
// Chrome and Edge send the recorded audio to Google / Microsoft servers to turn it
// into text. So we ask once before the first use and remember the answer.

const CONSENT_KEY = 'sipcv.v1.voiceConsent';

export const VOICE_NOTICE =
  'Voice typing uses your browser’s own speech service.\n\n' +
  'In Chrome and Edge, your recorded voice is sent to Google or Microsoft to turn it into text. ' +
  'Everything you type stays in this browser.\n\n' +
  'Use voice typing?';

/** The browser's speech recogniser class, or null if this browser has none. */
export function getSpeechRecognition() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function hasVoiceConsent() {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === 'yes';
  } catch {
    return false;
  }
}

export function saveVoiceConsent() {
  try {
    window.localStorage.setItem(CONSENT_KEY, 'yes');
  } catch {
    // ignore: we will simply ask again next time
  }
}

/** Plain-English message for a speech error code. */
export function speechErrorMessage(code) {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access is blocked. Allow it in the browser’s address bar, then try again.';
    case 'no-speech':
      return 'Didn’t catch anything. Tap the mic and speak again.';
    case 'audio-capture':
      return 'No microphone found.';
    case 'network':
      return 'Voice typing needs an internet connection.';
    case 'aborted':
      return '';
    default:
      return `Voice typing stopped (${code}).`;
  }
}

/** Adds spoken text to what is already in the box, with one space between. */
export function appendSpoken(existing, spoken) {
  const a = String(existing || '').trimEnd();
  const b = String(spoken || '').trim();
  if (!b) return existing;
  return a ? `${a} ${b}` : b;
}
