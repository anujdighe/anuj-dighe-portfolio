import React, { useEffect, useRef, useState } from 'react';
import { FastForward } from 'lucide-react';
import { ensureAudioCtx, isSoundEnabled, playFilterClick, playPortraitBurst } from '../../engines/audioEngine';
import { SIGNATURE_PATHS } from './SignatureMark';
import './figmaLoader.css';

const SVG_NS = 'http://www.w3.org/2000/svg';
const STAR_PATH = 'M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8Z';

const cl = (k) => Math.max(0, Math.min(1, k));
const easeOut = (k) => 1 - Math.pow(1 - cl(k), 4);
const easeOutQuint = (k) => 1 - Math.pow(1 - cl(k), 5);
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function rectOf(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r || (r.width === 0 && r.height === 0)) return null;
  return { x: r.left, y: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
}

function playSoftFigmaClick(freq = 640, gainPeak = 0.032) {
  if (!isSoundEnabled()) return;
  try {
    const ctx = ensureAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.64, now + 0.042);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Ignore autoplay restriction before first gesture
  }
}

/**
 * Evaluates a smooth timeline of `{ start, end, fromPt, toPt, render, finish }` items.
 * During gaps between segments, interpolates smoothly (easeOut) between `prev.toPt` and `next.fromPt`
 * so the cursor never freezes or teleports across the canvas.
 */
function createTrackPlayer(wfSvg, mapPt, defaultPt) {
  const segments = [];

  const pushLine = ({ x1, y1, x2, y2, start, dur, starsAt = [] }) => {
    const line = svgEl('line', {
      x1: x1.toFixed(1),
      y1: y1.toFixed(1),
      x2: x1.toFixed(1),
      y2: y1.toFixed(1),
      class: 'wf-rail',
      opacity: '0',
    });
    wfSvg.appendChild(line);

    const starNodes = starsAt.map(([sx, sy]) => {
      const g = svgEl('g', {
        transform: `translate(${(sx - 5.5).toFixed(1)}, ${(sy - 5.5).toFixed(1)}) scale(0.92)`,
        opacity: '0',
      });
      g.appendChild(svgEl('path', { d: STAR_PATH, class: 'wf-star' }));
      wfSvg.appendChild(g);
      return g;
    });

    segments.push({
      start,
      end: start + dur,
      fromPt: [x1, y1],
      toPt: [x2, y2],
      render: (k) => {
        const ek = easeOut(k);
        line.setAttribute('opacity', cl(k * 4).toFixed(2));
        const cx = lerp(x1, x2, ek);
        const cy = lerp(y1, y2, ek);
        line.setAttribute('x2', cx.toFixed(1));
        line.setAttribute('y2', cy.toFixed(1));
        starNodes.forEach((s, idx) => {
          s.setAttribute('opacity', ek >= (idx === 0 ? 0.14 : 0.86) ? '1' : '0');
        });
        return [cx, cy];
      },
      finish: () => {
        line.setAttribute('opacity', '1');
        line.setAttribute('x2', x2.toFixed(1));
        line.setAttribute('y2', y2.toFixed(1));
        starNodes.forEach((s) => s.setAttribute('opacity', '1'));
      },
    });
  };

  const pushBox = ({ rect, rx = 6, cls = 'wf-box', start, dur, anchor = 'corner' }) => {
    if (!rect || rect.w <= 0 || rect.h <= 0) return;
    const el = svgEl('rect', {
      x: rect.x.toFixed(1),
      y: rect.y.toFixed(1),
      width: '1',
      height: '1',
      rx,
      class: cls,
      opacity: '0',
    });
    wfSvg.appendChild(el);

    const fromPt = anchor === 'center' ? [rect.x + rect.w * 0.25, rect.y + rect.h * 0.5] : [rect.x, rect.y];
    const toPt =
      anchor === 'center' ? [rect.x + rect.w * 0.78, rect.y + rect.h * 0.5] : [rect.x + rect.w, rect.y + rect.h];

    segments.push({
      start,
      end: start + dur,
      fromPt,
      toPt,
      render: (k) => {
        const ek = easeOut(k);
        el.setAttribute('opacity', cl(k * 4).toFixed(2));
        const cw = Math.max(1, rect.w * ek);
        const ch = Math.max(1, rect.h * ek);
        el.setAttribute('width', cw.toFixed(1));
        el.setAttribute('height', ch.toFixed(1));
        return anchor === 'center'
          ? [rect.x + rect.w * lerp(0.25, 0.78, ek), rect.y + rect.h * 0.5]
          : [rect.x + cw, rect.y + ch];
      },
      finish: () => {
        el.setAttribute('opacity', '1');
        el.setAttribute('width', rect.w.toFixed(1));
        el.setAttribute('height', rect.h.toFixed(1));
      },
    });
  };

  const evaluate = (sec) => {
    if (segments.length === 0) return mapPt(defaultPt[0], defaultPt[1]);

    // Finish completed segments and locate active or next gap
    let activeIdx = -1;
    let lastCompleted = -1;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      if (sec >= s.end) {
        s.finish();
        lastCompleted = i;
      } else if (sec >= s.start) {
        activeIdx = i;
      }
    }

    if (activeIdx !== -1) {
      const s = segments[activeIdx];
      const pt = s.render((sec - s.start) / Math.max(0.001, s.end - s.start));
      return mapPt(pt[0], pt[1]);
    }

    // Smoothly glide between previous segment's end and next segment's start during gaps
    const prevPt = lastCompleted >= 0 ? segments[lastCompleted].toPt : defaultPt;
    const prevEnd = lastCompleted >= 0 ? segments[lastCompleted].end : segments[0].start - 0.55;
    const nextSeg = segments[lastCompleted + 1];
    if (nextSeg) {
      const gapDur = Math.max(0.08, nextSeg.start - prevEnd);
      const gk = easeOut(cl((sec - prevEnd) / gapDur));
      return mapPt(lerp(prevPt[0], nextSeg.fromPt[0], gk), lerp(prevPt[1], nextSeg.fromPt[1], gk));
    }

    return mapPt(prevPt[0], prevPt[1]);
  };

  const finishAll = () => segments.forEach((s) => s.finish());
  const firstFromPt = () => (segments[0] ? mapPt(segments[0].fromPt[0], segments[0].fromPt[1]) : mapPt(defaultPt[0], defaultPt[1]));
  const lastToPt = () => {
    const last = segments[segments.length - 1];
    return last ? mapPt(last.toPt[0], last.toPt[1]) : mapPt(defaultPt[0], defaultPt[1]);
  };

  return { pushLine, pushBox, evaluate, finishAll, firstFromPt, lastToPt };
}

