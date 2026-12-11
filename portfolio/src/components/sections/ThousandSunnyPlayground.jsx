import React, { useEffect, useRef, useState } from 'react';
import {
  Pause, Play, Utensils, Sparkles, Layers, ChevronLeft, ChevronRight, X, Download,
  Heart, Crown, Swords, Flame, Compass, Zap, Crosshair, Wrench, ChefHat,
  Stethoscope, Candy, BookOpen, Flower2, Star, CupSoda, Music, Coffee, Droplets, Anchor,
} from 'lucide-react';
import { playFilterClick } from '../../engines/audioEngine';

const ICON_MAP = {
  utensils: Utensils,
  crown: Crown,
  swords: Swords,
  flame: Flame,
  compass: Compass,
  zap: Zap,
  crosshair: Crosshair,
  wrench: Wrench,
  'chef-hat': ChefHat,
  stethoscope: Stethoscope,
  candy: Candy,
  'book-open': BookOpen,
  'flower-2': Flower2,
  star: Star,
  'cup-soda': CupSoda,
  music: Music,
  coffee: Coffee,
  droplets: Droplets,
  anchor: Anchor,
};

import { SUNNY_ASSETS, CREW_SPECS, FRAME_SIZE, FRAME_NAMES, TREAT_OPTIONS } from '../../data/crewData';

