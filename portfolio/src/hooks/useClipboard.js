import { useCallback, useEffect, useRef, useState } from 'react';
import { playCopyChime } from '../engines/audioEngine';

export function useClipboard(text, { duration = 1850, onCopied } = {}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const copy = useCallback(() => {
    playCopyChime();
    const finish = () => {
      setCopied(true);
      onCopied?.();
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), duration);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(finish, finish);
    } else {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {}
      finish();
    }
  }, [text, duration, onCopied]);

  return { copied, copy };
}
