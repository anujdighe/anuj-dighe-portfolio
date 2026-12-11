import { useCallback, useState } from 'react';
import { ensureAudioCtx, playMeow, setSoundEnabled as setEngineSound } from '../engines/audioEngine';

export function useSound(meadowRef) {
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = useCallback(() => {
    ensureAudioCtx();
    setSoundEnabled((prev) => {
      const next = !prev;
      setEngineSound(next);
      if (next) {
        playMeow(1.0);
        meadowRef.current?.kuroSay('meow', false);
      } else {
        meadowRef.current?.kuroSay('quiet mode', false);
      }
      return next;
    });
  }, [meadowRef]);

  return { soundEnabled, toggleSound };
}
