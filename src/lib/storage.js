// Saves state in the browser's localStorage so nothing is lost on refresh.
// Nothing is ever sent to a server: localStorage lives only in this browser.

import { useEffect, useState } from 'react';

const PREFIX = 'sipcv.v1.';

export const KEYS = {
  settings: `${PREFIX}settings`,
  points: `${PREFIX}points`,
  fitterDraft: `${PREFIX}fitterDraft`,
  activeTab: `${PREFIX}activeTab`,
  checkerMode: `${PREFIX}checkerMode`,
  checkerText: `${PREFIX}checkerText`,
  builderForm: `${PREFIX}builderForm`,
  answers: `${PREFIX}answers`,
  builderMode: `${PREFIX}builderMode`,
  aiStory: `${PREFIX}aiStory`,
  aiAnswer: `${PREFIX}aiAnswer`,
};

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Reads or writes a stored value directly, for a tab that is not on screen right now. */
export function readStored(key, fallback) {
  return read(key, fallback);
}

export function writeStored(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore, as in useLocalStorage
  }
}

/** Like useState, but the value is kept in localStorage under `key`. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => read(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked (private mode): the app still works, it just won't remember.
    }
  }, [key, value]);

  return [value, setValue];
}
