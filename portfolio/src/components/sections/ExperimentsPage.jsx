import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EXPERIMENTS_ITEMS } from '../../data/portfolioData';
import { playTileOpen } from '../../engines/audioEngine';

function createBlobMask(w, h, seed) {
  const mc = document.createElement('canvas');
  mc.width = w;
  mc.height = h;
  const mctx = mc.getContext('2d');
  if (!mctx) return mc;

  const rand = (n) => {
    const x = Math.sin(seed * 91.7 + n * 47.3) * 43758.5453;
    return x - Math.floor(x);
  };

  const cx = w * 0.5;
  const cy = h * 0.5;
  const rx = w * 0.345;
  const ry = h * 0.335;
  const squircleExp = 0.52 + rand(1) * 0.16;

  const p2 = rand(2) * Math.PI * 2;
  const p3 = rand(3) * Math.PI * 2;
  const p4 = rand(4) * Math.PI * 2;
  const a2 = 0.024 + rand(5) * 0.022;
  const a3 = 0.022 + rand(6) * 0.024;
  const a4 = 0.012 + rand(7) * 0.016;

  const traceOrganicCushion = (ctx, scaleX, scaleY) => {
    const steps = 128;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const sx = Math.sign(ct) * Math.pow(Math.abs(ct), squircleExp);
      const sy = Math.sign(st) * Math.pow(Math.abs(st), squircleExp);
      const wave =
        1 +
        a2 * Math.sin(2 * theta + p2) +
        a3 * Math.sin(3 * theta + p3) +
        a4 * Math.sin(4 * theta + p4);
      const px = cx + sx * rx * scaleX * wave;
      const py = cy + sy * ry * scaleY * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  const blurOuter = Math.round(Math.min(w, h) * 0.088);
  const blurMid = Math.round(Math.min(w, h) * 0.058);

  mctx.save();
  mctx.filter = `blur(${blurOuter}px)`;
  mctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  traceOrganicCushion(mctx, 1.0, 1.0);
  mctx.fill();
  mctx.restore();

  mctx.save();
  mctx.filter = `blur(${blurMid}px)`;
  mctx.fillStyle = '#ffffff';
  traceOrganicCushion(mctx, 0.88, 0.86);
  mctx.fill();
  mctx.restore();

  mctx.save();
  mctx.globalCompositeOperation = 'destination-in';
  const edgeX = w * 0.085;
  const gradX = mctx.createLinearGradient(0, 0, w, 0);
  gradX.addColorStop(0, 'rgba(255,255,255,0)');
  gradX.addColorStop(edgeX / w, 'rgba(255,255,255,1)');
  gradX.addColorStop(1 - edgeX / w, 'rgba(255,255,255,1)');
  gradX.addColorStop(1, 'rgba(255,255,255,0)');
  mctx.fillStyle = gradX;
  mctx.fillRect(0, 0, w, h);

  const edgeY = h * 0.095;
  const gradY = mctx.createLinearGradient(0, 0, 0, h);
  gradY.addColorStop(0, 'rgba(255,255,255,0)');
  gradY.addColorStop(edgeY / h, 'rgba(255,255,255,1)');
  gradY.addColorStop(1 - edgeY / h, 'rgba(255,255,255,1)');
  gradY.addColorStop(1, 'rgba(255,255,255,0)');
  mctx.fillStyle = gradY;
  mctx.fillRect(0, 0, w, h);
  mctx.restore();

  return mc;
}

function drawCoverImage(ctx, img, w, h) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (w - dw) * 0.5;
  const dy = (h - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

export default function ExperimentsPage({
  onSelectExperiment,
  isDetailOpen = false,
}) {
  const viewportRef = useRef(null);
  const worldRef = useRef(null);
  const coordRef = useRef(null);
  const zoomLabelRef = useRef(null);
  const canvasRefs = useRef({});
  const dragMovedRef = useRef(false);
  const camRef = useRef({
    x: 0,
    y: 0,
    zoom: 1,
    tx: 0,
    ty: 0,
    tz: 1,
    vx: 0,
    vy: 0,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [hasPannedOnce, setHasPannedOnce] = useState(false);
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches
  );

  // Switch cleanly to native vertical list on mobile viewports (no infinite canvas drag lag)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 720px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lock page scroll only while desktop infinite canvas is active
  useEffect(() => {
    if (isMobile) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobile]);

  // Build feathered masks and draw real previews onto each desktop experiment blob
  useEffect(() => {
    if (isMobile) return;
    const masks = {};

    EXPERIMENTS_ITEMS.forEach((exp, idx) => {
      const mask = createBlobMask(exp.w, exp.h, idx + 1.7);
      masks[exp.id] = mask;

      const renderBlob = (img) => {
        const cvs = canvasRefs.current[exp.id];
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        if (!ctx) return;
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, exp.w, exp.h);
        drawCoverImage(ctx, img, exp.w, exp.h);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(mask, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
      };

      if (exp.image) {
        const img = new Image();
        img.onload = () => renderBlob(img);
        img.src = exp.image;
        if (img.complete && img.naturalWidth > 0) renderBlob(img);
      }
    });
  }, [isMobile]);

  // Smooth infinite canvas camera loop (desktop only)
  useEffect(() => {
    if (isMobile) return undefined;
    let rafId = 0;
    let lastFocused = -1;

    const tick = () => {
      const cam = camRef.current;
      cam.x += (cam.tx - cam.x) * 0.12;
      cam.y += (cam.ty - cam.y) * 0.12;
      cam.zoom += (cam.tz - cam.zoom) * 0.14;

      if (worldRef.current) {
        worldRef.current.style.transform = `scale(${cam.zoom.toFixed(4)}) translate3d(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px, 0)`;
      }
      if (coordRef.current) {
        coordRef.current.textContent = `${Math.round(-cam.x)}, ${Math.round(-cam.y)}`;
      }
      if (zoomLabelRef.current) {
        zoomLabelRef.current.textContent = `${Math.round(cam.zoom * 100)}%`;
      }

      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < EXPERIMENTS_ITEMS.length; i++) {
        const item = EXPERIMENTS_ITEMS[i];
        const d = Math.hypot(item.x + cam.x, item.y + cam.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx !== lastFocused) {
        lastFocused = bestIdx;
        setFocusedIdx(bestIdx);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isMobile]);

  // Pointer drag pan with inertia + trackpad pan / wheel zoom (desktop only)
  useEffect(() => {
    if (isMobile) return undefined;
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e) => {
      if (isDetailOpen || e.button !== 0) return;
      if (e.target?.closest?.('.exp-canvas-tools')) return;
      dragging = true;
      dragMovedRef.current = false;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      camRef.current.vx = 0;
      camRef.current.vy = 0;
      setIsDragging(true);
    };

    const onPointerMove = (e) => {
      if (!dragging || isDetailOpen) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
        dragMovedRef.current = true;
        setHasPannedOnce(true);
      }
      const cam = camRef.current;
      cam.tx += dx / cam.zoom;
      cam.ty += dy / cam.zoom;
      cam.vx = dx / cam.zoom;
      cam.vy = dy / cam.zoom;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);
      const cam = camRef.current;
      cam.tx += cam.vx * 6;
      cam.ty += cam.vy * 6;
      window.setTimeout(() => {
        dragMovedRef.current = false;
      }, 20);
    };

    const onWheel = (e) => {
      if (isDetailOpen) return;
      e.preventDefault();
      setHasPannedOnce(true);
      const cam = camRef.current;
      if (e.ctrlKey || e.metaKey) {
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        cam.tz = Math.max(0.55, Math.min(1.65, cam.tz * factor));
      } else {
        cam.tx -= e.deltaX / cam.zoom;
        cam.ty -= e.deltaY / cam.zoom;
      }
    };

    viewport.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    viewport.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      viewport.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      viewport.removeEventListener('wheel', onWheel);
    };
  }, [isDetailOpen, isMobile]);

  const handleOpenItem = (item, idx) => {
    if (dragMovedRef.current) return;
    const cam = camRef.current;
    cam.tx = -item.x;
    cam.ty = -item.y;
    cam.tz = Math.max(0.92, Math.min(1.12, cam.tz));
    cam.vx = 0;
    cam.vy = 0;
    playTileOpen(idx % 5);
    onSelectExperiment?.(item.id);
  };

  const handleZoomIn = () => {
    camRef.current.tz = Math.min(1.65, camRef.current.tz * 1.18);
  };

  const handleZoomOut = () => {
    camRef.current.tz = Math.max(0.55, camRef.current.tz / 1.18);
  };

  const handleRecenter = () => {
    const count = EXPERIMENTS_ITEMS.length || 1;
    const center = EXPERIMENTS_ITEMS.reduce(
      (acc, item) => ({ x: acc.x + item.x / count, y: acc.y + item.y / count }),
      { x: 0, y: 0 }
    );
    const cam = camRef.current;
    cam.tx = -center.x;
    cam.ty = -center.y;
    cam.tz = 1;
    cam.vx = 0;
    cam.vy = 0;
  };

  if (isMobile) {
    return (
      <motion.div
        id="experimentsPage"
        className="exp-mobile-page"
        aria-label="Experiments"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <section className="grid-band" aria-label="Experiments Header">
          <div className="grid-cell section-bar">
            <div className="section-title-group">
              <h1 className="section-heading">Experiments</h1>
            </div>
          </div>
        </section>

        <section className="grid-band" aria-label="Experiments list">
          <div className="grid-cell">
            <div className="exp-mobile-list">
              {EXPERIMENTS_ITEMS.map((item, idx) => (
                <article
                  key={item.id}
                  className="exp-mobile-card"
                  role="button"
                  tabIndex={0}
                  data-ui-sound="custom"
                  aria-label={`Open ${item.title}`}
                  onClick={() => {
                    playTileOpen(idx % 5);
                    onSelectExperiment?.(item.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playTileOpen(idx % 5);
                      onSelectExperiment?.(item.id);
                    }
                  }}
                >
                  {item.image && (
                    <div className="exp-mobile-thumb">
                      <img src={item.image} alt={item.imageAlt || item.title} loading="lazy" />
                    </div>
                  )}
                  <div className="exp-mobile-meta">
                    <div className="exp-mobile-kicker">
                      <span>{item.org || item.tag}</span>
                      <span className="exp-mobile-open">
                        <span>{item.launchLabel || 'Open'}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </span>
                    </div>
                    <h2 className="exp-mobile-title">{item.title}</h2>
                    {item.desc && <p className="exp-mobile-desc">{item.desc}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </motion.div>
    );
  }

  return (
    <motion.div
      id="experimentsPage"
      className="exp-canvas-page"
      aria-label="Experiments Infinite Canvas"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="exp-coord-readout" ref={coordRef} aria-hidden="true">
        0, 0
      </div>

      <div
        ref={viewportRef}
        className={`exp-canvas-viewport${isDragging ? ' is-dragging' : ''}`}
        aria-label="Infinite Experiments Canvas"
      >
        <div className="exp-world-layer" ref={worldRef}>
          {EXPERIMENTS_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className={`exp-blob-node${focusedIdx === idx ? ' is-focused' : ''}`}
              style={{ left: `${item.x}px`, top: `${item.y}px` }}
              data-ui-sound="custom"
              role="button"
              tabIndex={0}
              aria-label={`Open ${item.title}`}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenItem(item, idx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenItem(item, idx);
                }
              }}
            >
              <div
                className="exp-blob-wrap"
                style={{ width: `${item.w}px`, height: `${item.h}px` }}
              >
                <canvas
                  ref={(el) => {
                    canvasRefs.current[item.id] = el;
                  }}
                  className="exp-blob-canvas"
                  width={item.w}
                  height={item.h}
                />
              </div>
              <div className="exp-blob-caption">
                <span>{item.title}</span>
                <span className="exp-blob-year">{item.year || '2026'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`exp-pan-hint${hasPannedOnce ? ' is-gone' : ''}`} aria-hidden="true">
        <span>Drag canvas to explore · Tap any window to open</span>
      </div>

      <div className="exp-canvas-tools" aria-label="Canvas zoom controls">
        <button
          type="button"
          className="exp-tool-mini"
          title="Zoom out"
          aria-label="Zoom out"
          onClick={handleZoomOut}
        >
          −
        </button>
        <span className="exp-zoom-label" ref={zoomLabelRef}>
          100%
        </span>
        <button
          type="button"
          className="exp-tool-mini"
          title="Zoom in"
          aria-label="Zoom in"
          onClick={handleZoomIn}
        >
          +
        </button>
        <button
          type="button"
          className="exp-tool-mini"
          title="Recenter canvas"
          aria-label="Recenter canvas"
          onClick={handleRecenter}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
