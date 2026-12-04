import { useCallback, useEffect, useRef, useState } from 'react';

/** A short message that disappears by itself, e.g. "Copied". Returns [message, show]. */
export function useFlash(ms = 2500) {
  const [message, setMessage] = useState('');
  const timer = useRef(null);
  const show = useCallback(
    (text) => {
      clearTimeout(timer.current);
      setMessage(text);
      timer.current = setTimeout(() => setMessage(''), ms);
    },
    [ms],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  return [message, show];
}
