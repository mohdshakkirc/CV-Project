// A microphone button for voice typing. Renders nothing if the browser has no speech support.

import { useEffect, useRef, useState } from 'react';
import { getSpeechRecognition, hasVoiceConsent, saveVoiceConsent, speechErrorMessage, VOICE_NOTICE } from '../lib/speech.js';

export default function MicButton({ onText, label = 'Speak' }) {
  const Recognition = getSpeechRecognition();
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recogniser = useRef(null);
  const latestOnText = useRef(onText);
  latestOnText.current = onText; // so text typed while listening is not lost

  useEffect(() => () => recogniser.current?.abort(), []);

  if (!Recognition) return null;

  function start() {
    if (!hasVoiceConsent()) {
      if (!window.confirm(VOICE_NOTICE)) return;
      saveVoiceConsent();
    }
    const rec = new Recognition();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const text = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join(' ')
        .trim();
      if (text) latestOnText.current(text);
    };
    rec.onerror = (event) => setError(speechErrorMessage(event.error));
    rec.onend = () => setListening(false);
    recogniser.current = rec;
    setError('');
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={listening ? () => recogniser.current?.stop() : start}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-base ${
          listening ? 'animate-pulse border-rose-400 bg-rose-50 text-rose-700' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
        }`}
        aria-label={listening ? 'Stop listening' : label}
        title={listening ? 'Listening… tap to stop' : `${label} (Indian English)`}
        aria-pressed={listening}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
        </svg>
      </button>
      {error && <span className="mt-1 max-w-56 text-right text-xs text-rose-700">{error}</span>}
    </span>
  );
}
