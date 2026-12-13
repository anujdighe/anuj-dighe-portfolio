import React, { useEffect, useRef } from 'react';

// Bayer 8x8 ordered-dither matrix (values 0–63)
const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

// Per-card dither recipes from the single-column dither product-shot reference.
// Cards missing from this map keep a plain stage until their background is supplied.
const DITHER_CONFIG = {
  'hrms-ds': { bg: '#EAF1FF', fg: '#3B71D8', sx: 3.1, sy: 2.2, cx: 0.85, cy: 1.15 },
  payroll: { bg: '#E6F8F1', fg: '#158860', sx: 2.4, sy: 3.0, cx: 1.05, cy: 0.90 },
  squidly: { bg: '#F3EEFF', fg: '#6842B8', sx: 2.8, sy: 2.6, cx: 0.92, cy: 1.08 },
  townsync: { bg: '#FFF0E6', fg: '#D3543B', sx: 3.4, sy: 2.0, cx: 0.96, cy: 1.02 },
};

export function hasDither(id) {
  return Boolean(DITHER_CONFIG[id]);
}

export default function DitherCanvas({ id }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const cfg = DITHER_CONFIG[id];
    if (!canvas || !cfg) return undefined;

    let raf = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const pixelSize = 3;
      const w = Math.max(40, Math.ceil(rect.width / pixelSize));
      const h = Math.max(30, Math.ceil(rect.height / pixelSize));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = cfg.bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = cfg.fg;

      for (let y = 0; y < h; y++) {
        const ny = (y / h) * 2 - 1;
        for (let x = 0; x < w; x++) {
          const nx = (x / w) * 2 - 1;
          const dist = Math.sqrt(nx * nx * cfg.cx + ny * ny * cfg.cy);
          const wave =
            Math.sin(nx * cfg.sx + ny * cfg.sy) * 0.085 +
            Math.cos(nx * 1.9 - ny * 2.5) * 0.07;
          const density = Math.max(0.06, Math.min(0.92, (dist - 0.16) * 0.74 + wave));
          const threshold = (BAYER_8[y & 7][x & 7] + 0.5) / 64;
          if (density > threshold) ctx.fillRect(x, y, 1, 1);
        }
      }
    };

    const scheduleDraw = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        draw();
      });
    };

    draw();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleDraw) : null;
    ro?.observe(canvas.parentElement || canvas);
    window.addEventListener('resize', scheduleDraw);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleDraw);
    };
  }, [id]);

  return <canvas ref={canvasRef} className="dither-canvas" aria-hidden="true" />;
}
