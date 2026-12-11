import { useEffect } from 'react';

export function useGridStarProximity() {
  useEffect(() => {
    let rafPending = false;
    let px = -999;
    let py = -999;

    const updateStars = () => {
      rafPending = false;
      const R = 150;
      document.querySelectorAll('.grid-cell').forEach((c) => {
        const rect = c.getBoundingClientRect();
        if (rect.bottom < -R || rect.top > window.innerHeight + R) return;
        const dL = Math.hypot(px - rect.left, py - rect.bottom);
        const dR = Math.hypot(px - rect.right, py - rect.bottom);
        if (dL < R) {
          const p = 1 - dL / R;
          c.style.setProperty('--star-l-rot', `${(p * 45).toFixed(1)}deg`);
          c.style.setProperty('--star-l-scale', `${(1 + p * 0.42).toFixed(2)}`);
          c.classList.add('star-l-hot');
        } else if (c.classList.contains('star-l-hot')) {
          c.style.setProperty('--star-l-rot', '0deg');
          c.style.setProperty('--star-l-scale', '1');
          c.classList.remove('star-l-hot');
        }
        if (dR < R) {
          const p = 1 - dR / R;
          c.style.setProperty('--star-r-rot', `${(-p * 45).toFixed(1)}deg`);
          c.style.setProperty('--star-r-scale', `${(1 + p * 0.42).toFixed(2)}`);
          c.classList.add('star-r-hot');
        } else if (c.classList.contains('star-r-hot')) {
          c.style.setProperty('--star-r-rot', '0deg');
          c.style.setProperty('--star-r-scale', '1');
          c.classList.remove('star-r-hot');
        }
      });
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateStars);
      }
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}
