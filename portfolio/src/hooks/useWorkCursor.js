import { useCallback, useEffect, useRef } from 'react';

const OVERLAY_SELECTOR =
  '.cs-layer[data-open="true"], .exp-full-layer[data-open="true"], .sunny-card-backdrop.open, .sunny-modal-backdrop.open';

/**
 * Direct-DOM floating cursor hook (zero React re-renders per frame).
 * Automatically hides whenever any overlay (case study sheet, Frog Pond fullscreen,
 * or modal) opens, on card click, on window blur/iframe focus, or on touch devices.
 */
export function useWorkCursor(disabled = false) {
  const cursorRef = useRef(null);
  const stateRef = useRef({ over: false, pressed: false, cx: -200, cy: -200 });

  const render = useCallback(() => {
    const el = cursorRef.current;
    if (!el) return;
    const { over, pressed, cx, cy } = stateRef.current;
    const overlayOpen = Boolean(document.querySelector(OVERLAY_SELECTOR));
    const visible = over && !disabled && !overlayOpen;
    const scale = visible ? (pressed ? 0.92 : 1) : 0.84;

    el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
    el.classList.toggle('is-visible', visible);
  }, [disabled]);

  const hide = useCallback(() => {
    stateRef.current.over = false;
    stateRef.current.pressed = false;
    render();
  }, [render]);

  useEffect(() => {
    if (disabled) hide();
  }, [disabled, hide]);

  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      stateRef.current.cx = e.clientX;
      stateRef.current.cy = e.clientY;
      if (disabled || document.querySelector(OVERLAY_SELECTOR)) {
        hide();
        return;
      }
      const card = e.target?.closest?.('.project-card');
      stateRef.current.over = Boolean(card);
      if (!card) stateRef.current.pressed = false;
      render();
    };

    const onDown = (e) => {
      if (e.pointerType === 'touch' || !stateRef.current.over) return;
      stateRef.current.pressed = true;
      render();
    };

    const onUp = () => {
      if (!stateRef.current.pressed) return;
      stateRef.current.pressed = false;
      render();
    };

    const onScroll = () => {
      const { cx, cy } = stateRef.current;
      if (cx <= -100 || cy <= -100) return;
      if (disabled || document.querySelector(OVERLAY_SELECTOR)) {
        hide();
        return;
      }
      const el = document.elementFromPoint(cx, cy);
      stateRef.current.over = Boolean(el?.closest?.('.project-card'));
      if (!stateRef.current.over) stateRef.current.pressed = false;
      render();
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', onScroll);
    };
  }, [disabled, hide, render]);

  return { cursorRef, hideCursor: hide };
}