export default function ThousandSunnyPlayground() {
  const canvasRef = useRef(null);
  const shellRef = useRef(null);
  const portraitRef = useRef(null);
  const simRef = useRef({
    loadedImages: {},
    crewEntities: [],
    treats: [],
    particles: [],
    logicalW: 1000,
    logicalH: 600,
    isPlaying: true,
  });

  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedCrew, setSelectedCrew] = useState(null);
  const [sheetsOpen, setSheetsOpen] = useState(false);

  useEffect(() => {
    simRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const shell = shellRef.current;
    if (!canvas || !shell) return;
    const ctx = canvas.getContext('2d');
    const sim = simRef.current;
    let rafId = null;
    let destroyed = false;

    const getDeckBounds = () => ({
      minX: sim.logicalW * 0.14,
      maxX: sim.logicalW * 0.86,
      minY: sim.logicalH * 0.62,
      maxY: sim.logicalH * 0.87,
    });

    const resize = () => {
      const rect = shell.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sim.logicalW = rect.width;
      sim.logicalH = rect.height;
      canvas.width = Math.round(sim.logicalW * dpr);
      canvas.height = Math.round(sim.logicalH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pickNewBehavior = (c) => {
      const b = getDeckBounds();
      const r = Math.random();
      let chosen;
      if (r < 0.44) chosen = c.spec.behaviors.find((x) => x.type === 'wander') || c.spec.behaviors[0];
      else if (r < 0.8) {
        const acts = c.spec.behaviors.filter((x) => x.type === 'action');
        chosen = acts[Math.floor(Math.random() * acts.length)] || c.spec.behaviors[0];
      } else {
        const idles = c.spec.behaviors.filter((x) => x.type === 'idle');
        chosen = idles[Math.floor(Math.random() * idles.length)] || c.spec.behaviors[0];
      }
      c.behavior = chosen;
      c.state = chosen.type;
      c.stateTimer = 110 + Math.floor(Math.random() * 165);
      if (chosen.type === 'wander') {
        c.tx = b.minX + Math.random() * (b.maxX - b.minX);
        c.ty = b.minY + Math.random() * (b.maxY - b.minY);
        c.facing = c.tx >= c.x ? 1 : -1;
      }
      if (Math.random() < 0.34) {
        c.bubble = chosen.bubble;
        c.bubbleTimer = 80;
      }
    };
    sim.pickNewBehavior = pickNewBehavior;
    sim.getDeckBounds = getDeckBounds;

    const initEntities = () => {
      const b = getDeckBounds();
      sim.crewEntities = CREW_SPECS.map((spec, idx) => {
        const col = idx % 5;
        const row = Math.floor(idx / 5);
        const x = b.minX + ((col + 0.5) / 5) * (b.maxX - b.minX) + (Math.random() - 0.5) * 26;
        const y = b.minY + ((row + 0.35) / 2) * (b.maxY - b.minY) + (Math.random() - 0.5) * 18;
        const ent = {
          spec, x, y, tx: x, ty: y,
          facing: Math.random() < 0.5 ? 1 : -1,
          state: 'idle', behavior: spec.behaviors[0],
          stateTimer: 40 + Math.floor(Math.random() * 120),
          animTick: Math.random() * 100, bubble: '', bubbleTimer: 0,
        };
        pickNewBehavior(ent);
        return ent;
      });
    };

    const loop = (time) => {
      if (destroyed) return;
      if (sim.isPlaying) {
        const b = getDeckBounds();
        sim.crewEntities.forEach((c) => {
          c.animTick += 1;
          if (c.bubbleTimer > 0) c.bubbleTimer -= 1;
          if (sim.treats.length > 0) {
            let nearest = sim.treats[0];
            let minD = Infinity;
            sim.treats.forEach((tr) => {
              const d = Math.hypot(tr.x - c.x, tr.y - c.y);
              if (d < minD) { minD = d; nearest = tr; }
            });
            if (minD < 250) {
              c.tx = nearest.x;
              c.ty = nearest.y;
              c.state = 'wander';
              c.behavior = c.spec.behaviors.find((x) => x.type === 'wander') || c.behavior;
              if (minD < 24) {
                const idx = sim.treats.indexOf(nearest);
                if (idx !== -1) sim.treats.splice(idx, 1);
                c.bubble = nearest.reaction;
                c.bubbleTimer = 110;
                const act = c.spec.behaviors.find((x) => x.type === 'action');
                if (act) { c.behavior = act; c.state = 'action'; c.stateTimer = 130; }
              }
            }
          }
          if (c.state === 'wander') {
            const dx = c.tx - c.x;
            const dy = c.ty - c.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 3) {
              c.x += (dx / dist) * c.spec.speed;
              c.y += (dy / dist) * c.spec.speed * 0.72;
              c.facing = dx >= 0 ? 1 : -1;
            } else pickNewBehavior(c);
          } else {
            c.stateTimer -= 1;
            if (c.stateTimer <= 0) pickNewBehavior(c);
          }
          c.x = Math.max(b.minX, Math.min(b.maxX, c.x));
          c.y = Math.max(b.minY, Math.min(b.maxY, c.y));
        });
      }

      ctx.clearRect(0, 0, sim.logicalW, sim.logicalH);
      const bg = sim.loadedImages.bg;
      if (bg) {
        const imgRatio = bg.width / bg.height;
        const canvasRatio = sim.logicalW / sim.logicalH;
        let drawW, drawH, ox, oy;
        if (canvasRatio > imgRatio) {
          drawW = sim.logicalW; drawH = sim.logicalW / imgRatio; ox = 0; oy = (sim.logicalH - drawH) * 0.56;
        } else {
          drawH = sim.logicalH; drawW = sim.logicalH * imgRatio; ox = (sim.logicalW - drawW) * 0.5; oy = 0;
        }
        ctx.drawImage(bg, ox, oy, drawW, drawH);
      }

      sim.treats.forEach((tr) => {
        const bob = Math.sin(time * 0.006 + tr.seed) * 2.8;
        ctx.save();
        ctx.fillStyle = tr.color;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y - 4 + bob, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      const sorted = [...sim.crewEntities].sort((a, b) => a.y - b.y);
      const baseSpriteSize = sim.logicalW < 540 ? 92 : 118;
      sorted.forEach((c) => {
        const sheet = sim.loadedImages[c.spec.id];
        if (!sheet) return;
        const size = baseSpriteSize * c.spec.heightScale;
        const bobY = c.state === 'wander' ? -Math.abs(Math.sin(c.animTick * 0.16)) * 4.5 : Math.sin(c.animTick * 0.12) * 2.0;
        const tilt = c.state === 'wander' ? Math.sin(c.animTick * 0.16) * 0.038 : 0;

        ctx.save();
        ctx.fillStyle = 'rgba(20, 28, 18, 0.22)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y - 2, size * 0.23, size * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(c.x, c.y + bobY);
        ctx.rotate(tilt);
        ctx.scale(c.facing, 1);
        ctx.drawImage(sheet, c.behavior.frame * FRAME_SIZE, 0, FRAME_SIZE, FRAME_SIZE, -size / 2, -size + 6, size, size);
        ctx.restore();

        if (c.bubbleTimer > 0 && c.bubble) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, c.bubbleTimer / 22) * 0.94;
          ctx.font = '500 10.5px "DM Sans", sans-serif';
          const tw = ctx.measureText(c.bubble).width;
          const bw = tw + 16;
          const bh = 20;
          const bx = c.x - bw / 2;
          const by = c.y - size - 6;
          ctx.fillStyle = 'rgba(12, 15, 23, 0.88)';
          ctx.strokeStyle = 'rgba(243, 239, 232, 0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 10);
          else ctx.rect(bx, by, bw, bh);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#f3efe8';
          ctx.textAlign = 'center';
          ctx.fillText(c.bubble, c.x, by + 13.5);
          ctx.restore();
        }
      });

      rafId = requestAnimationFrame(loop);
    };

    let loaded = 0;
    const keys = Object.keys(SUNNY_ASSETS);
    keys.forEach((key) => {
      const img = new Image();
      img.onload = () => {
        sim.loadedImages[key] = img;
        loaded += 1;
        if (loaded === keys.length && !destroyed) {
          resize();
          initEntities();
          rafId = requestAnimationFrame(loop);
        }
      };
      img.src = SUNNY_ASSETS[key];
    });

    window.addEventListener('resize', resize);
    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    if (!selectedCrew || !portraitRef.current) return;
    const ctx = portraitRef.current.getContext('2d');
    ctx.clearRect(0, 0, 320, 320);
    const sheet = simRef.current.loadedImages[selectedCrew.spec.id];
    if (sheet) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sheet, selectedCrew.behavior.frame * FRAME_SIZE, 0, FRAME_SIZE, FRAME_SIZE, 16, 18, 288, 288);
    }
  }, [selectedCrew]);

  const handleCanvasClick = (e) => {
    const rect = shellRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let clicked = null;
    let minDist = 66;
    for (const c of simRef.current.crewEntities) {
      const d = Math.hypot(mx - c.x, my - (c.y - 48));
      if (d < minDist) { minDist = d; clicked = c; }
    }
    if (clicked) {
      playFilterClick();
      const act = clicked.spec.behaviors.find((b) => b.type === 'action') || clicked.spec.behaviors[0];
      clicked.behavior = act;
      clicked.state = act.type;
      clicked.bubble = act.bubble;
      clicked.bubbleTimer = 120;
      setSelectedCrew({ spec: clicked.spec, behavior: act });
    }
  };

  const stepCard = (delta) => {
    if (!selectedCrew) return;
    const list = simRef.current.crewEntities;
    const idx = list.findIndex((c) => c.spec.id === selectedCrew.spec.id);
    if (idx === -1) return;
    const next = list[(idx + delta + list.length) % list.length];
    setSelectedCrew({ spec: next.spec, behavior: next.behavior });
  };

  const handleDropTreat = () => {
    playFilterClick();
    const b = simRef.current.getDeckBounds?.();
    if (!b) return;
    const t = TREAT_OPTIONS[Math.floor(Math.random() * TREAT_OPTIONS.length)];
    simRef.current.treats.push({
      x: b.minX + 20 + Math.random() * (b.maxX - b.minX - 40),
      y: b.minY + 10 + Math.random() * (b.maxY - b.minY - 20),
      color: t.color,
      reaction: t.reaction,
      seed: Math.random() * 10,
    });
  };

  const handleScatter = () => {
    playFilterClick();
    simRef.current.crewEntities.forEach((c) => simRef.current.pickNewBehavior?.(c));
  };

  const downloadSheet = (spec) => {
    const img = simRef.current.loadedImages[spec.id];
    if (!img) return;
    const out = document.createElement('canvas');
    out.width = img.width;
    out.height = img.height;
    out.getContext('2d').drawImage(img, 0, 0);
    const link = document.createElement('a');
    link.download = `${spec.id}_anime_spritesheet.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const downloadMaster = () => {
    const master = document.createElement('canvas');
    master.width = 960;
    master.height = 240 * CREW_SPECS.length;
    const mctx = master.getContext('2d');
    CREW_SPECS.forEach((spec, idx) => {
      const img = simRef.current.loadedImages[spec.id];
      if (img) mctx.drawImage(img, 0, idx * 240, 960, 240);
    });
    const link = document.createElement('a');
    link.download = 'straw_hat_crew_master_spritesheet.png';
    link.href = master.toDataURL('image/png');
    link.click();
  };

  const Icon1 = selectedCrew ? ICON_MAP[selectedCrew.spec.icons[0]] : null;
  const Icon2 = selectedCrew ? ICON_MAP[selectedCrew.spec.icons[1]] : null;

  return (
    <>
      <section className="sunny-section" id="sunnySection" aria-label="Thousand Sunny Interactive Playground">
        <div className="sunny-scene-frame">
          <div className="sunny-scene-mist" />
          <div className="sunny-canvas-shell" ref={shellRef} onClick={handleCanvasClick}>
            <canvas id="sunnyCanvas" ref={canvasRef} />
            <div className="sunny-dreamy-edge" />
            <div className="sunny-mood-veil" />
          </div>
        </div>
      </section>

      {selectedCrew && (
        <div className="sunny-card-backdrop open" onClick={(e) => e.target === e.currentTarget && setSelectedCrew(null)}>
          <div className="sunny-card-stage">
            <button type="button" className="sunny-card-nav" onClick={() => stepCard(-1)} aria-label="Previous crew member">
              <ChevronLeft size={18} />
            </button>
            <div className="sunny-player-deck">
              <div className="sunny-deck-ghost g1" />
              <div className="sunny-deck-ghost g2" />
              <div
                className="sunny-player-card"
                style={{
                  '--card-bg-top': selectedCrew.spec.cardTop,
                  '--card-bg-bot': selectedCrew.spec.cardBot,
                  '--card-accent': selectedCrew.spec.accent,
                  '--card-glow': `${selectedCrew.spec.accent}44`,
                }}
              >
                <button type="button" className="sunny-card-close" onClick={() => setSelectedCrew(null)} aria-label="Close card">
                  <X size={15} />
                </button>
                <div className="sunny-card-art">
                  <canvas ref={portraitRef} width="320" height="320" />
                </div>
                <div className="sunny-card-divider">
                  <div className="sunny-card-tier">{selectedCrew.spec.tier}</div>
                  <div className="sunny-card-pip" />
                </div>
                <div className="sunny-card-body">
                  <div>
                    <div className="sunny-card-header">
                      <div className="sunny-card-name">{selectedCrew.spec.name}</div>
                      <div className="sunny-card-meta">
                        <span className="sunny-card-hearts">
                          {Array.from({ length: selectedCrew.spec.hearts }).map((_, i) => (
                            <Heart key={i} size={11} fill="currentColor" />
                          ))}
                        </span>
                        <span>|</span>
                        <span>{selectedCrew.spec.role}</span>
                      </div>
                    </div>
                    <div className="sunny-card-grid">
                      <div className="sunny-card-icons">
                        <div className="sunny-trait-orb">{Icon1 && <Icon1 size={16} />}</div>
                        <div className="sunny-trait-orb">{Icon2 && <Icon2 size={16} />}</div>
                      </div>
                      <div>
                        <p className="sunny-card-bio">{selectedCrew.spec.bio}</p>
                        <div className="sunny-card-live">
                          <span className="sunny-card-live-dot" />
                          <span>{selectedCrew.behavior.label}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="sunny-card-footer">
                    <span className="sunny-card-bounty">{selectedCrew.spec.bounty}</span>
                    <span>STRAW HAT · {selectedCrew.spec.serial}</span>
                  </div>
                </div>
              </div>
            </div>
            <button type="button" className="sunny-card-nav" onClick={() => stepCard(1)} aria-label="Next crew member">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