/**
 * Builds parallel dual-cursor monochrome layout tracks focused on Navbar + Hero + top Work fold:
 * - AI Track: builds grid rails, horizontal dividers + stars, Navbar structure, Hero container, and 01 Work layout frames.
 * - Anuj Track (simultaneous!): adds typography blocks, Hero CTAs, and filter buttons directly inside the layout AI is framing.
 */
function buildCollaborativeTracks(wfSvg, W, H, mapPt) {
  wfSvg.innerHTML = '';
  wfSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const navBand = rectOf(document.querySelector('header.nav-band'));
  const navInner = rectOf(document.querySelector('header.nav-band .nav-inner'));
  const brand = rectOf(document.querySelector('header.nav-band .brand'));
  const navLinkItems = Array.from(document.querySelectorAll('header.nav-band nav.nav-links a'))
    .map(rectOf)
    .filter(Boolean);
  const navResume = rectOf(document.getElementById('openResumeNav'));
  const navSound = rectOf(document.getElementById('soundToggle'));
  const navTheme = rectOf(document.getElementById('themeToggle'));

  const heroFrame = rectOf(document.getElementById('heroPlayground'));
  const heroBand = rectOf(document.getElementById('heroPlayground')?.closest('.grid-band'));
  const heroMetaLoc = rectOf(document.querySelector('#heroPlayground .meta-loc'));
  const heroClock = rectOf(document.getElementById('istClock'));
  const heroRole = rectOf(document.querySelector('#heroPlayground .hero-role'));
  const heroTitle = rectOf(document.querySelector('#heroPlayground .hero-title'));
  const heroSub = rectOf(document.querySelector('#heroPlayground .hero-sub'));
  const heroBtns = Array.from(document.querySelectorAll('#heroPlayground .hero-actions > *'))
    .map(rectOf)
    .filter(Boolean);

  const workBand = rectOf(document.getElementById('work'));
  const workHeading = rectOf(document.querySelector('#work .section-title-group'));
  const filterBox = rectOf(document.getElementById('filterTabs'));
  const filterTabEls = Array.from(document.querySelectorAll('#filterTabs .filter-tab'))
    .map(rectOf)
    .filter(Boolean);

  const firstCard = rectOf(document.querySelector('#workGrid .project-card'));
  const col = navInner || heroFrame || {
    x: Math.max(16, (W - 960) / 2),
    right: Math.min(W - 16, (W + 960) / 2),
    w: Math.min(960, W - 32),
  };
  const hRect = heroFrame || {
    x: col.x,
    y: 58,
    w: col.w,
    h: Math.min(600, H * 0.65),
    right: col.right,
    bottom: 58 + Math.min(600, H * 0.65),
  };

  // --- AI TRACK (Structure, Grids & Containers, ~2.25s .. 7.15s) ---
  const ai = createTrackPlayer(wfSvg, mapPt, [col.right + 40, navBand ? navBand.y + 20 : 40]);

  // Structural rails & section bands (unhurried calm easeOut strokes)
  ai.pushLine({ x1: col.x, y1: 0, x2: col.x, y2: H, start: 2.35, dur: 0.62 });
  ai.pushLine({ x1: col.right, y1: 0, x2: col.right, y2: H, start: 3.05, dur: 0.62 });

  const navBottom = navBand?.bottom;
  const heroBottom = heroBand?.bottom;
  const workBottom = workBand?.bottom;
  if (typeof navBottom === 'number') {
    ai.pushLine({
      x1: 0,
      y1: navBottom,
      x2: W,
      y2: navBottom,
      start: 3.78,
      dur: 0.52,
      starsAt: [
        [col.x, navBottom],
        [col.right, navBottom],
      ],
    });
  }
  if (typeof heroBottom === 'number' && heroBottom < H + 40) {
    ai.pushLine({
      x1: W,
      y1: heroBottom,
      x2: 0,
      y2: heroBottom,
      start: 4.38,
      dur: 0.52,
      starsAt: [
        [col.right, heroBottom],
        [col.x, heroBottom],
      ],
    });
  }

  // Hero outer architectural layout container + navbar right controls
  ai.pushBox({ rect: hRect, rx: 10, cls: 'wf-box', start: 5.02, dur: 0.72 });
  if (navResume) ai.pushBox({ rect: navResume, rx: 8, cls: 'wf-box-strong', start: 5.84, dur: 0.34 });
  if (navSound) ai.pushBox({ rect: navSound, rx: 7, cls: 'wf-box', start: 6.24, dur: 0.28 });
  if (navTheme) ai.pushBox({ rect: navTheme, rx: 7, cls: 'wf-box', start: 6.56, dur: 0.28 });

  // Lower 01 Work band + Card 01 top hint (kept light & focused on above-the-fold)
  if (typeof workBottom === 'number' && workBottom < H + 60) {
    ai.pushLine({
      x1: 0,
      y1: workBottom,
      x2: W,
      y2: workBottom,
      start: 6.92,
      dur: 0.44,
      starsAt: [
        [col.x, workBottom],
        [col.right, workBottom],
      ],
    });
  }
  if (firstCard && firstCard.y < H + 40) {
    ai.pushBox({ rect: firstCard, rx: 12, cls: 'wf-box', start: 7.42, dur: 0.44 });
  }

  // --- ANUJ CONTENT TRACK (Simultaneously populates Content & Buttons ~3.45s .. 8.35s) ---
  const anuj = createTrackPlayer(wfSvg, mapPt, [brand ? brand.x + brand.w * 0.85 : col.x + 70, navBand ? navBand.y + 30 : 30]);

  // Nav center links + Hero meta
  navLinkItems.forEach((lnk, idx) => {
    anuj.pushBox({ rect: lnk, rx: 5, cls: idx === 0 ? 'wf-box-strong' : 'wf-box', start: 3.48 + idx * 0.34, dur: 0.28, anchor: 'center' });
  });
  if (heroMetaLoc) {
    anuj.pushBox({ rect: { x: heroMetaLoc.x, y: heroMetaLoc.y + 2, w: heroMetaLoc.w, h: Math.max(8, heroMetaLoc.h - 4) }, rx: 4, cls: 'wf-block-muted', start: 4.2, dur: 0.28 });
  }
  if (heroClock) {
    anuj.pushBox({ rect: { x: heroClock.x, y: heroClock.y + 2, w: heroClock.w, h: Math.max(8, heroClock.h - 4) }, rx: 4, cls: 'wf-block-muted', start: 4.52, dur: 0.28 });
  }

  // Hero Role, Headline & Subtitle content blocks
  if (heroRole) {
    anuj.pushBox({ rect: { x: heroRole.x + heroRole.w * 0.2, y: heroRole.y + 3, w: heroRole.w * 0.6, h: Math.max(8, heroRole.h - 6) }, rx: 4, cls: 'wf-block-muted', start: 4.86, dur: 0.34, anchor: 'center' });
  }
  if (heroTitle) {
    const lineH = Math.min(26, heroTitle.h * 0.38);
    anuj.pushBox({ rect: { x: heroTitle.x + heroTitle.w * 0.04, y: heroTitle.y + 4, w: heroTitle.w * 0.92, h: lineH }, rx: 6, cls: 'wf-block', start: 5.26, dur: 0.42 });
    anuj.pushBox({ rect: { x: heroTitle.x + heroTitle.w * 0.14, y: heroTitle.y + heroTitle.h - lineH - 4, w: heroTitle.w * 0.72, h: lineH }, rx: 6, cls: 'wf-block', start: 5.72, dur: 0.38 });
  }
  if (heroSub) {
    anuj.pushBox({ rect: { x: heroSub.x + heroSub.w * 0.08, y: heroSub.y + 4, w: heroSub.w * 0.84, h: 10 }, rx: 4, cls: 'wf-block-muted', start: 6.16, dur: 0.34 });
  }

  // Hero Action Buttons added one by one
  heroBtns.forEach((b, i) => {
    anuj.pushBox({ rect: b, rx: 9, cls: i === 0 ? 'wf-box-strong' : 'wf-box', start: 6.54 + i * 0.32, dur: 0.26, anchor: 'center' });
  });

  // 01 Work Title + Filter Tabs added cleanly before Anuj glides to Publish
  if (workHeading && workHeading.y < H) {
    anuj.pushBox({ rect: { x: workHeading.x, y: workHeading.y + 4, w: workHeading.w, h: Math.max(14, workHeading.h - 8) }, rx: 4, cls: 'wf-block', start: 7.46, dur: 0.28 });
  }
  if (filterBox && filterBox.y < H) {
    anuj.pushBox({ rect: filterBox, rx: 12, cls: 'wf-box', start: 7.76, dur: 0.26 });
    filterTabEls.forEach((tabRect, i) => {
      anuj.pushBox({
        rect: { x: tabRect.x + 2, y: tabRect.y + 2, w: Math.max(10, tabRect.w - 4), h: Math.max(10, tabRect.h - 4) },
        rx: 8,
        cls: i === 0 ? 'wf-box-strong' : 'wf-block-muted',
        start: 8.02 + i * 0.12,
        dur: 0.14,
        anchor: 'center',
      });
    });
  }

  return {
    brand,
    ai,
    anuj,
    anujContentStart: 3.45,
    anujContentEnd: filterBox && filterBox.y < H ? 8.38 : 7.52,
  };
}

