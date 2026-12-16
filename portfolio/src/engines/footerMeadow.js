/* ============================================================================
   FOOTER MEADOW ENGINE
   Living meadow stage for the site footer: day/night celestial sweep, orbiting
   sun & moon that settle on the "j" dot, cursor-reactive grass, fireflies that
   gather around the pointer and scatter on click.

   Imperative DOM controller, mirroring the pattern used by meadowEngine.js:
   mount once, keep React out of the per-frame work, and clean everything up.
   ========================================================================= */

const SWEEP_DURATION = 1650;
const FIREFLY_COUNT = 9;
const POLLEN_COUNT = 20;

function evalSweepBezier(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.42;
  const y1 = 0.0;
  const x2 = 0.22;
  const y2 = 1.0;
  const sampleX = (u) => {
    const inv = 1 - u;
    return 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
  };
  const sampleY = (u) => {
    const inv = 1 - u;
    return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
  };
  let lo = 0;
  let hi = 1;
  let u = t;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) * 0.5;
    if (sampleX(mid) < t) lo = mid;
    else hi = mid;
    u = mid;
  }
  return sampleY(u);
}

export function mountFooterMeadow({
  stage,
  layerDay,
  layerNight,
  termCanvas,
  canvas,
  spriteImg,
  moonBody,
  sunBody,
  jDotAnchor,
  theme = 'dark',
}) {
  if (!stage || !layerDay || !layerNight || !termCanvas || !canvas || !spriteImg) {
    return { destroy() {}, setTheme() {} };
  }

  const ctx = canvas.getContext('2d');
  const termCtx = termCanvas.getContext('2d');
  if (!ctx || !termCtx) return { destroy() {}, setTheme() {} };

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentTheme = theme === 'light' ? 'light' : 'dark';
  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let jTarget = { x: 640, y: 180, size: 64 };

  const sweep = {
    active: false,
    direction: currentTheme === 'light' ? 'to-day' : 'to-night',
    startTime: 0,
    progress: 1,
  };

  const fireflies = [];
  const pollenMotes = [];
  const ripples = [];
  const pointer = { x: 0, y: 0, prevX: 0, vx: 0, active: false };

  let rafId = null;
  let running = false;
  let destroyed = false;
  let warned = false;
  let lastTime = performance.now();

  const tuftEls = Array.from(stage.querySelectorAll('.grass-tuft'));
  const tuftPhysics = tuftEls.map((el, idx) => ({
    el,
    angle: 0,
    vel: 0,
    phase: idx * 1.15,
    stiffness: 0.042 + (idx % 3) * 0.008,
    damping: 0.86 + (idx % 2) * 0.02,
    swayAmp: 1.5 + (idx % 3) * 0.45,
    cx: 0,
    cy: 0,
    radius: 110,
  }));

  /* ------------------------------------------------------------------------
     Celestial orbit + beam sweep
     --------------------------------------------------------------------- */

  function measureJAnchor() {
    if (!jDotAnchor) return;
    const stageRect = stage.getBoundingClientRect();
    const anchorRect = jDotAnchor.getBoundingClientRect();
    if (stageRect.width > 0 && anchorRect.width > 0) {
      jTarget = {
        x: anchorRect.left - stageRect.left + anchorRect.width / 2,
        y: anchorRect.top - stageRect.top + anchorRect.height / 2,
        size: Math.max(28, anchorRect.width),
      };
    }
  }

  function placeOrb(el, x, y, size, scale, rotDeg, opacity) {
    if (!el) return;
    el.style.width = size.toFixed(1) + 'px';
    el.style.height = size.toFixed(1) + 'px';
    el.style.transform =
      'translate3d(' +
      (x - size / 2).toFixed(1) +
      'px,' +
      (y - size / 2).toFixed(1) +
      'px,0) scale(' +
      scale.toFixed(3) +
      ') rotate(' +
      rotDeg.toFixed(1) +
      'deg)';
    el.style.opacity = opacity.toFixed(3);
  }

  function quadArc(p0, p1, p2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    };
  }

  function renderCelestialAndBeam(p) {
    const eased = evalSweepBezier(p);

    const originXRatio = 1.04;
    const originYRatio = 1.04;
    const ox = width * originXRatio;
    const oy = height * originYRatio;
    const maxR = Math.hypot(width * originXRatio + 40, height * originYRatio + 40);
    const waveP = Math.max(0, Math.min(1, (eased - 0.02) / 0.96));
    const radiusPx = waveP * maxR;
    const refLen = Math.hypot(width, height) / Math.SQRT2;
    const radiusPct = (radiusPx / Math.max(1, refLen)) * 100;
    const clipCss =
      waveP >= 0.998
        ? 'none'
        : 'circle(' +
          radiusPct.toFixed(2) +
          '% at ' +
          originXRatio * 100 +
          '% ' +
          originYRatio * 100 +
          '%)';

    if (sweep.direction === 'to-night') {
      layerDay.style.zIndex = '1';
      layerDay.style.clipPath = 'none';
      layerNight.style.zIndex = '2';
      layerNight.style.clipPath = clipCss;
    } else {
      layerNight.style.zIndex = '1';
      layerNight.style.clipPath = 'none';
      layerDay.style.zIndex = '2';
      layerDay.style.clipPath = clipCss;
    }

    termCtx.clearRect(0, 0, width, height);
    if (waveP > 0.01 && waveP < 0.992) {
      const edgeAlpha = Math.sin(waveP * Math.PI) * 0.56;
      termCtx.save();
      termCtx.beginPath();
      termCtx.arc(ox, oy, radiusPx, 0, Math.PI * 2);
      termCtx.lineWidth = Math.max(22, width * 0.032);
      termCtx.strokeStyle =
        sweep.direction === 'to-day'
          ? 'rgba(255, 224, 148, ' + edgeAlpha.toFixed(3) + ')'
          : 'rgba(122, 174, 255, ' + edgeAlpha.toFixed(3) + ')';
      termCtx.filter = 'blur(18px)';
      termCtx.stroke();

      termCtx.beginPath();
      termCtx.arc(ox, oy, radiusPx, 0, Math.PI * 2);
      termCtx.lineWidth = 3;
      termCtx.strokeStyle =
        sweep.direction === 'to-day'
          ? 'rgba(255, 248, 214, ' + (edgeAlpha * 0.85).toFixed(3) + ')'
          : 'rgba(196, 222, 255, ' + (edgeAlpha * 0.72).toFixed(3) + ')';
      termCtx.filter = 'blur(3px)';
      termCtx.stroke();
      termCtx.restore();
    }

    const rest = { x: jTarget.x, y: jTarget.y };
    const eastRiseStart = {
      x: Math.min(width * 0.96, jTarget.x + width * 0.34),
      y: height * 0.92,
    };
    const eastRiseCtrl = {
      x: jTarget.x + width * 0.22,
      y: Math.max(24, jTarget.y - height * 0.24),
    };

    const westSetEnd = {
      x: Math.max(width * 0.06, jTarget.x - width * 0.42),
      y: height * 0.95,
    };
    const westSetCtrl = {
      x: jTarget.x - width * 0.24,
      y: Math.max(24, jTarget.y - height * 0.2),
    };

    const incomingPos = quadArc(eastRiseStart, eastRiseCtrl, rest, eased);
    const outgoingPos = quadArc(rest, westSetCtrl, westSetEnd, eased);

    const incomingAlpha = Math.max(0, Math.min(1, eased * 1.45));
    const outgoingAlpha = Math.max(0, Math.min(1, 1 - Math.pow(eased, 1.35) * 1.18));
    const incomingScale = 0.72 + 0.32 * eased;
    const outgoingScale = 1.04 - 0.34 * eased;
    const incomingRot = (1 - eased) * -28;
    const outgoingRot = eased * -32;

    const moonSize = jTarget.size * 1.06;
    const sunSize = jTarget.size * 1.18;

    if (sweep.direction === 'to-night') {
      placeOrb(moonBody, incomingPos.x, incomingPos.y, moonSize, incomingScale, incomingRot, incomingAlpha);
      placeOrb(sunBody, outgoingPos.x, outgoingPos.y, sunSize, outgoingScale, outgoingRot, outgoingAlpha);
    } else {
      placeOrb(sunBody, incomingPos.x, incomingPos.y, sunSize, incomingScale, incomingRot, incomingAlpha);
      placeOrb(moonBody, outgoingPos.x, outgoingPos.y, moonSize, outgoingScale, outgoingRot, outgoingAlpha);
    }
  }

  /* ------------------------------------------------------------------------
     Sizing, grass measuring, entities
     --------------------------------------------------------------------- */

  function measureTufts() {
    const sRect = stage.getBoundingClientRect();
    for (let i = 0; i < tuftPhysics.length; i++) {
      const t = tuftPhysics[i];
      const r = t.el.getBoundingClientRect();
      t.cx = r.left - sRect.left + r.width / 2;
      t.cy = r.top - sRect.top + r.height * 0.55;
      t.radius = Math.max(85, r.width * 0.72);
    }
  }

  function resizeAll() {
    const rect = stage.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    termCanvas.width = Math.round(width * dpr);
    termCanvas.height = Math.round(height * dpr);
    termCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    measureJAnchor();
    measureTufts();
    renderCelestialAndBeam(sweep.progress);
  }

  function createFirefly(index) {
    const homeX = Math.random() * width;
    const homeY = height * (0.2 + Math.random() * 0.72);
    const depth = 0.68 + Math.random() * 0.58;
    return {
      x: homeX,
      y: homeY,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.5,
      homeX,
      homeY,
      size: 26 * depth,
      facing: Math.random() > 0.5 ? 1 : -1,
      wingPhase: Math.random() * 4,
      wingSpeed: 0.22 + Math.random() * 0.14,
      glowPhase: Math.random() * Math.PI * 2,
      glowSpeed: 1.5 + Math.random() * 2.0,
      orbitAngle: (index / FIREFLY_COUNT) * Math.PI * 2 + Math.random() * 0.7,
      orbitRadius: 24 + Math.random() * 68,
      orbitSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.85 + Math.random() * 1.25),
      wanderAngle: Math.random() * Math.PI * 2,
      startledUntil: 0,
      excitement: 0,
    };
  }

  function createPollen() {
    return {
      x: Math.random() * width,
      y: height * (0.15 + Math.random() * 0.82),
      vx: 0.18 + Math.random() * 0.28,
      vy: (Math.random() - 0.5) * 0.18,
      r: 1.0 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function initEntities() {
    fireflies.length = 0;
    pollenMotes.length = 0;
    for (let i = 0; i < FIREFLY_COUNT; i++) fireflies.push(createFirefly(i));
    for (let i = 0; i < POLLEN_COUNT; i++) pollenMotes.push(createPollen());
  }

  function triggerScatter(cx, cy) {
    const now = performance.now();
    ripples.push({
      x: cx,
      y: cy,
      radius: 10,
      maxRadius: Math.min(width, height) * 0.44,
      alpha: 0.58,
    });

    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies[i];
      const dx = f.x - cx;
      const dy = f.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const influenceRadius = 360;

      if (dist < influenceRadius) {
        const falloff = 1 - dist / influenceRadius;
        const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.55;
        const burst = (8.0 + Math.random() * 6.5) * (0.45 + falloff * 0.95);
        f.vx += Math.cos(angle) * burst;
        f.vy += Math.sin(angle) * burst - (1.4 + Math.random() * 1.6);
        f.startledUntil = now + 950 + Math.random() * 650;
        f.excitement = 1;
      }
    }

    for (let i = 0; i < tuftPhysics.length; i++) {
      const t = tuftPhysics[i];
      const dx = t.cx - cx;
      const dist = Math.hypot(dx, t.cy - cy);
      if (dist < 320) {
        const dir = dx >= 0 ? 1 : -1;
        t.vel += dir * (1 - dist / 320) * 5.2;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Pointer interactions
     --------------------------------------------------------------------- */

  function onPointerMove(e) {
    const rect = stage.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    pointer.vx = pointer.active ? Math.max(-36, Math.min(36, nx - pointer.x)) : 0;
    pointer.prevX = pointer.x;
    pointer.x = nx;
    pointer.y = ny;
    pointer.active = true;
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  function onPointerDown(e) {
    if (e.target && e.target.closest && e.target.closest('.orbiting-body')) return;
    const rect = stage.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    pointer.x = cx;
    pointer.y = cy;
    pointer.active = true;
    triggerScatter(cx, cy);
  }

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('pointerdown', onPointerDown);

  function onResize() {
    const oldW = width || 1;
    const oldH = height || 1;
    resizeAll();
    for (let i = 0; i < fireflies.length; i++) {
      fireflies[i].x = (fireflies[i].x / oldW) * width;
      fireflies[i].y = (fireflies[i].y / oldH) * height;
      fireflies[i].homeX = (fireflies[i].homeX / oldW) * width;
      fireflies[i].homeY = (fireflies[i].homeY / oldH) * height;
    }
  }
  window.addEventListener('resize', onResize);

  /* ------------------------------------------------------------------------
     Frame loop
     --------------------------------------------------------------------- */

  function drawFireflies(now, dt, isDark, spriteReady, frameW, frameH) {
    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies[i];
      const isStartled = now < f.startledUntil;

      f.glowPhase += 0.034 * f.glowSpeed * dt;
      f.wanderAngle += (Math.random() - 0.5) * 0.16 * dt;
      f.orbitAngle += 0.026 * f.orbitSpeed * dt;

      f.vx += Math.cos(f.wanderAngle) * 0.044 * dt;
      f.vy += Math.sin(f.wanderAngle) * 0.036 * dt;

      let attracted = false;
      if (pointer.active && !isStartled) {
        const dx = pointer.x - f.x;
        const dy = pointer.y - f.y;
        const dist = Math.hypot(dx, dy);
        const attractRadius = 310;

        if (dist < attractRadius) {
          attracted = true;
          const tx = pointer.x + Math.cos(f.orbitAngle) * f.orbitRadius;
          const ty = pointer.y + Math.sin(f.orbitAngle) * (f.orbitRadius * 0.78);
          const pull = (1 - dist / attractRadius) * 0.048 + 0.015;
          f.vx += (tx - f.x) * pull * 0.12 * dt;
          f.vy += (ty - f.y) * pull * 0.12 * dt;
          f.excitement = Math.min(1, f.excitement + 0.055 * dt);
        }
      }

      if (!attracted) {
        f.vx += (f.homeX - f.x) * 0.00055 * dt;
        f.vy += (f.homeY - f.y) * 0.00075 * dt;
        f.excitement = Math.max(0, f.excitement - 0.025 * dt);
      }

      const drag = isStartled ? 0.946 : 0.962;
      f.vx *= Math.pow(drag, dt);
      f.vy *= Math.pow(drag, dt);

      const speed = Math.hypot(f.vx, f.vy);
      const maxSpeed = isStartled ? 12.0 : 3.4;
      if (speed > maxSpeed) {
        f.vx = (f.vx / speed) * maxSpeed;
        f.vy = (f.vy / speed) * maxSpeed;
      }

      f.x += f.vx * dt;
      f.y += f.vy * dt;

      if (Math.abs(f.vx) > 0.14) f.facing = f.vx > 0 ? 1 : -1;

      const flapBoost = 1 + Math.min(1.6, speed * 0.28) + f.excitement * 0.55;
      f.wingPhase = (f.wingPhase + f.wingSpeed * flapBoost * dt) % 4;
      const frameIdx = Math.floor(f.wingPhase);

      const pad = 18;
      if (f.x < -pad) f.x = width + pad;
      if (f.x > width + pad) f.x = -pad;
      if (f.y < pad) {
        f.y = pad;
        f.vy = Math.abs(f.vy) * 0.6;
      }
      if (f.y > height - 10) {
        f.y = height - 10;
        f.vy = -Math.abs(f.vy) * 0.6;
      }

      const pulse = 0.5 + 0.5 * Math.sin(f.glowPhase);
      const glowAlpha = (isDark ? 0.42 : 0.22) + pulse * (isDark ? 0.46 : 0.24) + f.excitement * 0.22;
      const tailOffsetX = -f.facing * f.size * 0.24;
      const tailOffsetY = f.size * 0.18;
      const glowR = f.size * (isDark ? 0.62 + pulse * 0.34 + f.excitement * 0.22 : 0.44 + pulse * 0.18);

      ctx.save();
      ctx.translate(f.x, f.y);

      const grad = ctx.createRadialGradient(tailOffsetX, tailOffsetY, 0, tailOffsetX, tailOffsetY, glowR);
      grad.addColorStop(0, 'rgba(255, 248, 206, ' + Math.min(1, glowAlpha).toFixed(3) + ')');
      grad.addColorStop(0.4, 'rgba(253, 208, 102, ' + (glowAlpha * 0.48).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(223, 176, 116, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(tailOffsetX, tailOffsetY, glowR, 0, Math.PI * 2);
      ctx.fill();

      const tilt = Math.max(-0.34, Math.min(0.34, f.vy * 0.08)) * f.facing;
      ctx.rotate(tilt);
      ctx.scale(f.facing === 1 ? -1 : 1, 1);
      ctx.globalAlpha = isDark ? 0.96 : 0.88;

      if (spriteReady) {
        ctx.drawImage(
          spriteImg,
          frameIdx * frameW,
          0,
          frameW,
          frameH,
          -f.size / 2,
          -f.size / 2,
          f.size,
          f.size
        );
      }

      ctx.restore();
    }
  }

  function drawFrame(now, dt) {
    // Interactive grass & wildflower spring physics
    const windTime = now * 0.0012;
    for (let i = 0; i < tuftPhysics.length; i++) {
      const t = tuftPhysics[i];
      const windTarget =
        Math.sin(windTime + t.phase) * t.swayAmp + Math.sin(windTime * 0.55 + t.phase * 1.7) * 0.65;
      let push = 0;

      if (pointer.active) {
        const dx = t.cx - pointer.x;
        const dy = t.cy - pointer.y;
        const dist = Math.hypot(dx, dy);
        const reach = t.radius + 55;
        if (dist < reach) {
          const proximity = 1 - dist / reach;
          const partDir = dx >= 0 ? 1 : -1;
          push = pointer.vx * proximity * 0.24 + partDir * proximity * 1.15;
        }
      }

      const accel = (windTarget - t.angle) * t.stiffness + push * 0.18;
      t.vel = (t.vel + accel * dt) * Math.pow(t.damping, dt);
      t.angle = Math.max(-22, Math.min(22, t.angle + t.vel * dt));
      t.el.style.transform = 'rotate(' + t.angle.toFixed(2) + 'deg)';
    }
    pointer.vx *= Math.pow(0.78, dt);

    if (sweep.active) {
      const elapsed = now - sweep.startTime;
      sweep.progress = Math.min(1, elapsed / SWEEP_DURATION);
      renderCelestialAndBeam(sweep.progress);
      if (sweep.progress >= 1) sweep.active = false;
    }

    ctx.clearRect(0, 0, width, height);
    const isDark = currentTheme === 'dark';

    for (let r = ripples.length - 1; r >= 0; r--) {
      const rip = ripples[r];
      rip.radius += (rip.maxRadius - rip.radius) * 0.08 * dt + 2.2 * dt;
      rip.alpha *= Math.pow(0.91, dt);
      if (rip.alpha < 0.015) {
        ripples.splice(r, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
      ctx.strokeStyle = isDark
        ? 'rgba(253, 230, 138, ' + (rip.alpha * 0.55).toFixed(3) + ')'
        : 'rgba(255, 250, 224, ' + (rip.alpha * 0.72).toFixed(3) + ')';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    if (!isDark) {
      for (let m = 0; m < pollenMotes.length; m++) {
        const p = pollenMotes[m];
        p.phase += 0.03 * dt;
        p.x += p.vx * dt;
        p.y += (p.vy + Math.sin(p.phase) * 0.15) * dt;
        if (p.x > width + 10) p.x = -10;
        if (p.y < 10) p.y = height - 20;
        if (p.y > height - 10) p.y = 20;

        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.fillStyle = 'rgba(255, 252, 230, ' + a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const spriteReady = spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0;
    const frameW = spriteReady ? spriteImg.naturalWidth / 4 : 128;
    const frameH = spriteReady ? spriteImg.naturalHeight : 128;

    drawFireflies(now, dt, isDark, spriteReady, frameW, frameH);
  }

  function tick(now) {
    try {
      const dt = Math.min((now - lastTime) / 16.666, 2.4);
      lastTime = now;
      drawFrame(now, dt);
    } catch (err) {
      if (!warned) {
        warned = true;
        console.warn('[footerMeadow] frame error:', err);
      }
    }
    if (!destroyed && running) rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (destroyed || running || prefersReduced) return;
    running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  /* ------------------------------------------------------------------------
     Public API
     --------------------------------------------------------------------- */

  function setTheme(nextTheme, animate) {
    currentTheme = nextTheme === 'light' ? 'light' : 'dark';
    sweep.direction = currentTheme === 'dark' ? 'to-night' : 'to-day';

    if (animate && running && !prefersReduced) {
      sweep.startTime = performance.now();
      sweep.progress = 0;
      sweep.active = true;
    } else {
      sweep.progress = 1;
      sweep.active = false;
      renderCelestialAndBeam(1);
    }
  }

  // Off-screen pause keeps the footer from burning frames while the user reads.
  let observer = null;
  let inView = !observer;
  if (typeof IntersectionObserver === 'function' && !prefersReduced) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = Boolean(entry && entry.isIntersecting);
        if (inView && !document.hidden) {
          resizeAll();
          start();
        } else {
          stop();
        }
      },
      { rootMargin: '160px 0px' }
    );
    observer.observe(stage);
  }

  const onVisChange = () => {
    if (prefersReduced || destroyed) return;
    if (!document.hidden && inView) {
      resizeAll();
      start();
    } else {
      stop();
    }
  };
  document.addEventListener('visibilitychange', onVisChange);

  let fontsReadyThen = null;
  if (document.fonts && document.fonts.ready) {
    fontsReadyThen = () => {
      if (destroyed) return;
      measureJAnchor();
      renderCelestialAndBeam(sweep.progress);
    };
    document.fonts.ready.then(fontsReadyThen).catch(() => {});
  }

  resizeAll();
  initEntities();
  setTheme(currentTheme, false);

  // Reduced motion: paint one calm frame and let the static scene stand.
  if (prefersReduced) {
    drawFrame(performance.now(), 1);
  } else if (!observer) {
    start();
  }

  return {
    setTheme,
    destroy() {
      destroyed = true;
      stop();
      document.removeEventListener('visibilitychange', onVisChange);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', onResize);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('pointerdown', onPointerDown);
      fireflies.length = 0;
      pollenMotes.length = 0;
      ripples.length = 0;
    },
  };
}
