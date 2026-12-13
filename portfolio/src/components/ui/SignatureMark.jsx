import React, { useEffect, useRef } from 'react';

/*
 * Hand-drawn "Anuj Dighe" signature wordmark.
 * Shared by the navbar brand and the footer lockup. Strokes draw themselves
 * on with a progressive dash-offset animation (WRITE_MS) and can replay on
 * hover, mirroring the footer's original interaction.
 *
 * playOn:
 *   - 'inView' → plays once when the mark scrolls into view (footer)
 *   - 'mount'  → plays shortly after mount (navbar, always on screen)
 * apiRef: receives { play } so parent click handlers can replay the animation.
 */

export const SIGNATURE_PATHS = [
  {
    w: 15,
    d: 'M 76 340 C 146 234, 222 126, 294 34 C 298 29, 302 31, 300 38 C 272 140, 240 250, 216 364 C 214 372, 210 370, 208 358 C 194 282, 122 246, 34 238 C 26 237, 27 232, 36 229 C 140 202, 250 182, 364 168',
  },
  {
    w: 14,
    d: 'M 294 200 C 284 226, 274 252, 266 274 C 282 240, 304 204, 322 204 C 334 204, 324 236, 314 264 C 310 274, 322 272, 336 254 C 350 236, 360 218, 368 202 C 362 224, 354 246, 352 260 C 350 270, 362 268, 376 250 C 388 234, 398 214, 404 198 C 398 220, 390 242, 388 256 C 386 266, 400 262, 418 238 C 432 220, 442 204, 450 190 C 420 264, 386 344, 356 410 C 352 418, 348 414, 350 402 C 352 380, 356 356, 360 332',
  },
  { w: 13.5, d: 'M 464 136 C 462 145, 460 153, 458 162' },
  { w: 15.5, d: 'M 564 104 C 546 156, 526 212, 506 266' },
  {
    w: 14.5,
    d: 'M 516 94 C 506 78, 496 64, 488 54 C 584 82, 654 114, 654 162 C 654 214, 566 270, 456 314 C 448 317, 448 308, 460 296 C 484 272, 514 246, 548 220',
  },
  {
    w: 14,
    d: 'M 668 178 C 660 200, 652 222, 650 236 C 648 244, 660 240, 676 222 C 692 204, 704 182, 718 174 C 734 166, 742 178, 732 196 C 720 218, 698 230, 688 224 C 678 218, 692 186, 716 174 C 726 170, 734 172, 738 176 C 708 238, 676 306, 650 358 C 644 370, 656 372, 670 350 C 718 272, 768 164, 814 70 C 794 122, 774 174, 756 224 C 772 196, 792 168, 806 168 C 816 168, 808 194, 800 216 C 796 226, 810 226, 830 208 C 848 192, 864 170, 868 158 C 872 148, 856 154, 842 176 C 826 200, 828 222, 856 220 C 892 218, 932 202, 972 186',
  },
  { w: 13.5, d: 'M 690 132 C 687 140, 684 148, 681 156' },
  { w: 11, d: 'M 264 334 C 418 292, 604 264, 794 258' },
];

export default function SignatureMark({
  playOn = 'inView',
  replayOnHover = false,
  apiRef,
  className = '',
}) {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const paths = Array.from(svg.querySelectorAll('.sig-strokes path'));
    const segments = [];
    let totalLength = 0;

    paths.forEach((path) => {
      const weight = Number(path.getAttribute('data-w') || 14);
      const length = path.getTotalLength();
      path.style.strokeWidth = `${weight}px`;
      path.style.strokeDasharray = `${(length + 2).toFixed(2)} ${(length + 8).toFixed(2)}`;
      path.style.strokeDashoffset = `${(length + 2).toFixed(2)}`;
      path.style.opacity = '0';
      segments.push({ el: path, len: length, start: totalLength, end: totalLength + length });
      totalLength += length;
    });

    let rafId = null;
    let startTs = 0;
    const WRITE_MS = 2300;

    const setProgress = (progress) => {
      const drawn = Math.max(0, Math.min(1, progress)) * totalLength;
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        if (drawn <= seg.start + 0.01) {
          seg.el.style.opacity = '0';
          seg.el.style.strokeDashoffset = (seg.len + 2).toFixed(2);
        } else if (drawn >= seg.end) {
          seg.el.style.opacity = '1';
          seg.el.style.strokeDashoffset = '0';
        } else {
          seg.el.style.opacity = '1';
          seg.el.style.strokeDashoffset = (seg.end - drawn).toFixed(2);
        }
      }
    };

    const play = () => {
      if (prefersReduced) {
        setProgress(1);
        return;
      }
      if (rafId) cancelAnimationFrame(rafId);
      startTs = performance.now();
      setProgress(0);
      const step = (now) => {
        const t = Math.min(1, (now - startTs) / WRITE_MS);
        const eased =
          0.14 * (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) + 0.86 * t;
        setProgress(eased);
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setProgress(1);
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const onHover = () => {
      if (!rafId) play();
    };

    if (apiRef) apiRef.current = { play };

    const timers = [];
    let io = null;

    if (playOn === 'inView') {
      // First paint: draw the signature once the mark settles into view.
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            play();
            io.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      io.observe(svg);
    } else {
      // Navbar: the mark is already on screen; give the page a beat to settle.
      timers.push(window.setTimeout(play, 400));
    }

    if (replayOnHover) svg.addEventListener('mouseenter', onHover);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      if (io) io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (replayOnHover) svg.removeEventListener('mouseenter', onHover);
      if (apiRef) apiRef.current = null;
    };
    // playOn / replayOnHover are static per mount site; apiRef is a stable ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <svg
      className={`sig-mark-svg${className ? ` ${className}` : ''}`}
      ref={svgRef}
      viewBox="0 0 1000 440"
      fill="none"
      role="img"
      aria-label="Anuj Dighe"
    >
      <g className="sig-strokes">
        {SIGNATURE_PATHS.map((seg, i) => (
          <path key={seg.d.slice(0, 24)} data-w={seg.w} d={seg.d} aria-hidden={i > 0 ? 'true' : undefined} />
        ))}
      </g>
    </svg>
  );
}