export default function FigmaLoader({ enabled = true, onRevealStart, onComplete }) {
  const [mounted, setMounted] = useState(enabled);
  const onRevealStartRef = useRef(onRevealStart);
  onRevealStartRef.current = onRevealStart;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [publishedUI, setPublishedUI] = useState(false);
  const loaderRef = useRef(null);
  const frameRef = useRef(null);
  const dimRef = useRef(null);
  const wfSvgRef = useRef(null);
  const textWrapRef = useRef(null);
  const textRef = useRef(null);
  const cursorRef = useRef(null);
  const aiCursorRef = useRef(null);
  const skipCursorRef = useRef(null);
  const publishBtnRef = useRef(null);
  const pxCanvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setMounted(false);
      onCompleteRef.current?.();
      return undefined;
    }

    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setMounted(false);
      onCompleteRef.current?.();
      return undefined;
    }

    const ld = loaderRef.current;
    const F = frameRef.current;
    const dim = dimRef.current;
    const wfSvg = wfSvgRef.current;
    const T = textWrapRef.current;
    const tb = textRef.current;
    const cur = cursorRef.current;
    const aiCur = aiCursorRef.current;
    const skipCur = skipCursorRef.current;
    const pubBtn = publishBtnRef.current;
    const pxCanvas = pxCanvasRef.current;
    const brandEl = document.querySelector('header.nav-band .brand');
    const navLinksEl = document.querySelector('header.nav-band nav.nav-links');
    const navActionsEl = document.querySelector('header.nav-band .nav-actions');

    if (!ld || !F || !dim || !wfSvg || !T || !tb || !cur || !aiCur || !pubBtn || !pxCanvas || !brandEl) {
      setMounted(false);
      onCompleteRef.current?.();
      return undefined;
    }

    let cancelled = false;
    let rafId = null;
    let startTimer = null;
    let skipEnableTimer = null;
    const finishTimers = [];
    let keySkipHandler = null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const clearSkip = () => {
      if (keySkipHandler) {
        window.removeEventListener('keydown', keySkipHandler);
        keySkipHandler = null;
      }
    };

    const cleanupDom = () => {
      document.body.style.overflow = prevOverflow;
      brandEl.style.visibility = '';
      if (navLinksEl) navLinksEl.style.opacity = '';
      if (navActionsEl) navActionsEl.style.opacity = '';
    };

    const finishImmediately = () => {
      if (cancelled) return;
      cancelled = true;
      playFilterClick();
      if (rafId) cancelAnimationFrame(rafId);
      if (startTimer) clearTimeout(startTimer);
      if (skipEnableTimer) clearTimeout(skipEnableTimer);
      finishTimers.forEach(clearTimeout);
      clearSkip();
      ld.getAnimations?.({ subtree: true }).forEach((a) => a.cancel());
      if (skipCur) skipCur.classList.remove('is-visible');
      ld.classList.add('out');
      cleanupDom();
      onCompleteRef.current?.();
      const t = window.setTimeout(() => setMounted(false), 520);
      finishTimers.push(t);
    };

    // Real user cursor-following Skip button mechanics
    const pointerState = { cx: -200, cy: -200, visible: false, pressed: false };
    const renderSkipCursor = () => {
      if (!skipCur || cancelled) return;
      const scale = pointerState.pressed ? 0.91 : 1;
      skipCur.style.transform = `translate3d(${pointerState.cx.toFixed(1)}px, ${pointerState.cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
      skipCur.classList.toggle('is-visible', pointerState.visible);
    };

    const onUserPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      pointerState.cx = e.clientX;
      pointerState.cy = e.clientY;
      pointerState.visible = true;
      renderSkipCursor();
    };
    const onUserPointerDown = (e) => {
      if (e.pointerType !== 'touch') {
        pointerState.cx = e.clientX;
        pointerState.cy = e.clientY;
        pointerState.pressed = true;
        pointerState.visible = true;
        renderSkipCursor();
      }
      if (canClickSkip) finishImmediately();
    };
    const onUserPointerLeave = () => {
      pointerState.visible = false;
      renderSkipCursor();
    };

    let canClickSkip = false;
    ld.addEventListener('pointermove', onUserPointerMove, { passive: true });
    ld.addEventListener('pointerdown', onUserPointerDown);
    ld.addEventListener('pointerleave', onUserPointerLeave);

    const run = () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const W = window.innerWidth;
      const H = window.innerHeight;

      const padTop = 58;
      const padBottom = 56;
      const padSide = W < 640 ? 14 : 36;
      const scale = Math.min((W - padSide * 2) / W, (H - padTop - padBottom) / H);
      const fw = W * scale;
      const fh = H * scale;
      const x0 = (W - fw) / 2;
      const y0 = padTop + (H - padTop - padBottom - fh) / 2;

      const mapPt = (sx, sy) => [x0 + sx * scale, y0 + sy * scale];
      const tracks = buildCollaborativeTracks(wfSvg, W, H, mapPt);
      const brandRect = tracks.brand || rectOf(brandEl);

      // Position exact SignatureMark logo SVG in Navbar brand slot inside frame F
      const sigW = brandRect.w * scale;
      const sigH = brandRect.h * scale;
      T.style.left = `${(brandRect.x * scale - 2).toFixed(1)}px`;
      T.style.top = `${(brandRect.y * scale - 2).toFixed(1)}px`;
      T.style.width = `${(sigW + 4).toFixed(1)}px`;
      T.style.height = `${(sigH + 4).toFixed(1)}px`;

      // Prepare SignatureMark stroke-draw segments
      const sigPaths = Array.from(tb.querySelectorAll('path'));
      const sigSegments = [];
      let sigTotalLen = 0;
      sigPaths.forEach((path) => {
        const w = Number(path.getAttribute('data-w') || 14);
        const len = path.getTotalLength();
        path.style.strokeWidth = `${w}px`;
        path.style.strokeDasharray = `${(len + 2).toFixed(2)} ${(len + 8).toFixed(2)}`;
        path.style.strokeDashoffset = `${(len + 2).toFixed(2)}`;
        path.style.opacity = '0';
        sigSegments.push({ el: path, len, start: sigTotalLen, end: sigTotalLen + len });
        sigTotalLen += len;
      });

      const setSigProgress = (progress) => {
        const drawn = cl(progress) * sigTotalLen;
        let tipPt = null;
        for (let i = 0; i < sigSegments.length; i++) {
          const seg = sigSegments[i];
          if (drawn <= seg.start + 0.01) {
            seg.el.style.opacity = '0';
            seg.el.style.strokeDashoffset = (seg.len + 2).toFixed(2);
          } else if (drawn >= seg.end) {
            seg.el.style.opacity = '1';
            seg.el.style.strokeDashoffset = '0';
          } else {
            seg.el.style.opacity = '1';
            seg.el.style.strokeDashoffset = (seg.end - drawn).toFixed(2);
            try {
              const p = seg.el.getPointAtLength(drawn - seg.start);
              tipPt = mapPt(
                brandRect.x + (p.x / 1000) * brandRect.w,
                brandRect.y + (p.y / 440) * brandRect.h
              );
            } catch {
              tipPt = null;
            }
          }
        }
        return tipPt;
      };

      const box = (x, y, w, h) => {
        F.style.left = `${x}px`;
        F.style.top = `${y}px`;
        F.style.width = `${w}px`;
        F.style.height = `${h}px`;
      };

      const pubRect = pubBtn.getBoundingClientRect();
      const pubTarget = [pubRect.left + pubRect.width * 0.45, pubRect.top + pubRect.height * 0.52];
      const c0 = [W * 0.78, H * 0.84];
      const A = [x0, y0];
      const B = [x0 + fw, y0 + fh];
      const tx = mapPt(brandRect.x + brandRect.w * 0.08, brandRect.y + brandRect.h * 0.75);
      const sigEndPt = mapPt(brandRect.x + brandRect.w * 0.85, brandRect.y + brandRect.h * 0.52);

      const aiFirst = tracks.ai.firstFromPt();
      const aiIdleStart = [Math.min(W - 40, aiFirst[0] + 64), Math.max(80, aiFirst[1] + 90)];

      // Smooth damped cursor coordinates (prevents linear stiffness or discrete snapping)
      const anujPos = { x: c0[0], y: c0[1] };
      const aiPos = { x: aiIdleStart[0], y: aiIdleStart[1] };

      const contentEnd = tracks.anujContentEnd;
      const glideToPubStart = contentEnd + 0.06;
      const glideToPubEnd = glideToPubStart + 0.68;
      const pressAt = glideToPubEnd + 0.18;
      const publishedAt = glideToPubEnd + 0.36;
      const disintegrateAt = glideToPubEnd + 0.62; // ~8.9s collaborative build -> pixel burn reveal

      F.style.visibility = 'hidden';
      box(x0, y0, 0, 0);
      cur.style.transform = `translate3d(${anujPos.x.toFixed(1)}px, ${anujPos.y.toFixed(1)}px, 0)`;
      aiCur.style.transform = `translate3d(${aiPos.x.toFixed(1)}px, ${aiPos.y.toFixed(1)}px, 0)`;

      let t0 = null;
      let prevT = null;
      let stage = 0;
      let sigSoundStep = -1;

      skipEnableTimer = window.setTimeout(() => {
        if (cancelled) return;
        canClickSkip = true;
        keySkipHandler = (ev) => {
          if (ev.key === 'Meta' || ev.key === 'Control' || ev.key === 'Alt' || ev.key === 'Shift') return;
          finishImmediately();
        };
        window.addEventListener('keydown', keySkipHandler);
      }, 150);

      /**
       * Pixel-burn disintegration (inspired by AboutPortrait dot-matrix burst):
       * Captures the active Figma canvas & monochrome layout as dense pixel cells, then
       * sweeps an organic burn wave that breaks cells into scattering dot pixels to reveal the site.
       */
      const startPixelDisintegrate = () => {
        if (cancelled) return;
        clearSkip();
        cur.classList.remove('on');
        aiCur.classList.remove('on');
        if (skipCur) skipCur.classList.remove('is-visible');

        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const colOuter = isLight ? '#e5e5e5' : '#1e1e1e';
        const colFrameBg = isLight ? '#f6f4ef' : '#07090e';
        const colBlockSoft = isLight ? '#e5e3dc' : '#151923';
        const colBlockStrong = isLight ? '#cfd2da' : '#262b38';
        const colStroke = '#0d99ff';
        const colInkDot = isLight ? '#14171d' : '#f3efe8';
        const colMutedDot = isLight ? '#6b7280' : '#9ca3af';

        // Snapshot visible UI bounding rects before hiding DOM overlay
        const sigRect = rectOf(T);
        const topbarRect = rectOf(pubBtn.closest('.ld__topbar'));
        const uiBlocks = Array.from(wfSvg.querySelectorAll('rect'))
          .map((r) => {
            if (r.getAttribute('opacity') === '0') return null;
            const b = rectOf(r);
            if (!b) return null;
            return {
              ...b,
              strong: r.classList.contains('wf-box-strong') || r.classList.contains('wf-block'),
            };
          })
          .filter(Boolean);
        const uiLines = Array.from(wfSvg.querySelectorAll('line'))
          .map((l) => {
            if (l.getAttribute('opacity') === '0') return null;
            const b = rectOf(l);
            return b || null;
          })
          .filter(Boolean);

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        pxCanvas.width = Math.round(W * dpr);
        pxCanvas.height = Math.round(H * dpr);
        const ctx = pxCanvas.getContext('2d');
        if (!ctx) {
          finishImmediately();
          return;
        }
        ctx.scale(dpr, dpr);

        const cell = Math.max(8, Math.min(12, Math.round(Math.sqrt((W * H) / 11500))));
        const cols = Math.ceil(W / cell);
        const rows = Math.ceil(H / cell);
        const count = cols * rows;

        const cType = new Uint8Array(count); // 0=outer, 1=frameBg, 2=softBlock, 3=strongBlock, 4=frameEdge
        const cDelay = new Float32Array(count);
        const cDur = new Float32Array(count);
        const cSx = new Float32Array(count);
        const cSy = new Float32Array(count);
        const cCx = new Float32Array(count);
        const cCy = new Float32Array(count);

        const inRect = (px, py, r, pad = 0) =>
          r && px >= r.x - pad && px <= r.right + pad && py >= r.y - pad && py <= r.bottom + pad;

        let seed = 1337;
        const rand = () => {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 4294967296;
        };

        // Origin of burn wave radiates directly from the clicked Publish button
        const ox = pubTarget[0];
        const oy = pubTarget[1];
        const maxDist = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) || 1;
        let maxEnd = 0;

        for (let row = 0; row < rows; row++) {
          const cy = row * cell + cell * 0.5;
          for (let col = 0; col < cols; col++) {
            const cx = col * cell + cell * 0.5;
            const i = row * cols + col;

            const insideFrame = cx >= x0 && cx <= x0 + fw && cy >= y0 && cy <= y0 + fh;
            const onFrameBorder =
              insideFrame &&
              (Math.abs(cx - x0) <= cell * 0.52 ||
                Math.abs(cx - (x0 + fw)) <= cell * 0.52 ||
                Math.abs(cy - y0) <= cell * 0.52 ||
                Math.abs(cy - (y0 + fh)) <= cell * 0.52);

            if (onFrameBorder) {
              cType[i] = 4;
            } else if (inRect(cx, cy, topbarRect, 2) || inRect(cx, cy, sigRect, 2)) {
              cType[i] = 3;
            } else if (!insideFrame) {
              cType[i] = 0;
            } else {
              let kind = 1;
              for (let k = 0; k < uiBlocks.length; k++) {
                if (inRect(cx, cy, uiBlocks[k], 1)) {
                  kind = uiBlocks[k].strong ? 3 : 2;
                  break;
                }
              }
              if (kind === 1) {
                for (let k = 0; k < uiLines.length; k++) {
                  if (inRect(cx, cy, uiLines[k], cell * 0.45)) {
                    kind = 2;
                    break;
                  }
                }
              }
              cType[i] = kind;
            }

            // Organic spatial burn-wave delay + AboutPortrait quadratic scatter arc
            const distNorm = Math.hypot(cx - ox, cy - oy) / maxDist;
            const grain = Math.sin(col * 0.53 + row * 0.37) * 0.06 + (rand() - 0.5) * 0.16;
            const delay = Math.max(0, distNorm * 0.68 + grain);
            const dur = 0.52 + rand() * 0.28;
            cDelay[i] = delay;
            cDur[i] = dur;
            if (delay + dur > maxEnd) maxEnd = delay + dur;

            const theta = Math.atan2(cy - oy, cx - ox) + (rand() - 0.5) * 1.05;
            const scatterDist = 85 + rand() * 165;
            const dx = Math.cos(theta) * scatterDist;
            const dy = Math.sin(theta) * scatterDist - (16 + rand() * 38);
            cSx[i] = cx + dx;
            cSy[i] = cy + dy;

            const perpSign = rand() > 0.5 ? 1 : -1;
            const curveAmp = 22 + rand() * 52;
            const len = Math.hypot(dx, dy) || 1;
            cCx[i] = cx + dx * 0.46 + (-dy / len) * curveAmp * perpSign;
            cCy[i] = cy + dy * 0.46 + (dx / len) * curveAmp * perpSign;
          }
        }

        const solidColors = [colOuter, colFrameBg, colBlockSoft, colBlockStrong, colFrameBg];
        const solidBuckets = [[], [], [], [], []];
        const inkBuckets = [[], [], [], []];
        const mutedBuckets = [[], [], [], []];
        const accentBuckets = [[], [], [], []];

        const drawFrameAt = (simT) => {
          ctx.clearRect(0, 0, W, H);
          for (let b = 0; b < 5; b++) solidBuckets[b].length = 0;
          for (let b = 0; b < 4; b++) {
            inkBuckets[b].length = 0;
            mutedBuckets[b].length = 0;
            accentBuckets[b].length = 0;
          }

          for (let row = 0; row < rows; row++) {
            const ry = row * cell;
            const cy = ry + cell * 0.5;
            for (let col = 0; col < cols; col++) {
              const rx = col * cell;
              const cx = rx + cell * 0.5;
              const i = row * cols + col;
              const localT = (simT - cDelay[i]) / cDur[i];

              if (localT <= 0) {
                solidBuckets[cType[i]].push(rx, ry);
                if (cType[i] === 4) {
                  // Crisp thin Figma frame pixel border on intact edge tiles
                  accentBuckets[3].push(cx - 1, cy - 1, 2);
                }
              } else if (localT < 1) {
                const e = easeOutQuint(localT);
                const u = 1 - e;
                const px = u * u * cx + 2 * u * e * cCx[i] + e * e * cSx[i];
                const py = u * u * cy + 2 * u * e * cCy[i] + e * e * cSy[i];
                const alpha = 1 - e;

                // Fine sharp dot-matrix pixel scatter matching AboutPortrait
                const size1 = Math.max(1.2, cell * 0.36 * (1 - 0.72 * e));
                const size2 = Math.max(1.0, cell * 0.24 * (1 - 0.8 * e));
                const bi = alpha >= 0.76 ? 3 : alpha >= 0.5 ? 2 : alpha >= 0.26 ? 1 : 0;

                if (cType[i] === 4) {
                  accentBuckets[bi].push(px - size1 * 0.5, py - size1 * 0.5, size1);
                } else if (cType[i] >= 2) {
                  inkBuckets[bi].push(px - size1 * 0.5, py - size1 * 0.5, size1);
                } else {
                  mutedBuckets[bi].push(px - size1 * 0.5, py - size1 * 0.5, size1);
                }
                if (localT < 0.8) {
                  const jx = px + (cCx[i] - cx) * 0.24;
                  const jy = py + (cCy[i] - cy) * 0.24;
                  inkBuckets[Math.max(0, bi - 1)].push(jx, jy, size2);
                }
              }
            }
          }

          // Paint intact unburned pixel cells cleanly covering live DOM beneath
          for (let b = 0; b < 5; b++) {
            const arr = solidBuckets[b];
            if (!arr.length) continue;
            ctx.fillStyle = solidColors[b];
            for (let k = 0; k < arr.length; k += 2) {
              ctx.fillRect(arr[k], arr[k + 1], cell + 0.5, cell + 0.5);
            }
          }

          // Paint crisp dot-pixels in 4 alpha batches
          const alphas = [0.22, 0.48, 0.74, 0.96];
          for (let b = 0; b < 4; b++) {
            const mArr = mutedBuckets[b];
            if (mArr.length) {
              ctx.globalAlpha = alphas[b];
              ctx.fillStyle = colMutedDot;
              for (let k = 0; k < mArr.length; k += 3) {
                ctx.fillRect(mArr[k], mArr[k + 1], mArr[k + 2], mArr[k + 2]);
              }
            }
            const iArr = inkBuckets[b];
            if (iArr.length) {
              ctx.globalAlpha = alphas[b];
              ctx.fillStyle = colInkDot;
              for (let k = 0; k < iArr.length; k += 3) {
                ctx.fillRect(iArr[k], iArr[k + 1], iArr[k + 2], iArr[k + 2]);
              }
            }
            const aArr = accentBuckets[b];
            if (aArr.length) {
              ctx.globalAlpha = alphas[b];
              ctx.fillStyle = colStroke;
              for (let k = 0; k < aArr.length; k += 3) {
                ctx.fillRect(aArr[k], aArr[k + 1], aArr[k + 2], aArr[k + 2]);
              }
            }
          }
          ctx.globalAlpha = 1;
        };

        // Paint frame 0 before hiding DOM so the switch onto pixel canvas is visually seamless
        drawFrameAt(0);
        ld.classList.add('is-disintegrating');
        onRevealStartRef.current?.();
        document.body.style.overflow = prevOverflow;

        // Trigger the exact AboutPortrait airy burst cue if audio is already unlocked
        try {
          const ctxAudio = ensureAudioCtx();
          if (isSoundEnabled() && ctxAudio?.state === 'running') {
            playPortraitBurst();
          }
        } catch {
          // Ignore audio cue error
        }

        const startBurnTs = performance.now();
        const totalBurnSec = Math.max(1.15, maxEnd + 0.04);

        const stepBurn = (now) => {
          if (cancelled) return;
          const simT = (now - startBurnTs) / 1000;
          if (simT >= totalBurnSec) {
            ctx.clearRect(0, 0, W, H);
            cancelled = true;
            setMounted(false);
            onCompleteRef.current?.();
            return;
          }
          drawFrameAt(simT);
          rafId = window.requestAnimationFrame(stepBurn);
        };

        rafId = window.requestAnimationFrame(stepBurn);
      };

      const tick = (t) => {
        if (cancelled) return;
        if (t0 === null) {
          t0 = t;
          prevT = t;
        }
        const dt = Math.min(0.05, Math.max(0.001, (t - prevT) / 1000));
        prevT = t;
        const sec = (t - t0) / 1000;
        const smooth = 1 - Math.exp(-13.5 * dt);

        if (sec > 0.1 && stage < 6) cur.classList.add('on');

        let targetAnuj = [anujPos.x, anujPos.y];
        let targetAi = [aiPos.x, aiPos.y];

        // Track A: AI builds structure & layout calmly from 2.15s onward (easeOut)
        if (sec >= 2.1) {
          if (sec < publishedAt) aiCur.classList.add('on');
          if (sec < 2.35) {
            const ak = easeOut((sec - 2.1) / 0.25);
            targetAi = [lerp(aiIdleStart[0], aiFirst[0], ak), lerp(aiIdleStart[1], aiFirst[1], ak)];
          } else {
            targetAi = tracks.ai.evaluate(sec);
          }
        }

        // Track B: Anuj draws frame -> types brand -> SIMULTANEOUSLY adds content & buttons -> Publishes
        if (sec < 0.72) {
          const k = easeOut((sec - 0.1) / 0.62);
          targetAnuj = [lerp(c0[0], A[0], k), lerp(c0[1], A[1], k)];
        } else if (sec < 1.92) {
          const k = easeOut((sec - 0.74) / 1.18);
          F.style.visibility = '';
          const x = lerp(A[0], B[0], k);
          const y = lerp(A[1], B[1], k);
          targetAnuj = [x, y];
          box(x0, y0, Math.max(0, x - x0), Math.max(0, y - y0));
          dim.textContent = `${Math.round(W * k)} × ${Math.round(H * k)}`;
        } else if (sec < 2.5) {
          if (stage < 1) {
            stage = 1;
            F.classList.add('fill');
            dim.textContent = `${W} × ${H}`;
            playSoftFigmaClick(540, 0.03);
          }
          const k = easeOut((sec - 1.94) / 0.56);
          targetAnuj = [lerp(B[0], tx[0], k), lerp(B[1], tx[1], k)];
        } else if (sec < tracks.anujContentStart) {
          if (stage < 2) {
            stage = 2;
            T.classList.add('on');
          }
          const sigDrawEnd = 3.24;
          if (sec < sigDrawEnd) {
            const sp = cl((sec - 2.5) / (sigDrawEnd - 2.5));
            const tip = setSigProgress(sp);
            const bucket = Math.floor(sp * 6);
            if (bucket !== sigSoundStep) {
              sigSoundStep = bucket;
              playSoftFigmaClick(700 + bucket * 24, 0.016);
            }
            targetAnuj = tip || sigEndPt;
          } else {
            setSigProgress(1);
            const gk = easeOut((sec - sigDrawEnd) / (tracks.anujContentStart - sigDrawEnd));
            const firstAnujPt = tracks.anuj.firstFromPt();
            targetAnuj = [lerp(sigEndPt[0], firstAnujPt[0], gk), lerp(sigEndPt[1], firstAnujPt[1], gk)];
          }
        } else if (sec < glideToPubStart) {
          setSigProgress(1);
          targetAnuj = tracks.anuj.evaluate(sec);
        } else if (sec < disintegrateAt) {
          if (stage < 3) {
            stage = 3;
            setSigProgress(1);
            tracks.anuj.finishAll();
            tracks.ai.finishAll();
          }
          const lastAnujPt = tracks.anuj.lastToPt();
          const kPub = easeInOut(cl((sec - glideToPubStart) / (glideToPubEnd - glideToPubStart)));
          targetAnuj = [lerp(lastAnujPt[0], pubTarget[0], kPub), lerp(lastAnujPt[1], pubTarget[1], kPub)];
          if (kPub > 0.82 && stage < 4) {
            stage = 4;
            pubBtn.classList.add('is-hover');
          }
          if (sec >= pressAt && sec < publishedAt && stage < 5) {
            stage = 5;
            pubBtn.classList.add('is-pressed');
            playSoftFigmaClick(420, 0.045);
          } else if (sec >= publishedAt && stage < 6) {
            stage = 6;
            pubBtn.classList.remove('is-pressed');
            pubBtn.classList.add('is-published');
            setPublishedUI(true);
            aiCur.classList.remove('on');
            playSoftFigmaClick(880, 0.045);
          }
        } else {
          startPixelDisintegrate();
          return;
        }

        anujPos.x += (targetAnuj[0] - anujPos.x) * smooth;
        anujPos.y += (targetAnuj[1] - anujPos.y) * smooth;
        aiPos.x += (targetAi[0] - aiPos.x) * smooth;
        aiPos.y += (targetAi[1] - aiPos.y) * smooth;

        cur.style.transform = `translate3d(${anujPos.x.toFixed(1)}px, ${anujPos.y.toFixed(1)}px, 0)`;
        aiCur.style.transform = `translate3d(${aiPos.x.toFixed(1)}px, ${aiPos.y.toFixed(1)}px, 0)`;

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    startTimer = window.setTimeout(run, 100);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (startTimer) clearTimeout(startTimer);
      if (skipEnableTimer) clearTimeout(skipEnableTimer);
      finishTimers.forEach(clearTimeout);
      ld.removeEventListener('pointermove', onUserPointerMove);
      ld.removeEventListener('pointerdown', onUserPointerDown);
      ld.removeEventListener('pointerleave', onUserPointerLeave);
      clearSkip();
      cleanupDom();
    };
  }, [enabled]);

  if (!mounted) return null;

  return (
    <div ref={loaderRef} className="ld" id="figmaLoader" aria-hidden="true">
      {/* Top-Right Figma Toolbar Chrome */}
      <div className="ld__topbar ld__ui">
        <span className="ld__avatar" title="Anuj Dighe">
          AD
        </span>
        <span className="ld__avatar ld__avatar--ai" title="AI Collaborator">
          AI
        </span>
        <span className="ld__play" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 2.2L9.8 6L3 9.8V2.2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
        </span>
        <button ref={publishBtnRef} type="button" className="ld__publish" tabIndex={-1}>
          {publishedUI && <span className="ld__publish-dot" aria-hidden="true" />}
          <span>{publishedUI ? 'Published' : 'Publish'}</span>
        </button>
      </div>

      {/* Main Centered Canvas Frame */}
      <div ref={frameRef} className="ld__f">
        <span className="ld__fn ld__ui">anujdighe.com</span>
        <i className="ld__h ld__ui" />
        <i className="ld__h ld__ui" />
        <i className="ld__h ld__ui" />
        <i className="ld__h ld__ui" />
        <span ref={dimRef} className="ld__dim ld__ui">
          0 × 0
        </span>

        <div className="ld__wf" aria-hidden="true">
          <svg ref={wfSvgRef} preserveAspectRatio="none" />
        </div>

        <div ref={textWrapRef} className="ld__t">
          <svg
            ref={textRef}
            className="ld__sig-svg"
            viewBox="0 0 1000 440"
            fill="none"
            aria-hidden="true"
          >
            <g>
              {SIGNATURE_PATHS.map((seg, i) => (
                <path key={seg.d.slice(0, 24)} data-w={seg.w} d={seg.d} aria-hidden={i > 0 ? 'true' : undefined} />
              ))}
            </g>
          </svg>
        </div>
      </div>

      {/* Anuj Figma Cursor */}
      <div ref={cursorRef} className="ld__cur">
        <svg width="24" height="26" viewBox="0 0 24 26" fill="none">
          <path
            d="M3.2 2.4L20.4 10.6C21.3 11.0 21.2 12.3 20.2 12.6L12.8 14.7L9.6 21.6C9.2 22.5 7.9 22.4 7.6 21.5L2.4 4.0C2.1 3.0 2.3 2.0 3.2 2.4Z"
            fill="#141414"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <span className="ld__cur-tag">Anuj</span>
      </div>

      {/* Collaborative AI Cursor drawing layout grids & containers */}
      <div ref={aiCursorRef} className="ld__cur ld__cur--ai">
        <svg width="24" height="26" viewBox="0 0 24 26" fill="none">
          <path
            d="M3.2 2.4L20.4 10.6C21.3 11.0 21.2 12.3 20.2 12.6L12.8 14.7L9.6 21.6C9.2 22.5 7.9 22.4 7.6 21.5L2.4 4.0C2.1 3.0 2.3 2.0 3.2 2.4Z"
            fill="#8B5CF6"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
        <span className="ld__cur-tag">AI</span>
      </div>

      {/* Cursor-following Skip button for the user */}
      <div ref={skipCursorRef} className="ld__skip-cursor" aria-hidden="true">
        <FastForward size={12} strokeWidth={2.2} />
        <span>Skip</span>
      </div>

      {/* Mobile fallback skip pill */}
      <span className="ld__touch-skip" aria-hidden="true">
        <FastForward size={11} strokeWidth={2.2} />
        <span>Tap to skip</span>
      </span>
      {/* Pixel-burn disintegration canvas revealing real portfolio beneath */}
      <canvas ref={pxCanvasRef} className="ld__px-canvas" aria-hidden="true" />
    </div>
  );
}
