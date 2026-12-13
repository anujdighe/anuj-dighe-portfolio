import { useEffect } from 'react';
import { playHoverTick, playTapClick } from '../engines/audioEngine';

// Elements that should speak when hovered/clicked. `.cs-media-full` and
// `.project-card` are clickable but are not native buttons.
const INTERACTIVE =
  'a, button, [role="button"], input, select, textarea, summary, .project-card, .filter-tab, .cs-media-full';

/**
 * Global UI sound router: one hover tick + one tap click voice across the whole
 * app. Elements that already own a richer sound (project tiles, resume, toggles,
 * copy, portrait) opt out with `data-ui-sound="custom"` so nothing double-fires.
 */
export function useUiSounds() {
  useEffect(() => {
    let hoverEl = null;

    const interactiveAt = (target) => {
      if (!target || typeof target.closest !== 'function') return null;
      return target.closest(INTERACTIVE);
    };

    const isDisabled = (el) =>
      el.matches(':disabled, [aria-disabled="true"]') || el.classList.contains('is-disabled');

    const ownsItsSound = (el) => Boolean(el.closest('[data-ui-sound="custom"]'));

    const onPointerOver = (e) => {
      if (e.pointerType === 'touch') return;
      const el = interactiveAt(e.target);
      if (!el || el === hoverEl) return;
      hoverEl = el;
      if (isDisabled(el)) return;
      playHoverTick();
    };

    const onPointerOut = (e) => {
      if (e.pointerType === 'touch') return;
      const el = interactiveAt(e.target);
      if (el && el === hoverEl && !(e.relatedTarget && el.contains(e.relatedTarget))) {
        hoverEl = null;
      }
    };

    const onPointerDown = () => {
      hoverEl = null;
    };

    const onClick = (e) => {
      // The loader runs its own skip cue; keep it quiet underneath.
      if (document.getElementById('figmaLoader')) return;
      const el = interactiveAt(e.target);
      if (!el || isDisabled(el) || ownsItsSound(el)) return;
      playTapClick();
    };

    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onClick);
    };
  }, []);
}
