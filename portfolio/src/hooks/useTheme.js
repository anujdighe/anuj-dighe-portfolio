import { useCallback, useEffect, useState } from 'react';
import { ensureAudioCtx, playNightfallSound, playSunriseSound } from '../engines/audioEngine';

export function useTheme(meadowRef) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('anuj_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('anuj_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    ensureAudioCtx();
    if (next === 'light') playSunriseSound();
    else playNightfallSound();
    meadowRef.current?.kuroSay(next === 'dark' ? 'stars are out' : 'sunny meadow');

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const originX = window.innerWidth;
    const originY = window.innerHeight;
    const endRadius = Math.hypot(originX, originY) + 24;
    const SWEEP_DURATION = 1850;

    if (document.startViewTransition && !prefersReduced) {
      const transition = document.startViewTransition(() => {
        document.documentElement.setAttribute('data-theme', next);
        setTheme(next);
        meadowRef.current?.prepareForGlobalSweep(next);
      });
      transition.ready
        .then(() => {
          meadowRef.current?.startSyncedGlobalOrbit(next, originX, originY, endRadius, SWEEP_DURATION);
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${originX.toFixed(1)}px ${originY.toFixed(1)}px)`,
                `circle(${endRadius.toFixed(1)}px at ${originX.toFixed(1)}px ${originY.toFixed(1)}px)`,
              ],
            },
            {
              duration: SWEEP_DURATION,
              easing: 'cubic-bezier(0.42, 0, 0.22, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});
    } else {
      meadowRef.current?.triggerThemeSweep(next);
      setTheme(next);
    }
  }, [theme, meadowRef]);

  return { theme, toggleTheme };
}
