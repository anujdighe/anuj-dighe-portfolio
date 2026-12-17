import {
  isSoundEnabled,
  isPurrActive,
  ensureAudioCtx,
  startHoverPurr,
  stopHoverPurr,
  playMeow,
  playAngryHiss,
  playDizzyWarble,
  playShootingStarSound,
  playBirdChirp,
  updateBeeHum,
} from './audioEngine';

/**
 * Mounts the full interactive Hero Meadow stage:
 * - Living Atmosphere Canvas (stars, shooting stars, fireflies, sunlit pollen, daytime birds)
 * - 16-frame interactive Kuro cat state machine + autonomous Bee companion
 * - 21 real transparent botanical grass cutouts + East->West orbiting Sun & Moon
 * Returns clean lifecycle controls & destroy() for React StrictMode safety.
 */
export function mountHeroMeadow() {
  const htmlEl = document.documentElement;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bind live audio state helper for extracted routines
  let soundEnabled = isSoundEnabled();
  const syncSoundFlag = () => {
    soundEnabled = isSoundEnabled();
  };
  const soundSyncInterval = window.setInterval(syncSoundFlag, 250);

  // Track window/document listeners added during mount so destroy() cleans up 100%
  const origWinAdd = window.addEventListener.bind(window);
  const trackedWin = [];
  window.addEventListener = function (type, fn, opts) {
    trackedWin.push([type, fn, opts]);
    return origWinAdd(type, fn, opts);
  };

  const origDocAdd = document.addEventListener.bind(document);
  const trackedDoc = [];
  document.addEventListener = function (type, fn, opts) {
    trackedDoc.push([type, fn, opts]);
    return origDocAdd(type, fn, opts);
  };

  let audioUnlocked = true;
  // Shared with destroy(): the Kuro/Bee animation loop lives inside the try block below
  let kuroBeeRafId = null;
  let heroStageObserver = null;
  try {
// --- 3B. Living Meadow Atmosphere Canvas (Fireflies & Twinkling Stars / Sunlight Motes) ---
      const heroEl = document.getElementById('heroPlayground');
      const heroParallax = document.getElementById('heroParallax');
      const atmoCanvas = document.getElementById('meadowAtmosphere');
      const atmoCtx = atmoCanvas ? atmoCanvas.getContext('2d') : null;
      let atmoW = 0, atmoH = 0, atmoDpr = 1;
      let stars = [], fireflies = [], motes = [];
      let shootingStar = null;
      let nextShootAt = performance.now() + 4200;
      let birdFlock = null;
      let nextFlockAt = performance.now() + 3600;
      let pointerNormX = 0, pointerNormY = 0;
      let parallaxX = 0, parallaxY = 0;

      function initAtmosphere() {
        if (!atmoCanvas || !heroEl) return;
        atmoDpr = Math.min(2, window.devicePixelRatio || 1);
        atmoW = heroEl.clientWidth || 960;
        atmoH = heroEl.clientHeight || 600;
        atmoCanvas.width = Math.round(atmoW * atmoDpr);
        atmoCanvas.height = Math.round(atmoH * atmoDpr);

        stars = [];
        for (let i = 0; i < 38; i++) {
          stars.push({
            x: Math.random() * atmoW,
            y: Math.random() * atmoH * 0.56,
            r: 0.6 + Math.random() * 1.15,
            phase: Math.random() * Math.PI * 2,
            speed: 0.0008 + Math.random() * 0.0018,
            tint: Math.random() > 0.35 ? '245, 240, 228' : '196, 218, 255'
          });
        }

        fireflies = [];
        for (let i = 0; i < 16; i++) {
          fireflies.push({
            x: Math.random() * atmoW,
            y: atmoH * (0.64 + Math.random() * 0.32),
            r: 1.4 + Math.random() * 1.9,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.12,
            phase: Math.random() * Math.PI * 2,
            glowSpeed: 0.0014 + Math.random() * 0.0018
          });
        }

        motes = [];
        for (let i = 0; i < 20; i++) {
          motes.push({
            x: Math.random() * atmoW,
            y: Math.random() * atmoH * 0.92,
            r: 1.0 + Math.random() * 1.8,
            vx: 0.14 + Math.random() * 0.24,
            vy: -0.05 + (Math.random() - 0.5) * 0.14,
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      initAtmosphere();
      window.addEventListener('resize', initAtmosphere);

      let nightBlend = htmlEl.getAttribute('data-theme') === 'dark' ? 1 : 0;

      function renderAtmosphere(now) {
        // Smooth parallax update
        if (!prefersReducedMotion && heroParallax) {
          parallaxX += (pointerNormX * -10 - parallaxX) * 0.045;
          parallaxY += (pointerNormY * -6 - parallaxY) * 0.045;
          heroParallax.style.transform = 'translate3d(' + parallaxX.toFixed(2) + 'px,' + parallaxY.toFixed(2) + 'px,0)';
        }

        if (!atmoCtx || prefersReducedMotion) return;
        const targetBlend = htmlEl.getAttribute('data-theme') === 'dark' ? 1 : 0;
        nightBlend += (targetBlend - nightBlend) * 0.04;

        atmoCtx.setTransform(atmoDpr, 0, 0, atmoDpr, 0, 0);
        atmoCtx.clearRect(0, 0, atmoW, atmoH);

        // Night Layer: Twinkling stars, occasional shooting star, drifting warm fireflies
        if (nightBlend > 0.01) {
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(now * s.speed + s.phase));
            atmoCtx.fillStyle = 'rgba(' + s.tint + ',' + (tw * 0.78 * nightBlend).toFixed(3) + ')';
            atmoCtx.beginPath();
            atmoCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            atmoCtx.fill();
          }

          if (!shootingStar && now >= nextShootAt) {
            const goRight = Math.random() > 0.35;
            shootingStar = {
              x: goRight ? atmoW * (0.10 + Math.random() * 0.45) : atmoW * (0.45 + Math.random() * 0.42),
              y: atmoH * (0.05 + Math.random() * 0.22),
              vx: (goRight ? 1 : -1) * (7.2 + Math.random() * 2.8),
              vy: 2.0 + Math.random() * 1.2,
              life: 0,
              maxLife: 46
            };
            nextShootAt = now + 5500 + Math.random() * 5500;
            if (nightBlend > 0.55) playShootingStarSound();
          }
          if (shootingStar) {
            shootingStar.x += shootingStar.vx;
            shootingStar.y += shootingStar.vy;
            shootingStar.life++;
            const prog = shootingStar.life / shootingStar.maxLife;
            const alpha = Math.sin(prog * Math.PI) * 0.85 * nightBlend;
            const tailX = shootingStar.x - shootingStar.vx * 11;
            const tailY = shootingStar.y - shootingStar.vy * 11;
            const grad = atmoCtx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
            grad.addColorStop(0, 'rgba(255, 252, 240,' + alpha.toFixed(3) + ')');
            grad.addColorStop(0.35, 'rgba(220, 234, 255,' + (alpha * 0.45).toFixed(3) + ')');
            grad.addColorStop(1, 'rgba(220, 234, 255, 0)');
            atmoCtx.strokeStyle = grad;
            atmoCtx.lineWidth = 1.5;
            atmoCtx.beginPath();
            atmoCtx.moveTo(shootingStar.x, shootingStar.y);
            atmoCtx.lineTo(tailX, tailY);
            atmoCtx.stroke();
            atmoCtx.fillStyle = 'rgba(255, 252, 244,' + alpha.toFixed(3) + ')';
            atmoCtx.beginPath();
            atmoCtx.arc(shootingStar.x, shootingStar.y, 1.4, 0, Math.PI * 2);
            atmoCtx.fill();
            if (shootingStar.life >= shootingStar.maxLife) shootingStar = null;
          }

          for (let i = 0; i < fireflies.length; i++) {
            const f = fireflies[i];
            f.x += f.vx + Math.sin(now * 0.0007 + f.phase) * 0.14;
            f.y += f.vy + Math.cos(now * 0.0009 + f.phase) * 0.10;
            if (f.x < -12) f.x = atmoW + 12;
            if (f.x > atmoW + 12) f.x = -12;
            if (f.y < atmoH * 0.58) f.vy += 0.01;
            if (f.y > atmoH - 12) f.vy -= 0.01;
            f.vy *= 0.985;

            const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now * f.glowSpeed + f.phase));
            const a = pulse * 0.78 * nightBlend;
            const rad = f.r * 5.2;
            const g = atmoCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
            g.addColorStop(0, 'rgba(255, 224, 152,' + a.toFixed(3) + ')');
            g.addColorStop(0.4, 'rgba(232, 182, 102,' + (a * 0.35).toFixed(3) + ')');
            g.addColorStop(1, 'rgba(232, 182, 102, 0)');
            atmoCtx.fillStyle = g;
            atmoCtx.beginPath();
            atmoCtx.arc(f.x, f.y, rad, 0, Math.PI * 2);
            atmoCtx.fill();
          }
        }

        // Day Layer: Sunlit pollen motes + subtle distant birds gliding across clear sky
        const dayBlend = 1 - nightBlend;
        if (dayBlend > 0.01) {
          if (!birdFlock && now >= nextFlockAt) {
            const dir = Math.random() > 0.45 ? 1 : -1;
            const count = 3 + Math.floor(Math.random() * 3);
            const baseY = atmoH * (0.11 + Math.random() * 0.20);
            const birds = [];
            for (let b = 0; b < count; b++) {
              birds.push({
                ox: -b * (14 + Math.random() * 10) * dir,
                oy: (b % 2 === 0 ? -1 : 1) * (4 + b * 3.5),
                wingSpan: 4.5 + Math.random() * 2.2,
                flapPhase: Math.random() * Math.PI * 2,
                flapSpeed: 0.008 + Math.random() * 0.003
              });
            }
            birdFlock = {
              x: dir === 1 ? -40 : atmoW + 40,
              y: baseY,
              vx: dir * (0.65 + Math.random() * 0.35),
              vy: (Math.random() - 0.5) * 0.08,
              dir: dir,
              birds: birds
            };
            nextFlockAt = now + 8500 + Math.random() * 6500;
            if (dayBlend > 0.55) playBirdChirp();
          }
          if (birdFlock) {
            birdFlock.x += birdFlock.vx;
            birdFlock.y += birdFlock.vy;
            const edgeDist = Math.min(birdFlock.x + 30, atmoW + 30 - birdFlock.x);
            const edgeFade = Math.max(0, Math.min(1, edgeDist / 90));
            atmoCtx.strokeStyle = 'rgba(26, 36, 48,' + (0.42 * edgeFade * dayBlend).toFixed(3) + ')';
            atmoCtx.lineWidth = 1.15;
            atmoCtx.lineCap = 'round';
            for (let b = 0; b < birdFlock.birds.length; b++) {
              const bd = birdFlock.birds[b];
              const bx = birdFlock.x + bd.ox;
              const by = birdFlock.y + bd.oy + Math.sin(now * 0.002 + bd.flapPhase) * 2.2;
              const flap = Math.sin(now * bd.flapSpeed + bd.flapPhase) * (bd.wingSpan * 0.55);
              atmoCtx.beginPath();
              atmoCtx.moveTo(bx - bd.wingSpan, by - flap);
              atmoCtx.quadraticCurveTo(bx - bd.wingSpan * 0.45, by - bd.wingSpan * 0.35 - flap * 0.4, bx, by);
              atmoCtx.quadraticCurveTo(bx + bd.wingSpan * 0.45, by - bd.wingSpan * 0.35 - flap * 0.4, bx + bd.wingSpan, by - flap);
              atmoCtx.stroke();
            }
            if ((birdFlock.dir === 1 && birdFlock.x > atmoW + 100) || (birdFlock.dir === -1 && birdFlock.x < -100)) {
              birdFlock = null;
            }
          }

          for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            m.x += m.vx;
            m.y += m.vy + Math.sin(now * 0.001 + m.phase) * 0.14;
            if (m.x > atmoW + 12) {
              m.x = -10;
              m.y = Math.random() * atmoH * 0.92;
            }
            if (m.y < -10) m.y = atmoH * 0.9;
            if (m.y > atmoH) m.y = 10;
            const shimmer = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.0015 + m.phase));
            const a = shimmer * 0.52 * dayBlend;
            const rad = m.r * 3.4;
            const g = atmoCtx.createRadialGradient(m.x, m.y, 0, m.x, m.y, rad);
            g.addColorStop(0, 'rgba(255, 253, 240,' + a.toFixed(3) + ')');
            g.addColorStop(1, 'rgba(255, 253, 240, 0)');
            atmoCtx.fillStyle = g;
            atmoCtx.beginPath();
            atmoCtx.arc(m.x, m.y, rad, 0, Math.PI * 2);
            atmoCtx.fill();
          }
        }
      }

      // --- 4. Hero Meadow Cat Playground ("Kuro") ---
      const FRAME_W = 76;
      const kuroWrap = document.getElementById('roamingKuro');
      const kuroSprite = document.getElementById('kuroSprite');
      const kuroShadow = document.getElementById('kuroShadow');
      const kuroBtn = document.getElementById('kuroBtn');
      const kuroBubble = document.getElementById('kuroBubble');
      const sparkLayer = document.getElementById('sparkLayer');

      let catX = Math.max(80, heroEl.clientWidth * 0.72);
      let catGrassY = 18;
      let targetX = catX;
      let targetGrassY = catGrassY;
      let velX = 0;
      let facing = -1;
      let hoveringCat = false;
      let cursorInHero = false;
      let lastPointerTime = 0;
      let nextWanderAt = performance.now() + 3600;
      let jumpStart = 0;
      let jumpDur = 460;
      let blinkUntil = 0;
      let nextBlinkAt = performance.now() + 2400;
      let bubbleTimer = null;
      let petCount = 0;
      let recentTapTimes = [];
      let angryUntil = 0;
      let dizzyUntil = 0;
      let wasLocked = false;

      // Meadow Bee Companion state
      const beeWrap = document.getElementById('meadowBee');
      const beeSprite = document.getElementById('beeSprite');
      let beeX = Math.max(90, heroEl.clientWidth * 0.32);
      let beeY = Math.max(320, heroEl.clientHeight * 0.82);
      let beeVx = 0.6;
      let beeVy = -0.2;
      let beeTargetX = beeX + 120;
      let beeTargetY = beeY - 30;
      let beeFacing = 1;
      let nextBeeGoalAt = performance.now() + 2400;
      let ptrHeroX = -999;
      let ptrHeroY = -999;

      // Hero climbing landmark (button dock ONLY)
      const heroActionsEl = heroEl.querySelector('.hero-actions');

      // Kuro realistic cat play-hunting, button-climbing, sleeping & click-drag pull state machine:
      // 'idle' | 'stalk' | 'crouch' | 'pounce' | 'swat'
      // | 'climbApproach' | 'climbPrep' | 'climbLeap' | 'climbCling' | 'climbPullUp'
      // | 'roamButtons' | 'sleepButtons' | 'awakeButtons'
      // | 'dragging' | 'falling' | 'sulkWalk' | 'sulkCorner'
      let playPhase = 'idle';
      let playPhaseUntil = 0;
      let pounceStartAt = 0;
      let pounceDur = 580;
      let pounceFromX = 0;
      let pounceToX = 0;
      let pounceFromY = 18;
      let pounceToY = 18;
      let missedBeeTries = 0;
      let sulkUntil = 0;
      let nextHuntAt = performance.now() + 1800;
      let nextZzzAt = 0;
      let zzzStep = 0;
      let climbSide = -1; // -1 = left edge of button dock, 1 = right edge

      // Click-and-drag state for pulling Kuro off the buttons
      let dragPointerId = null;
      let dragStartClientX = 0;
      let dragStartClientY = 0;
      let didDragKuro = false;

      function getButtonDockBounds() {
        if (!heroActionsEl) return null;
        const hRect = heroEl.getBoundingClientRect();
        const eRect = heroActionsEl.getBoundingClientRect();
        const surfaceY = Math.max(24, hRect.bottom - eRect.top - 5);
        const minX = Math.max(16, eRect.left - hRect.left - 6);
        const maxX = Math.min(hRect.width - 84, eRect.right - hRect.left - 70);
        return {
          y: surfaceY,
          minX: minX,
          maxX: Math.max(minX + 12, maxX),
          midX: (minX + Math.max(minX + 12, maxX)) * 0.5,
          leftApproachX: Math.max(12, eRect.left - hRect.left - 58),
          rightApproachX: Math.min(hRect.width - 84, eRect.right - hRect.left - 14)
        };
      }

      function spawnZzz() {
        const glyphs = ['z', 'z', 'Z'];
        const sizes = ['10px', '12px', '14px'];
        const g = document.createElement('span');
        g.className = 'zzz-glyph';
        g.textContent = glyphs[zzzStep % 3];
        g.style.fontSize = sizes[zzzStep % 3];
        g.style.left = (42 + (zzzStep % 2) * 6) + 'px';
        g.style.top = '16px';
        zzzStep++;
        sparkLayer.appendChild(g);
        setTimeout(function () { g.remove(); }, 2150);
      }

      function startLeap(now, toX, toY, dur, nextPhase) {
        pounceStartAt = now;
        pounceDur = dur || 580;
        pounceFromX = catX;
        pounceToX = toX;
        pounceFromY = catGrassY;
        pounceToY = toY;
        playPhase = nextPhase;
        facing = toX >= catX ? 1 : -1;
      }

      function isOnButtonSurface() {
        return playPhase === 'roamButtons' || playPhase === 'sleepButtons' || playPhase === 'awakeButtons';
      }

      function dropKuroToSulk(now) {
        stopHoverPurr();
        playAngryHiss();
        clearTimeout(bubbleTimer);
        kuroBubble.textContent = 'hey! you pulled me off!';
        kuroWrap.classList.add('is-talking');
        spawnSparks(true);
        startLeap(now, Math.max(36, Math.min((heroEl.clientWidth || 960) - 96, catX)), 16, 460, 'falling');
        missedBeeTries = 0;
        wasLocked = true;
      }

      // Cursor shake (left-right) & circular spin detector for Kuro's dizzy reaction
      let prevPtrX = null;
      let prevPtrY = null;
      let lastMoveDirX = 0;
      let dirOriginX = 0;
      let reversalTimes = [];
      let spinAngleAccum = 0;
      let spinLastAngle = null;
      let spinWindowStart = 0;

      function getQuip(isClick) {
        const isDark = htmlEl.getAttribute('data-theme') === 'dark';
        const dayLines = ['purr... warm grass', 'kuro likes pets', 'chasing a breeze', 'purr... sunny sky'];
        const nightLines = ['purr... watching stars', 'kuro likes pets', 'cool moonlight', 'chasing fireflies'];
        const pool = isDark ? nightLines : dayLines;
        return pool[(petCount + (isClick ? 0 : 1)) % pool.length];
      }

      function setFrame(idx) {
        kuroSprite.style.backgroundPosition = (-idx * FRAME_W) + 'px 0px';
      }

      function spawnSparks(isAngry) {
        const pts = isAngry
          ? [
              { dx: '-22px', dy: '-24px', left: '18px', top: '10px' },
              { dx: '22px', dy: '-26px', left: '42px', top: '10px' },
              { dx: '-10px', dy: '-38px', left: '26px', top: '6px' },
              { dx: '12px', dy: '-36px', left: '36px', top: '6px' }
            ]
          : [
              { dx: '-18px', dy: '-26px', left: '22px', top: '14px' },
              { dx: '20px', dy: '-30px', left: '38px', top: '12px' },
              { dx: '0px', dy: '-38px', left: '30px', top: '8px' }
            ];
        pts.forEach(function (p) {
          const s = document.createElement('span');
          s.className = isAngry ? 'pixel-spark is-angry' : 'pixel-spark';
          s.style.left = p.left;
          s.style.top = p.top;
          s.style.setProperty('--dx', p.dx);
          s.style.setProperty('--dy', p.dy);
          sparkLayer.appendChild(s);
          setTimeout(function () { s.remove(); }, 820);
        });
      }

      let lastBubbleMsg = '';
      let lastBubbleW = 0;
      let lastBubbleShift = null;

      function updateBubbleClamp(catPosX) {
        if (!kuroBubble || !kuroWrap.classList.contains('is-talking')) return;
        const msg = kuroBubble.textContent || '';
        if (msg !== lastBubbleMsg || !lastBubbleW) {
          lastBubbleMsg = msg;
          lastBubbleW = kuroBubble.offsetWidth || 0;
        }
        const heroW = heroEl.clientWidth;
        if (!heroW || !lastBubbleW) return;
        const pad = 12;
        const halfW = lastBubbleW * 0.5;
        const centerX = catPosX + 38;
        const minCenter = pad + halfW;
        const maxCenter = Math.max(minCenter, heroW - pad - halfW);
        const clampedCenter = Math.max(minCenter, Math.min(maxCenter, centerX));
        const shift = Math.round((clampedCenter - centerX) * 10) / 10;
        if (shift !== lastBubbleShift) {
          lastBubbleShift = shift;
          kuroBubble.style.setProperty('--bubble-shift-x', shift + 'px');
        }
      }

      function kuroSay(msg, triggerHop, isAngry) {
        if (msg) kuroBubble.textContent = msg;
        kuroWrap.classList.add('is-talking');
        if (triggerHop !== false) {
          jumpStart = performance.now();
          spawnSparks(Boolean(isAngry));
        }
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(function () {
          const now = performance.now();
          if (!hoveringCat && now >= angryUntil && now >= dizzyUntil) {
            kuroWrap.classList.remove('is-talking');
          }
        }, 2100);
      }

      function triggerAngry(now) {
        const angryLines = ['hiss... too many pokes!', 'kuro is grumpy!', 'give me space!'];
        stopHoverPurr();
        angryUntil = now + 4500;
        dizzyUntil = 0;
        wasLocked = true;
        targetX = catX;
        velX = 0;
        recentTapTimes = [];
        playAngryHiss();
        clearTimeout(bubbleTimer);
        kuroBubble.textContent = angryLines[petCount % angryLines.length];
        kuroWrap.classList.add('is-talking');
        jumpStart = now;
        spawnSparks(true);
      }

      function triggerDizzy(now) {
        if (now < dizzyUntil || now < angryUntil) return;
        const dizzyLines = ['kuro is dizzy...', 'whoa, too fast...', 'stars are spinning...'];
        stopHoverPurr();
        dizzyUntil = now + 4500;
        angryUntil = 0;
        wasLocked = true;
        targetX = catX;
        velX = 0;
        reversalTimes = [];
        spinAngleAccum = 0;
        spinLastAngle = null;
        playDizzyWarble();
        clearTimeout(bubbleTimer);
        kuroBubble.textContent = dizzyLines[Math.floor(Math.random() * dizzyLines.length)];
        kuroWrap.classList.add('is-talking');
      }

      let touchHoldTimer = null;
      let touchDraggingMeadow = false;
      let touchStartX = 0;
      let touchStartY = 0;

      function spawnMeadowTapRipple(relX, relY) {
        const rip = document.createElement('span');
        rip.className = 'meadow-tap-ripple';
        rip.style.left = relX.toFixed(1) + 'px';
        rip.style.top = relY.toFixed(1) + 'px';
        heroEl.appendChild(rip);
        setTimeout(function () { rip.remove(); }, 650);
      }

      heroEl && heroEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'touch') return;
        touchStartX = e.clientX;
        touchStartY = e.clientY;
        touchDraggingMeadow = false;
        // Ignore taps on buttons/links or directly on Kuro (Kuro has its own tap/hold handler)
        if (e.target && e.target.closest && e.target.closest('button, a, #kuroCat')) return;
        const now = performance.now();
        const rect = heroEl.getBoundingClientRect();
        const relX = e.clientX - rect.left;
        const relY = e.clientY - rect.top;
        pointerNormX = (relX / Math.max(1, rect.width) - 0.5) * 2;
        pointerNormY = (relY / Math.max(1, rect.height) - 0.5) * 2;
        ptrHeroX = relX;
        ptrHeroY = relY;
        cursorInHero = true;
        lastPointerTime = now;
        spawnMeadowTapRipple(relX, relY);
        if (playPhase === 'stalk' || playPhase === 'crouch') {
          playPhase = 'idle';
        }
        const inSpecialPhase = playPhase === 'climbApproach' || playPhase === 'climbPrep' || playPhase === 'climbLeap' || playPhase === 'climbCling' || playPhase === 'climbPullUp' || playPhase === 'roamButtons' || playPhase === 'sleepButtons' || playPhase === 'awakeButtons' || playPhase === 'dragging' || playPhase === 'falling' || playPhase === 'sulkWalk' || playPhase === 'sulkCorner';
        if (!inSpecialPhase && now >= dizzyUntil && now >= angryUntil && now >= sulkUntil) {
          targetX = Math.max(20, Math.min(rect.width - 84, relX - 34));
          const depthRatio = 1 - Math.max(0, Math.min(1, relY / rect.height));
          targetGrassY = 10 + depthRatio * 24;
          nextWanderAt = now + 4500;
        }
      }, { passive: true });

      heroEl && heroEl.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') {
          const dx = e.clientX - touchStartX;
          const dy = e.clientY - touchStartY;
          if (dragPointerId === null) {
            if (!touchDraggingMeadow) {
              if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.1) {
                touchDraggingMeadow = true;
              } else {
                return;
              }
            }
          }
        }
        const now = performance.now();
        const rect = heroEl.getBoundingClientRect();
        const relX = e.clientX - rect.left;
        const relY = e.clientY - rect.top;
        pointerNormX = (relX / Math.max(1, rect.width) - 0.5) * 2;
        pointerNormY = (relY / Math.max(1, rect.height) - 0.5) * 2;
        ptrHeroX = relX;
        ptrHeroY = relY;
        cursorInHero = true;
        lastPointerTime = now;
        if (playPhase === 'stalk' || playPhase === 'crouch') {
          playPhase = 'idle';
        }
        // Handle active click-and-drag pulling Kuro off the buttons
        if (dragPointerId !== null) {
          const moved = Math.hypot(e.clientX - dragStartClientX, e.clientY - dragStartClientY);
          if (!didDragKuro && moved > 18 && isOnButtonSurface()) {
            didDragKuro = true;
            stopHoverPurr();
            playPhase = 'dragging';
            kuroBubble.textContent = 'mrrrow! put me down!';
            kuroWrap.classList.add('is-talking');
          }
          if (didDragKuro && playPhase === 'dragging') {
            catX = Math.max(12, Math.min(rect.width - 84, relX - 38));
            catGrassY = Math.max(16, Math.min(rect.height - 76, rect.height - relY - 32));
          }
        }

        // Detect rapid left-right shaking OR circular spinning to make Kuro dizzy
        if (prevPtrX !== null && now >= dizzyUntil && now >= angryUntil) {
          const mdx = relX - prevPtrX;
          const mdy = relY - prevPtrY;

          // 1) Left-right rapid back-and-forth reversals
          if (Math.abs(mdx) > 3) {
            const dir = mdx > 0 ? 1 : -1;
            if (lastMoveDirX === 0) {
              lastMoveDirX = dir;
              dirOriginX = prevPtrX;
            } else if (dir !== lastMoveDirX && Math.abs(relX - dirOriginX) > 26) {
              reversalTimes.push(now);
              lastMoveDirX = dir;
              dirOriginX = relX;
              reversalTimes = reversalTimes.filter(function (t) { return now - t < 1550; });
              if (reversalTimes.length >= 5) {
                triggerDizzy(now);
              }
            }
          }

          // 2) Circular spinning around the hero / Kuro
          const cx = rect.width * 0.5;
          const cy = rect.height * 0.55;
          const distFromCenter = Math.hypot(relX - cx, relY - cy);
          if (distFromCenter > 22 && Math.hypot(mdx, mdy) > 2) {
            const ang = Math.atan2(relY - cy, relX - cx);
            if (spinLastAngle !== null) {
              let delta = ang - spinLastAngle;
              if (delta > Math.PI) delta -= Math.PI * 2;
              if (delta < -Math.PI) delta += Math.PI * 2;
              if (now - spinWindowStart > 1900) {
                spinAngleAccum = 0;
                spinWindowStart = now;
              }
              spinAngleAccum += delta;
              if (Math.abs(spinAngleAccum) >= Math.PI * 3.6) {
                triggerDizzy(now);
              }
            } else {
              spinWindowStart = now;
            }
            spinLastAngle = ang;
          }
        }
        prevPtrX = relX;
        prevPtrY = relY;

        const inSpecialPhase = playPhase === 'climbApproach' || playPhase === 'climbPrep' || playPhase === 'climbLeap' || playPhase === 'climbCling' || playPhase === 'climbPullUp' || playPhase === 'roamButtons' || playPhase === 'sleepButtons' || playPhase === 'awakeButtons' || playPhase === 'dragging' || playPhase === 'falling' || playPhase === 'sulkWalk' || playPhase === 'sulkCorner';
        if (!hoveringCat && !inSpecialPhase && now >= dizzyUntil && now >= angryUntil && now >= sulkUntil) {
          const desired = relX - 32;
          const distToCat = desired - catX;
          if (Math.abs(distToCat) > 48) {
            const stopOffset = distToCat > 0 ? -36 : 36;
            targetX = Math.max(24, Math.min(rect.width - 88, desired + stopOffset));
            const depthRatio = 1 - Math.max(0, Math.min(1, relY / rect.height));
            targetGrassY = 10 + depthRatio * 26;
          }
        }
      }, { passive: true });

      heroEl && heroEl.addEventListener('pointerleave', function () {
        cursorInHero = false;
        pointerNormX = 0;
        pointerNormY = 0;
        ptrHeroX = -999;
        ptrHeroY = -999;
        nextHuntAt = performance.now() + 900;
        prevPtrX = null;
        prevPtrY = null;
        lastMoveDirX = 0;
        spinLastAngle = null;
        spinAngleAccum = 0;
        nextWanderAt = performance.now() + 2000;
      });

      kuroBtn && kuroBtn.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') {
          clearTimeout(touchHoldTimer);
          touchHoldTimer = setTimeout(function () {
            const now = performance.now();
            if (didDragKuro || now < angryUntil || now < dizzyUntil || now < sulkUntil || playPhase === 'falling' || playPhase === 'sulkWalk' || playPhase === 'sulkCorner') return;
            hoveringCat = true;
            targetX = catX;
            kuroBubble.textContent = 'purr...';
            kuroWrap.classList.add('is-talking');
            startHoverPurr(0.24);
          }, 220);
        }
        if (!isOnButtonSurface()) return;
        dragPointerId = e.pointerId;
        dragStartClientX = e.clientX;
        dragStartClientY = e.clientY;
        didDragKuro = false;
      });

      function endTouchOrDrag() {
        clearTimeout(touchHoldTimer);
        if (hoveringCat) {
          hoveringCat = false;
          if (playPhase !== 'sleepButtons') stopHoverPurr();
        }
        touchDraggingMeadow = false;
        if (dragPointerId === null) return;
        const wasDragging = didDragKuro;
        dragPointerId = null;
        if (wasDragging && playPhase === 'dragging') {
          dropKuroToSulk(performance.now());
          setTimeout(function () { didDragKuro = false; }, 60);
        }
      }
      window.addEventListener('pointerup', endTouchOrDrag);
      window.addEventListener('pointercancel', endTouchOrDrag);

      kuroBtn && kuroBtn.addEventListener('mouseenter', function () {
        const now = performance.now();
        hoveringCat = true;
        // Ignore hover petting during angry tantrum, dizzy spell, climbing, dragging, fall, or corner sulk
        if (now < angryUntil || now < dizzyUntil || now < sulkUntil || playPhase === 'falling' || playPhase === 'sulkWalk' || playPhase === 'sulkCorner' || playPhase === 'dragging' || playPhase === 'climbLeap' || playPhase === 'climbCling' || playPhase === 'climbPullUp') return;
        if (playPhase === 'sleepButtons') {
          kuroBubble.textContent = 'zzz... tap to wake';
          kuroWrap.classList.add('is-talking');
          return;
        }
        targetX = catX;
        kuroBubble.textContent = 'purr...';
        kuroWrap.classList.add('is-talking');
        startHoverPurr(0.22);
      });

      kuroBtn && kuroBtn.addEventListener('mouseleave', function () {
        const now = performance.now();
        hoveringCat = false;
        if (playPhase !== 'sleepButtons') stopHoverPurr();
        if (now >= angryUntil && now >= dizzyUntil && playPhase !== 'sulkCorner' && playPhase !== 'sulkWalk') {
          kuroWrap.classList.remove('is-talking');
        }
      });

      kuroBtn && kuroBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (didDragKuro) {
          didDragKuro = false;
          return;
        }
        const now = performance.now();

        // Completely ignore clicks while Kuro is angry, dizzy, falling, or sulking in the corner
        if (now < angryUntil || now < dizzyUntil || now < sulkUntil || playPhase === 'falling' || playPhase === 'sulkWalk' || playPhase === 'sulkCorner' || playPhase === 'dragging') return;

        // Tap while sleeping on the buttons -> wake Kuro up!
        if (playPhase === 'sleepButtons') {
          stopHoverPurr();
          playPhase = 'awakeButtons';
          playMeow(1.06);
          kuroSay('yawn... awake now!', true, false);
          if (hoveringCat) {
            setTimeout(function () {
              if (hoveringCat && playPhase === 'awakeButtons') startHoverPurr(0.22);
            }, 460);
          }
          return;
        }

        petCount++;
        recentTapTimes.push(now);
        recentTapTimes = recentTapTimes.filter(function (t) { return now - t < 6500; });

        if (recentTapTimes.length > 4) {
          triggerAngry(now);
        } else {
          playMeow();
          kuroSay(getQuip(true), true, false);
        }
      });

      let isHeroStageVisible = true;
      let wasHeroPaused = false;

      function tickMeadow(now) {
        if (!isHeroStageVisible || document.hidden) {
          kuroBeeRafId = null;
          wasHeroPaused = true;
          return;
        }
        if (wasHeroPaused) {
          wasHeroPaused = false;
          nightBlend = htmlEl.getAttribute('data-theme') === 'dark' ? 1 : 0;
        }
        try {
          renderAtmosphere(now);

          const isAngry = now < angryUntil;
          const isDizzy = !isAngry && now < dizzyUntil;
        const isSulking = playPhase === 'falling' || playPhase === 'sulkWalk' || playPhase === 'sulkCorner' || now < sulkUntil;
        const isLocked = isAngry || isDizzy || isSulking;
        kuroWrap.classList.toggle('is-angry', isAngry || playPhase === 'falling' || playPhase === 'sulkWalk');
        kuroWrap.classList.toggle('is-dizzy', isDizzy);
        kuroWrap.classList.toggle('is-sulking', playPhase === 'sulkCorner');
        kuroWrap.classList.toggle('is-on-buttons', isOnButtonSurface());
        kuroWrap.classList.toggle('is-dragging', playPhase === 'dragging');

        // Automatic clean recovery once the 4.5s tantrum or dizzy spell finishes
        if (wasLocked && !isLocked) {
          wasLocked = false;
          recentTapTimes = [];
          reversalTimes = [];
          spinAngleAccum = 0;
          if (hoveringCat) {
            kuroBubble.textContent = 'purr...';
            kuroWrap.classList.add('is-talking');
            startHoverPurr();
          } else {
            kuroWrap.classList.remove('is-talking');
          }
        }

        const heroW = heroEl.clientWidth || 960;
        const heroH = heroEl.clientHeight || 600;
        const maxW = Math.max(160, heroW - 88);

        // --- Meadow Bee organic random flight + flees cursor & Kuro ---
        const beeMinY = heroH * 0.74;
        const beeMaxY = heroH - 52;
        if (now >= nextBeeGoalAt) {
          beeTargetX = 48 + Math.random() * Math.max(120, heroW - 110);
          beeTargetY = beeMinY + Math.random() * Math.max(40, beeMaxY - beeMinY);
          nextBeeGoalAt = now + 2000 + Math.random() * 2600;
        }

        // Gentle steering toward random waypoint + organic sinusoidal flutter
        let bAx = (beeTargetX - beeX) * 0.0045 + Math.sin(now * 0.0023) * 0.09;
        let bAy = (beeTargetY - beeY) * 0.0055 + Math.cos(now * 0.0031) * 0.08;

        // Flee from user's cursor if arrow gets near the bee
        if (cursorInHero) {
          const cDx = beeX + 14 - ptrHeroX;
          const cDy = beeY + 14 - ptrHeroY;
          const cDist = Math.hypot(cDx, cDy);
          if (cDist < 125 && cDist > 0.1) {
            const push = ((125 - cDist) / 125) * 0.85;
            bAx += (cDx / cDist) * push;
            bAy += (cDy / cDist) * push;
            beeTargetX = Math.max(44, Math.min(heroW - 60, beeX + (cDx / cDist) * 180));
            beeTargetY = Math.max(beeMinY, Math.min(beeMaxY, beeY + (cDy / cDist) * 90));
            nextBeeGoalAt = now + 1400;
          }
        }

        // Flee playfully from Kuro when Kuro gets close or pounces
        const kuroCenterX = catX + 34;
        const kuroCenterY = heroH - catGrassY - 30;
        const kDx = beeX + 14 - kuroCenterX;
        const kDy = beeY + 14 - kuroCenterY;
        const kDist = Math.hypot(kDx, kDy);
        const fleeRad = playPhase === 'pounce' ? 115 : 74;
        if (kDist < fleeRad && kDist > 0.1) {
          const kPush = ((fleeRad - kDist) / fleeRad) * 0.72;
          bAx += (kDx / kDist) * kPush;
          bAy += (kDy / kDist) * kPush - 0.22;
          beeTargetX = Math.max(44, Math.min(heroW - 60, beeX + (kDx >= 0 ? 1 : -1) * (130 + Math.random() * 110)));
          beeTargetY = Math.max(beeMinY, Math.min(beeMaxY - 18, beeMinY + Math.random() * 75));
          nextBeeGoalAt = now + 1700;
        }

        beeVx = (beeVx + bAx) * 0.92;
        beeVy = (beeVy + bAy) * 0.90;
        const beeSpd = Math.hypot(beeVx, beeVy);
        if (beeSpd > 3.6) {
          beeVx = (beeVx / beeSpd) * 3.6;
          beeVy = (beeVy / beeSpd) * 3.6;
        }
        beeX = Math.max(24, Math.min(heroW - 48, beeX + beeVx));
        beeY = Math.max(beeMinY - 14, Math.min(beeMaxY, beeY + beeVy));
        if (Math.abs(beeVx) > 0.22) beeFacing = beeVx > 0 ? 1 : -1;

        const beeCursorDist = cursorInHero ? Math.hypot(beeX + 14 - ptrHeroX, beeY + 14 - ptrHeroY) : 999;
        const heroRect = heroEl.getBoundingClientRect();
        const heroInView = heroRect.bottom > 40 && heroRect.top < window.innerHeight;
        updateBeeHum(beeSpd, beeCursorDist, heroInView);

        if (beeWrap && beeSprite) {
          const flutterY = Math.sin(now * 0.022) * 2.5;
          beeWrap.style.transform = 'translate3d(' + beeX.toFixed(1) + 'px,' + (beeY + flutterY).toFixed(1) + 'px,0)';
          const beeFrame = Math.floor(now / 72) % 4;
          beeSprite.style.backgroundPosition = (-beeFrame * 28) + 'px 0px';
          beeSprite.style.transform = 'scaleX(' + beeFacing + ')';
        }

        // --- Kuro autonomous Bee-Play, Realistic Button-Dock Climbing, Sleeping & Click-Drag Sulking ---
        const cursorActive = cursorInHero && (now - lastPointerTime < 3400);
        const isLeapingPhase = playPhase === 'pounce' || playPhase === 'climbLeap' || playPhase === 'climbPullUp' || playPhase === 'falling';
        const isClimbingPhase = playPhase === 'climbPrep' || playPhase === 'climbLeap' || playPhase === 'climbCling' || playPhase === 'climbPullUp';
        const isPerchedPhase = playPhase === 'roamButtons' || playPhase === 'sleepButtons' || playPhase === 'awakeButtons';

        if (playPhase === 'dragging') {
          velX = 0;
        } else if (playPhase === 'falling') {
          const fT = Math.min(1, (now - pounceStartAt) / pounceDur);
          const easeFall = fT * fT;
          catX = pounceFromX + (pounceToX - pounceFromX) * fT;
          catGrassY = pounceFromY + (pounceToY - pounceFromY) * easeFall;
          if (fT >= 1) {
            playPhase = 'sulkWalk';
            targetX = 24;
            targetGrassY = 14;
            kuroBubble.textContent = 'hmph... going to the corner';
            kuroWrap.classList.add('is-talking');
          }
        } else if (playPhase === 'sulkWalk') {
          targetX = 24;
          targetGrassY = 14;
          if (Math.abs(catX - 24) < 8) {
            playPhase = 'sulkCorner';
            sulkUntil = now + 5200;
            velX = 0;
            kuroBubble.textContent = 'kuro is mad & sad...';
            kuroWrap.classList.add('is-talking');
          }
        } else if (playPhase === 'sulkCorner') {
          velX = 0;
          catX = 24;
          catGrassY = 14;
          if (now >= sulkUntil) {
            playPhase = 'idle';
            sulkUntil = 0;
            nextHuntAt = now + 2400;
            kuroSay('okay... i forgive you', false, false);
          }
        } else if (playPhase === 'climbApproach') {
          const b = getButtonDockBounds();
          if (!b) {
            playPhase = 'idle';
          } else {
            const goalX = climbSide < 0 ? b.leftApproachX : b.rightApproachX;
            targetX = goalX;
            targetGrassY = 26;
            if (Math.abs(catX - goalX) < 12) {
              // Arrived right beside the button dock -> scoot & crouch to gauge the climb!
              playPhase = 'climbPrep';
              playPhaseUntil = now + 720;
              facing = climbSide < 0 ? 1 : -1;
              targetX = catX;
              velX = 0;
            }
          }
        } else if (playPhase === 'climbPrep') {
          facing = climbSide < 0 ? 1 : -1;
          if (now >= playPhaseUntil) {
            const b = getButtonDockBounds();
            if (b) {
              const ledgeX = climbSide < 0 ? (b.minX - 22) : (b.maxX + 20);
              const clingY = Math.max(24, b.y - 34);
              startLeap(now, ledgeX, clingY, 340, 'climbLeap');
            } else {
              playPhase = 'idle';
            }
          }
        } else if (playPhase === 'climbLeap') {
          const jT = Math.min(1, (now - pounceStartAt) / pounceDur);
          const easeJ = 1 - Math.pow(1 - jT, 2);
          catX = pounceFromX + (pounceToX - pounceFromX) * easeJ;
          catGrassY = pounceFromY + (pounceToY - pounceFromY) * easeJ;
          if (jT >= 1) {
            // Grabbed onto the edge with claws! Struggling to pull up!
            playPhase = 'climbCling';
            playPhaseUntil = now + 820;
            facing = climbSide < 0 ? 1 : -1;
            kuroSay('huff... almost up...', false, false);
          }
        } else if (playPhase === 'climbCling') {
          facing = climbSide < 0 ? 1 : -1;
          if (now >= playPhaseUntil) {
            const b = getButtonDockBounds();
            if (b) {
              const landedX = climbSide < 0 ? (b.minX + 12) : (b.maxX - 12);
              startLeap(now, landedX, b.y, 560, 'climbPullUp');
            } else {
              playPhase = 'idle';
            }
          }
        } else if (playPhase === 'climbPullUp') {
          const pT = Math.min(1, (now - pounceStartAt) / pounceDur);
          const easeU = pT < 0.5 ? 2 * pT * pT : 1 - Math.pow(-2 * pT + 2, 2) / 2;
          catX = pounceFromX + (pounceToX - pounceFromX) * easeU;
          catGrassY = pounceFromY + (pounceToY - pounceFromY) * easeU;
          if (pT >= 1) {
            playPhase = 'roamButtons';
            playPhaseUntil = now + 2200;
            const b = getButtonDockBounds();
            if (b) targetX = b.midX + (Math.random() - 0.5) * 40;
          }
        } else if (playPhase === 'roamButtons') {
          const b = getButtonDockBounds();
          if (b) catGrassY += (b.y - catGrassY) * 0.25;
          if (now >= playPhaseUntil && Math.abs(targetX - catX) < 14) {
            // Tired from chasing the bee & climbing -> curl up and sleep on the buttons!
            playPhase = 'sleepButtons';
            velX = 0;
            nextZzzAt = now + 450;
            kuroWrap.classList.remove('is-talking');
          }
        } else if (playPhase === 'sleepButtons') {
          const b = getButtonDockBounds();
          if (b) catGrassY += (b.y - catGrassY) * 0.25;
          velX = 0;
          if (now >= nextZzzAt) {
            spawnZzz();
            nextZzzAt = now + 980;
          }
          // Gentle cozy sleeping purr while curled up on buttons & hero is visible
          const purring = isPurrActive();
          if (soundEnabled && audioUnlocked && heroInView && !purring) {
            startHoverPurr(0.11);
          } else if ((!soundEnabled || !heroInView) && purring && !hoveringCat) {
            stopHoverPurr();
          }
        } else if (playPhase === 'awakeButtons') {
          const b = getButtonDockBounds();
          if (b) catGrassY += (b.y - catGrassY) * 0.25;
          velX = 0;
        } else if (isAngry || isDizzy || hoveringCat || cursorActive) {
          if (playPhase !== 'pounce') playPhase = 'idle';
        } else {
          if (playPhase === 'idle' && now >= nextHuntAt) {
            playPhase = 'stalk';
            playPhaseUntil = now + 4500;
          } else if (playPhase === 'stalk') {
            const distToBeeX = (beeX - 20) - catX;
            const absBeeX = Math.abs(distToBeeX);
            if (absBeeX > 95) {
              targetX = Math.max(24, Math.min(maxW, beeX - 20 - Math.sign(distToBeeX) * 85));
              targetGrassY = 14 + Math.max(0, Math.min(24, (heroH - beeY - 40) * 0.16));
            } else {
              playPhase = 'crouch';
              playPhaseUntil = now + 980;
              facing = distToBeeX >= 0 ? 1 : -1;
              targetX = catX;
              velX = 0;
            }
            if (now > playPhaseUntil) {
              playPhase = 'idle';
              nextHuntAt = now + 1800;
            }
          } else if (playPhase === 'crouch') {
            facing = (beeX - 20) >= catX ? 1 : -1;
            if (now >= playPhaseUntil) {
              const leapDir = facing;
              const toX = Math.max(24, Math.min(maxW, catX + leapDir * (82 + Math.random() * 44)));
              startLeap(now, toX, catGrassY, 580, 'pounce');
            }
          } else if (playPhase === 'pounce') {
            const pT = Math.min(1, (now - pounceStartAt) / pounceDur);
            const easeP = 1 - Math.pow(1 - pT, 2.2);
            catX = pounceFromX + (pounceToX - pounceFromX) * easeP;
            targetX = catX;
            if (pT >= 1) {
              playPhase = 'swat';
              playPhaseUntil = now + 520;
            }
          } else if (playPhase === 'swat') {
            if (now >= playPhaseUntil) {
              missedBeeTries++;
              if (missedBeeTries >= 2) {
                // After 2 failed tries -> walk up beside the button container and realistically climb it!
                const b = getButtonDockBounds();
                if (b) {
                  climbSide = catX < b.midX ? -1 : 1;
                  playPhase = 'climbApproach';
                } else {
                  missedBeeTries = 0;
                  playPhase = 'idle';
                  nextHuntAt = now + 1800;
                }
              } else {
                playPhase = 'idle';
                nextHuntAt = now + 1400 + Math.random() * 1400;
              }
            }
          }
        }

        if (catX > maxW) catX = maxW;
        if (targetX > maxW) targetX = maxW;

        const dx = targetX - catX;
        const absDx = Math.abs(dx);
        const allowWalk = !isAngry && !isDizzy && !hoveringCat && !isLeapingPhase && !isClimbingPhase && playPhase !== 'crouch' && playPhase !== 'swat' && playPhase !== 'sulkCorner' && playPhase !== 'sleepButtons' && playPhase !== 'awakeButtons' && playPhase !== 'dragging';

        if (allowWalk && absDx > 4) {
          const isStalking = playPhase === 'stalk' && absDx < 170;
          const maxSpeed = playPhase === 'roamButtons' ? 0.85 : (playPhase === 'sulkWalk' ? 1.45 : (isStalking ? 0.82 : (absDx > 210 ? 1.95 : 1.05)));
          const desiredVel = Math.sign(dx) * Math.min(maxSpeed, absDx * 0.032);
          velX += (desiredVel - velX) * 0.075;
          catX += velX;
          if (!isPerchedPhase) catGrassY += (targetGrassY - catGrassY) * 0.035;
          if (Math.abs(velX) > 0.18) facing = velX > 0 ? 1 : -1;
        } else if (!isLeapingPhase && playPhase !== 'dragging') {
          velX *= 0.80;
          if (Math.abs(velX) < 0.05) velX = 0;
        }

        const speed = Math.abs(velX);
        const isWalking = allowWalk && speed > 0.22;
        const isTrotting = isWalking && !isPerchedPhase && speed > 1.35;
        const isStalkPose = isWalking && playPhase === 'stalk' && speed < 1.1;

        let jumpOffset = 0;
        const jumpElapsed = now - jumpStart;
        const isJumping = jumpStart > 0 && jumpElapsed < jumpDur;
        if (isJumping) {
          const t = jumpElapsed / jumpDur;
          jumpOffset = Math.sin(t * Math.PI) * (isAngry ? 10 : 16);
        } else if (playPhase === 'pounce') {
          const pT = Math.min(1, (now - pounceStartAt) / pounceDur);
          jumpOffset = Math.sin(pT * Math.PI) * 34;
        } else if (playPhase === 'climbLeap') {
          const jT = Math.min(1, (now - pounceStartAt) / pounceDur);
          jumpOffset = Math.sin(jT * Math.PI) * 18;
        }

        const strideFreq = isTrotting ? 0.015 : 0.010;
        const strideBob = isWalking && !isJumping ? Math.abs(Math.sin(now * strideFreq)) * (isTrotting ? 2.6 : 1.1) : 0;
        const depthScale = isPerchedPhase || isClimbingPhase || isLeapingPhase || playPhase === 'dragging' ? 0.96 : (0.94 + (1 - Math.max(0, Math.min(1, (catGrassY - 10) / 26))) * 0.10);
        const isSideFrame = (isWalking || playPhase === 'crouch' || playPhase === 'pounce' || playPhase === 'swat' || isClimbingPhase || playPhase === 'sleepButtons' || playPhase === 'dragging') && !isJumping && !(hoveringCat && playPhase !== 'sleepButtons') && !isAngry && !isDizzy && playPhase !== 'sulkCorner';
        const flipX = isSideFrame ? facing : 1;

        // Expressive micro-motion: angry bristle, dizzy sway, clinging struggle, pull-up effort, sleeping breath, drag dangle
        let extraX = 0;
        let extraRot = 0;
        let sxMod = 1;
        let syMod = 1;
        if (isAngry) {
          extraX = Math.sin(now * 0.065) * 2.4;
          sxMod = 1.07;
          syMod = 0.94;
        } else if (playPhase === 'dragging') {
          extraRot = Math.sin(now * 0.018) * 7.5;
        } else if (playPhase === 'falling') {
          const fT = Math.min(1, (now - pounceStartAt) / pounceDur);
          extraRot = fT * 28 * facing;
        } else if (playPhase === 'sulkCorner') {
          syMod = 0.92 + Math.sin(now * 0.003) * 0.02;
          sxMod = 1.04;
        } else if (isDizzy) {
          extraX = Math.sin(now * 0.008) * 3.5;
          extraRot = Math.sin(now * 0.008) * 9.5;
        } else if (playPhase === 'crouch' || playPhase === 'climbPrep') {
          extraX = Math.sin(now * 0.036) * 2.0;
          extraRot = Math.sin(now * 0.036) * 2.4;
        } else if (playPhase === 'climbCling') {
          // Cute claw-cling struggle kick wiggle!
          extraX = Math.sin(now * 0.042) * 1.6;
          extraRot = Math.sin(now * 0.038) * 4.5;
        } else if (playPhase === 'climbPullUp') {
          extraRot = Math.sin(now * 0.022) * 2.5;
        } else if (playPhase === 'sleepButtons') {
          // Soft rhythmic breathing rise/fall while curled up sleeping
          syMod = 0.98 + Math.sin(now * 0.0028) * 0.035;
          sxMod = 1.01 - Math.sin(now * 0.0028) * 0.015;
        } else if (playPhase === 'pounce') {
          const pT = Math.min(1, (now - pounceStartAt) / pounceDur);
          extraRot = (0.5 - pT) * -14 * facing;
        }

        kuroWrap.style.transform = 'translate3d(' + (catX + extraX).toFixed(1) + 'px,' + (-catGrassY).toFixed(1) + 'px,0)';
        updateBubbleClamp(catX + extraX);
        if (window.__meadowGrass) {
          const heroH = heroEl.clientHeight;
          window.__meadowGrass.updateEntities(
            catX + extraX + 38,
            heroH - (catGrassY + jumpOffset + strideBob),
            velX,
            beeX + 14,
            beeY + 14,
            cursorInHero ? ptrHeroX : -999,
            cursorInHero ? ptrHeroY : -999,
            playPhase
          );
        }
        kuroSprite.style.transform =
          'translateY(' + (-(jumpOffset + strideBob)).toFixed(1) + 'px) rotate(' + extraRot.toFixed(1) + 'deg) scaleX(' + (flipX * depthScale * sxMod).toFixed(3) + ') scaleY(' + (depthScale * syMod).toFixed(3) + ')';

        const shBaseW = isSideFrame ? 1.15 : (isAngry ? 1.12 : 0.95);
        const shScale = Math.max(0.35, 1 - jumpOffset / 56);
        const hideShadow = playPhase === 'climbCling' || playPhase === 'dragging' || playPhase === 'falling';
        kuroShadow.style.transform = 'translateX(-50%) scaleX(' + (shBaseW * shScale).toFixed(2) + ') scaleY(' + shScale.toFixed(2) + ')';
        kuroShadow.style.opacity = String((hideShadow ? 0.08 : 0.42 * shScale).toFixed(2));

        // 16-frame sprite state machine:
        // 0=sit, 1=blink, 2=walkA, 3=mid, 4=walkB, 5=trot, 6=wave, 7=hop/angry,
        // 8=stalk, 9=crouch, 10=pounce, 11=swat,
        // 12=cling-hang struggle, 13=pull-up scramble, 14=curled sleep, 15=curled sleep inhale
        if (isAngry || playPhase === 'falling') {
          setFrame(7);
        } else if (playPhase === 'sulkCorner') {
          setFrame(1);
        } else if (playPhase === 'dragging' || playPhase === 'climbCling') {
          setFrame(12);
        } else if (playPhase === 'climbPullUp') {
          setFrame(13);
        } else if (playPhase === 'sleepButtons') {
          setFrame(Math.floor(now / 1150) % 2 === 0 ? 14 : 15);
        } else if (isDizzy) {
          setFrame(Math.floor(now / 320) % 2 === 0 ? 1 : 0);
        } else if (isJumping) {
          setFrame(7);
        } else if (hoveringCat) {
          setFrame(6);
        } else if (playPhase === 'crouch' || playPhase === 'climbPrep') {
          setFrame(9);
        } else if (playPhase === 'pounce' || playPhase === 'climbLeap') {
          setFrame(10);
        } else if (playPhase === 'swat') {
          setFrame(11);
        } else if (isStalkPose) {
          setFrame(Math.floor(now / 260) % 2 === 0 ? 8 : 3);
        } else if (isTrotting) {
          const trotCycle = [2, 5, 4, 3];
          setFrame(trotCycle[Math.floor(now / 165) % trotCycle.length]);
        } else if (isWalking) {
          const walkCycle = [2, 3, 4, 3];
          setFrame(walkCycle[Math.floor(now / 225) % walkCycle.length]);
        } else {
          if (now >= nextBlinkAt) {
            blinkUntil = now + 180;
            nextBlinkAt = now + 2800 + Math.random() * 3200;
          }
          setFrame(now < blinkUntil ? 1 : 0);
        }
        } catch (e) {
          console.warn('[meadow] tickMeadow error:', e);
        }
        if (isHeroStageVisible && !document.hidden) {
          kuroBeeRafId = requestAnimationFrame(tickMeadow);
        } else {
          kuroBeeRafId = null;
          wasHeroPaused = true;
        }
      }

      function startKuroBeeLoop() {
        if (kuroBeeRafId === null && isHeroStageVisible && !document.hidden) {
          kuroBeeRafId = requestAnimationFrame(tickMeadow);
        }
      }

      if (heroEl && typeof IntersectionObserver !== 'undefined') {
        heroStageObserver = new IntersectionObserver(
          (entries) => {
            isHeroStageVisible = Boolean(entries[0]?.isIntersecting);
            if (isHeroStageVisible && !document.hidden) {
              startKuroBeeLoop();
            } else {
              if (kuroBeeRafId) {
                cancelAnimationFrame(kuroBeeRafId);
                kuroBeeRafId = null;
              }
              wasHeroPaused = true;
              updateBeeHum(0, 999, false);
              stopHoverPurr();
            }
          },
          { rootMargin: '80px 0px', threshold: 0.01 }
        );
        heroStageObserver.observe(heroEl);
      }

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && isHeroStageVisible) {
          startKuroBeeLoop();
        } else {
          if (kuroBeeRafId) {
            cancelAnimationFrame(kuroBeeRafId);
            kuroBeeRafId = null;
          }
          wasHeroPaused = true;
          updateBeeHum(0, 999, false);
          stopHoverPurr();
        }
      });

      if (kuroWrap) {
        kuroWrap.style.transform = 'translate3d(' + catX.toFixed(1) + 'px,' + (-catGrassY).toFixed(1) + 'px,0)';
      }
      if (beeWrap) {
        beeWrap.style.transform = 'translate3d(' + beeX.toFixed(1) + 'px,' + beeY.toFixed(1) + 'px,0)';
      }

      startKuroBeeLoop();

      
// --- Interactive Celestial Day/Night Sweep & Real Botanical Meadow Grass System ---
(function initMeadowGrass() {
  const heroEl = document.getElementById('heroPlayground');
  const backCanvas = document.getElementById('meadowGrassBack');
  const frontCanvas = document.getElementById('meadowGrassFront');
  const termCanvas = document.getElementById('heroTerminatorCanvas');
  const layerDay = document.getElementById('heroLayerDay');
  const layerNight = document.getElementById('heroLayerNight');
  const sunBody = document.getElementById('heroSunBody');
  const moonBody = document.getElementById('heroMoonBody');
  if (!heroEl || !backCanvas || !frontCanvas) return;

  const backCtx = backCanvas.getContext('2d', { alpha: true });
  const frontCtx = frontCanvas.getContext('2d', { alpha: true });
  const termCtx = termCanvas ? termCanvas.getContext('2d', { alpha: true }) : null;
  if (!backCtx || !frontCtx) return;

  const GRASS_ASSETS = [
    { id: 'tall_left',       src: './assets/grass_tall_left.webp',       stiffness: 0.032, damping: 0.89, swayAmp: 1.25 },
    { id: 'clover_clump',    src: './assets/grass_clover_clump.webp',    stiffness: 0.055, damping: 0.85, swayAmp: 0.78 },
    { id: 'dandelions',      src: './assets/grass_dandelions.webp',      stiffness: 0.044, damping: 0.87, swayAmp: 0.95, hasSeeds: true },
    { id: 'buttercups_blue', src: './assets/grass_buttercups_blue.webp', stiffness: 0.040, damping: 0.88, swayAmp: 1.05 },
    { id: 'tall_right',      src: './assets/grass_tall_right.webp',      stiffness: 0.030, damping: 0.90, swayAmp: 1.30 },
    { id: 'dense_tuft',      src: './assets/grass_dense_tuft.webp',      stiffness: 0.062, damping: 0.84, swayAmp: 0.70 },
    { id: 'white_blossom',   src: './assets/grass_white_blossom.webp',   stiffness: 0.045, damping: 0.87, swayAmp: 0.92 },
    { id: 'mixed_dandelion', src: './assets/grass_mixed_dandelion.webp', stiffness: 0.042, damping: 0.87, swayAmp: 1.00, hasSeeds: true }
  ];

  const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reducedMotionMQ.matches;

  let W = heroEl.clientWidth || 960;
  let H = heroEl.clientHeight || 640;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  // Celestial & Day/Night Sweep State
  const initialIsLight = document.documentElement.getAttribute('data-theme') === 'light';
  let settledMode = initialIsLight ? 'day' : 'night';
  let direction = initialIsLight ? 'to-day' : 'to-night';
  let progress = 1; // 1 = settled in current mode (controls hero sky/grass clip)
  let isAnimating = false;
  let animStartTime = 0;
  const TRANSITION_DURATION = 1850;
  // Geometry-locked live celestial orbit synced 1:1 with the bottom-right View Transition wipe
  let orbitAnimating = false;
  let orbitStartTime = 0;
  let orbitMeta = {
    originX: 0,
    originY: 0,
    endRadius: 1200,
    duration: 1400,
    distToHeroEnter: 0,
    distToHeroExit: 1000
  };

  // Exact cubic-bezier(0.42, 0, 0.22, 1) evaluator matching CSS WAAPI easing
  function evalSweepBezier(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const x1 = 0.42, y1 = 0.0, x2 = 0.22, y2 = 1.0;
    const sampleX = function (u) {
      const inv = 1 - u;
      return 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    };
    const sampleY = function (u) {
      const inv = 1 - u;
      return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
    };
    let lo = 0, hi = 1, u = t;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) * 0.5;
      if (sampleX(mid) < t) lo = mid;
      else hi = mid;
      u = mid;
    }
    return sampleY(u);
  }

  // Loaded transparent RGBA botanical sprites (day + pre-tinted moonlit night canvases)
  const loadedSprites = [];
  let spritesReady = false;
  let backTufts = [];
  let frontTufts = [];
  const seedParticles = [];

  // Live entity state (hero-local pixel coordinates, top-left origin)
  const entities = {
    kuroX: -999,
    kuroY: -999,
    kuroVx: 0,
    kuroState: 'idle',
    prevKuroAlt: 0,
    landingBurst: 0,
    beeX: -999,
    beeY: -999,
    pointerX: -999,
    pointerY: -999,
    prevPointerX: -999,
    prevPointerY: -999,
    pointerVx: 0
  };

  function createNightSprite(img) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.filter = 'brightness(0.56) saturate(0.72) contrast(1.06) hue-rotate(14deg)';
    ctx.drawImage(img, 0, 0);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-atop';
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, 'rgba(130, 178, 240, 0.28)');
    grad.addColorStop(0.55, 'rgba(32, 62, 108, 0.24)');
    grad.addColorStop(1, 'rgba(14, 30, 56, 0.36)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-over';
    return c;
  }

  function loadAllSprites() {
    let count = 0;
    GRASS_ASSETS.forEach(function (asset, i) {
      const img = new Image();
      img.onload = function () {
        loadedSprites[i] = {
          day: img,
          night: createNightSprite(img),
          meta: asset,
          w: img.naturalWidth,
          h: img.naturalHeight
        };
        count++;
        if (count === GRASS_ASSETS.length) {
          spritesReady = true;
          buildMeadowTufts();
          if (prefersReduced) renderFrame(performance.now());
        }
      };
      img.src = asset.src;
    });
  }

  function buildMeadowTufts() {
    backTufts = [];
    frontTufts = [];
    let seed = 4219;
    const rand = function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Airy, proportionally scaled meadow (21 tufts total) so Kuro stands clearly above the grass
    // Delicate framing stalks on far left & right; low, sparse tufts across the center runway
    const specs = [
      // Depth 0 (Back — subtle horizon tufts)
      { x: 0.04, s: 1, sc: 0.44, d: 0 }, { x: 0.17, s: 2, sc: 0.38, d: 0 },
      { x: 0.33, s: 5, sc: 0.34, d: 0 }, { x: 0.50, s: 3, sc: 0.34, d: 0 },
      { x: 0.68, s: 6, sc: 0.36, d: 0 }, { x: 0.84, s: 7, sc: 0.40, d: 0 },
      { x: 0.96, s: 4, sc: 0.46, d: 0 },

      // Depth 1 (Mid — behind Kuro & Bee)
      { x: 0.02, s: 0, sc: 0.64, d: 1 }, { x: 0.12, s: 6, sc: 0.50, d: 1 },
      { x: 0.26, s: 2, sc: 0.44, d: 1 }, { x: 0.44, s: 5, sc: 0.40, d: 1 },
      { x: 0.62, s: 3, sc: 0.42, d: 1 }, { x: 0.79, s: 2, sc: 0.48, d: 1 },
      { x: 0.93, s: 4, sc: 0.66, d: 1 },

      // Depth 2 (Foreground — light paw-level wildflowers in front of Kuro)
      { x: 0.05, s: 1, sc: 0.68, d: 2 }, { x: 0.16, s: 0, sc: 0.62, d: 2 },
      { x: 0.32, s: 6, sc: 0.42, d: 2 }, { x: 0.50, s: 5, sc: 0.38, d: 2 },
      { x: 0.69, s: 3, sc: 0.42, d: 2 }, { x: 0.86, s: 7, sc: 0.58, d: 2 },
      { x: 0.97, s: 1, sc: 0.66, d: 2 }
    ];

    const baseScale = Math.max(0.22, Math.min(0.42, H / 1520));

    specs.forEach(function (sp) {
      const sprite = loadedSprites[sp.s];
      if (!sprite) return;
      const jitterX = (rand() - 0.5) * 0.018;
      const xNorm = Math.max(-0.02, Math.min(1.02, sp.x + jitterX));
      const yOffset = sp.d === 0 ? Math.round(H * 0.008) : sp.d === 1 ? Math.round(H * 0.024) : Math.round(H * 0.042);
      const scale = sp.sc * baseScale * (0.94 + rand() * 0.12);
      const flip = (sp.s !== 0 && sp.s !== 4 && rand() > 0.52) ? -1 : 1;

      const tuft = {
        spriteIdx: sp.s,
        xNorm: xNorm,
        x: xNorm * W,
        y: H + yOffset,
        scale: scale,
        flip: flip,
        depth: sp.d,
        angle: 0,
        vel: 0,
        baseLean: (rand() - 0.5) * 0.06,
        phase: rand() * Math.PI * 2,
        stiffness: sprite.meta.stiffness * (0.9 + rand() * 0.2),
        damping: sprite.meta.damping,
        swayAmp: sprite.meta.swayAmp,
        seedCooldown: 0
      };
      if (sp.d < 2) backTufts.push(tuft);
      else frontTufts.push(tuft);
    });

    backTufts.sort(function (a, b) { return a.depth - b.depth; });
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function getClipGeometry(p) {
    const eased = easeInOutCubic(p);
    const originXRatio = 1.04;
    const originYRatio = 1.04;
    const maxR = Math.hypot(W * originXRatio + 40, H * (1 - originYRatio) + 80);
    const waveP = Math.max(0, Math.min(1, (eased - 0.03) / 0.94));
    const radiusPx = waveP * maxR;
    const refLen = Math.hypot(W, H) / Math.SQRT2;
    const radiusPct = (radiusPx / Math.max(1, refLen)) * 100;
    return {
      ox: W * originXRatio,
      oy: H * originYRatio,
      oxPct: originXRatio * 100,
      oyPct: originYRatio * 100,
      radiusPx: radiusPx,
      radiusPct: radiusPct,
      waveP: waveP
    };
  }

  function placeCelestial(el, thetaDeg) {
    if (!el) return;
    const rad = (thetaDeg * Math.PI) / 180;
    const cx = W * 0.50;
    const cy = H * 1.24;
    // Keep desktop landscape orbit untouched while preventing narrow portrait viewports from pushing Sun/Moon past the right edge
    const rx = W < H ? Math.min(H * 0.68, W * 0.54) : Math.max(W * 0.48, H * 0.68);
    const ry = H * 1.04;
    const x = cx + Math.cos(rad) * rx;
    const y = cy - Math.sin(rad) * ry;

    const horizonY = H * 0.78;
    let opacity = 1;
    if (y > horizonY - 90) {
      opacity = Math.max(0, Math.min(1, (horizonY + 55 - y) / 145));
    }
    if (x < 70) {
      opacity = Math.min(opacity, Math.max(0, (x + 55) / 125));
    }
    const scale = 0.86 + 0.16 * Math.max(0, Math.sin(rad));
    const rot = (62 - thetaDeg) * 0.18;
    const bodyW = el.offsetWidth || 140;
    el.style.transform = 'translate3d(' + (x - bodyW / 2).toFixed(1) + 'px,' + (y - bodyW / 2).toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
    el.style.opacity = opacity.toFixed(3);
  }

  function renderCelestialAndClip(p) {
    const eased = easeInOutCubic(p);
    const REST_ANGLE = 62;
    const RISE_START = -18;
    const SET_END = 166;
    const incomingAngle = RISE_START + (REST_ANGLE - RISE_START) * eased;
    const outgoingAngle = REST_ANGLE + (SET_END - REST_ANGLE) * eased;

    const clip = getClipGeometry(p);
    const clipCss = clip.waveP >= 0.999 ? 'none' : 'circle(' + clip.radiusPct.toFixed(2) + '% at ' + clip.oxPct + '% ' + clip.oyPct + '%)';

    if (layerDay && layerNight) {
      if (direction === 'to-night') {
        layerDay.style.zIndex = '1';
        layerDay.style.clipPath = 'none';
        layerNight.style.zIndex = '2';
        layerNight.style.clipPath = clipCss;
        placeCelestial(sunBody, outgoingAngle);
        placeCelestial(moonBody, incomingAngle);
        if (p >= 0.999 && sunBody) sunBody.style.opacity = '0';
      } else {
        layerNight.style.zIndex = '1';
        layerNight.style.clipPath = 'none';
        layerDay.style.zIndex = '2';
        layerDay.style.clipPath = clipCss;
        placeCelestial(moonBody, outgoingAngle);
        placeCelestial(sunBody, incomingAngle);
        if (p >= 0.999 && moonBody) moonBody.style.opacity = '0';
      }
    }

    if (termCtx) {
      termCtx.clearRect(0, 0, W, H);
      if (clip.waveP > 0.01 && clip.waveP < 0.99) {
        const edgeAlpha = Math.sin(clip.waveP * Math.PI) * 0.42;
        termCtx.save();
        termCtx.beginPath();
        termCtx.arc(clip.ox, clip.oy, clip.radiusPx, 0, Math.PI * 2);
        termCtx.lineWidth = Math.max(24, W * 0.032);
        termCtx.strokeStyle = direction === 'to-day'
          ? 'rgba(255, 224, 152, ' + edgeAlpha.toFixed(3) + ')'
          : 'rgba(115, 168, 255, ' + edgeAlpha.toFixed(3) + ')';
        termCtx.filter = 'blur(18px)';
        termCtx.stroke();
        termCtx.restore();
      }
    }
  }

  function spawnDandelionSeed(x, y, vx) {
    if (seedParticles.length > 26) return;
    seedParticles.push({
      x: x,
      y: y,
      vx: vx * 0.08 + (Math.random() - 0.3) * 0.7,
      vy: -0.55 - Math.random() * 0.85,
      life: 1,
      decay: 0.0045 + Math.random() * 0.0035,
      size: 2.3 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
    });
  }

  function updateTuftList(list, t, now) {
    const windAmp = 0.052;
    const windSpeed = 1.22;
    for (let i = 0; i < list.length; i++) {
      const tuft = list[i];
      const spr = loadedSprites[tuft.spriteIdx];
      if (!spr) continue;
      const dh = spr.h * tuft.scale;

      // Layered organic breeze wave
      const breeze =
        Math.sin(t * windSpeed * 1.15 - tuft.x * 0.0042 + tuft.phase) * windAmp +
        Math.sin(t * windSpeed * 2.4 + tuft.phase * 1.7) * (windAmp * 0.35);

      let targetAngle = tuft.baseLean + breeze * tuft.swayAmp;
      const tipX = tuft.x + Math.sin(tuft.angle) * (dh * 0.52);
      const tipY = tuft.y - dh * 0.48;

      // 1. Cursor parting + swipe impulse + dandelion seed release
      if (entities.pointerX > -100 && entities.pointerY > -100) {
        const dx = tipX - entities.pointerX;
        const dy = tipY - entities.pointerY;
        const interactRadius = Math.max(115, dh * 0.72);
        const dist = Math.hypot(dx, dy);
        if (dist < interactRadius) {
          const influence = Math.pow(1 - dist / interactRadius, 1.55);
          const partDir = dx >= 0 ? 1 : -1;
          targetAngle += partDir * influence * 0.44 * tuft.swayAmp;
          const swipeImpulse = Math.max(-0.55, Math.min(0.55, entities.pointerVx * 0.011)) * influence;
          tuft.vel += swipeImpulse * 0.24;

          if (spr.meta.hasSeeds && Math.abs(entities.pointerVx) > 3.5 && now > tuft.seedCooldown) {
            spawnDandelionSeed(tipX + (Math.random() - 0.5) * 24, tipY - dh * 0.22, entities.pointerVx);
            tuft.seedCooldown = now + 280 + Math.random() * 240;
          }
        }
      }

      // 2. Kuro body parting, velocity wake & pounce landing ripple
      if (entities.kuroX > -100) {
        const kdx = tuft.x - entities.kuroX;
        const kdy = (tuft.y - dh * 0.35) - entities.kuroY;
        const kDist = Math.hypot(kdx, kdy);
        const kRadius = Math.max(76, dh * 0.65);
        if (kDist < kRadius) {
          const kInf = Math.pow(1 - kDist / kRadius, 1.35);
          const kDir = kdx >= 0 ? 1 : -1;
          targetAngle += kDir * kInf * (0.42 + entities.landingBurst * 0.35) * tuft.swayAmp;
          tuft.vel += Math.max(-0.4, Math.min(0.4, entities.kuroVx * 0.02)) * kInf * 0.28;
        }
      }

      // 3. Bee low-altitude downwash flutter
      if (entities.beeX > -100) {
        const bdx = tipX - entities.beeX;
        const bdy = tipY - entities.beeY;
        const bDist = Math.hypot(bdx, bdy);
        if (bDist < 95) {
          const bInf = (1 - bDist / 95);
          targetAngle += Math.sin(t * 24 + tuft.phase) * 0.09 * bInf * tuft.swayAmp;
        }
      }

      targetAngle = Math.max(-0.62, Math.min(0.62, targetAngle));
      const force = (targetAngle - tuft.angle) * tuft.stiffness;
      tuft.vel = (tuft.vel + force) * tuft.damping;
      tuft.angle += tuft.vel;
    }
  }

  function drawTuftList(ctx, list, useNight) {
    for (let i = 0; i < list.length; i++) {
      const tuft = list[i];
      const spr = loadedSprites[tuft.spriteIdx];
      if (!spr) continue;
      const img = useNight ? spr.night : spr.day;
      const dw = spr.w * tuft.scale;
      const dh = spr.h * tuft.scale;
      ctx.save();
      ctx.translate(tuft.x, tuft.y);
      ctx.rotate(tuft.angle);
      if (tuft.flip === -1) ctx.scale(-1, 1);
      ctx.drawImage(img, -dw * 0.5, -dh * 0.94, dw, dh);
      ctx.restore();
    }
  }

  function drawDualLitLayer(ctx, list, clip, baseIsNight, incomingIsNight) {
    if (clip.waveP < 0.999) {
      drawTuftList(ctx, list, baseIsNight);
    }
    if (clip.waveP > 0.001) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(clip.ox, clip.oy, clip.radiusPx, 0, Math.PI * 2);
      ctx.clip();
      drawTuftList(ctx, list, incomingIsNight);
      ctx.restore();
    }
  }

  function drawSeeds(ctx, t, nightFactor) {
    for (let i = seedParticles.length - 1; i >= 0; i--) {
      const pt = seedParticles[i];
      pt.x += pt.vx + Math.sin(t * 2.1 + pt.phase) * 0.45;
      pt.y += pt.vy;
      pt.vx *= 0.985;
      pt.life -= pt.decay;
      if (pt.life <= 0) {
        seedParticles.splice(i, 1);
        continue;
      }
      const a = Math.min(1, pt.life * 1.4) * (nightFactor > 0.5 ? 0.65 : 0.9);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(Math.sin(t * 2 + pt.phase) * 0.35);
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (a * 0.7).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, pt.size * 2.2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderSyncedBodies(inP, outP) {
    const inEased = easeInOutCubic(Math.max(0, Math.min(1, inP)));
    const outEased = easeInOutCubic(Math.max(0, Math.min(1, outP)));
    const REST_ANGLE = 62;
    const RISE_START = -18;  // Below right/east horizon
    const SET_END = 172;     // Fully past the left/west edge of hero frame

    const incomingAngle = RISE_START + (REST_ANGLE - RISE_START) * inEased;
    const outgoingAngle = REST_ANGLE + (SET_END - REST_ANGLE) * outEased;

    if (direction === 'to-night') {
      placeCelestial(sunBody, outgoingAngle);
      placeCelestial(moonBody, incomingAngle);
      if (outP >= 0.99 && sunBody) sunBody.style.opacity = '0';
    } else {
      placeCelestial(moonBody, outgoingAngle);
      placeCelestial(sunBody, incomingAngle);
      if (outP >= 0.99 && moonBody) moonBody.style.opacity = '0';
    }
  }

  function renderFrame(now) {
    const t = now * 0.001;
    if (isAnimating) {
      const elapsed = now - animStartTime;
      progress = Math.min(1, elapsed / TRANSITION_DURATION);
      renderCelestialAndClip(progress);
      if (progress >= 1) {
        isAnimating = false;
        settledMode = direction === 'to-night' ? 'night' : 'day';
      }
    } else if (orbitAnimating) {
      const elapsed = now - orbitStartTime;
      const waveT = Math.min(1, elapsed / orbitMeta.duration);
      const currentR = evalSweepBezier(waveT) * orbitMeta.endRadius;

      // Total unhurried celestial choreography (~2350ms):
      // - Outgoing body stays at 62° until the bottom-right wave approaches the hero (~240ms),
      //   then glides smoothly westward all the way out past the left edge of the hero frame.
      // - Incoming body begins rising gracefully from the right/eastern horizon as the wave enters
      //   the hero (~180ms) and settles softly into 62° right as the outgoing body finishes setting.
      const totalOrbitTime = orbitMeta.duration + 500;
      const inDelay = 180;
      const outDelay = 240;
      const inP = Math.max(0, Math.min(1, (elapsed - inDelay) / (totalOrbitTime - inDelay)));
      const outP = Math.max(0, Math.min(1, (elapsed - outDelay) / (totalOrbitTime - outDelay)));
      renderSyncedBodies(inP, outP);

      // Paint subtle atmospheric glow right along the bottom-right circular wave inside the hero
      if (termCtx) {
        termCtx.clearRect(0, 0, W, H);
        if (waveT > 0.01 && waveT < 0.98) {
          const heroRect = heroEl.getBoundingClientRect();
          const localOx = orbitMeta.originX - heroRect.left;
          const localOy = orbitMeta.originY - heroRect.top;
          const edgeAlpha = Math.sin(waveT * Math.PI) * 0.34;
          termCtx.save();
          termCtx.beginPath();
          termCtx.arc(localOx, localOy, currentR, 0, Math.PI * 2);
          termCtx.lineWidth = Math.max(24, W * 0.03);
          termCtx.strokeStyle = direction === 'to-day'
            ? 'rgba(255, 224, 152, ' + edgeAlpha.toFixed(3) + ')'
            : 'rgba(115, 168, 255, ' + edgeAlpha.toFixed(3) + ')';
          termCtx.filter = 'blur(18px)';
          termCtx.stroke();
          termCtx.restore();
        }
      }

      if (elapsed >= totalOrbitTime) {
        orbitAnimating = false;
        settledMode = direction === 'to-night' ? 'night' : 'day';
        renderSyncedBodies(1, 1);
        if (termCtx) termCtx.clearRect(0, 0, W, H);
      }
    }

    entities.pointerVx *= 0.86;
    entities.landingBurst *= 0.88;

    backCtx.clearRect(0, 0, W, H);
    frontCtx.clearRect(0, 0, W, H);

    if (spritesReady) {
      if (!prefersReduced) {
        updateTuftList(backTufts, t, now);
        updateTuftList(frontTufts, t, now);
      }

      const clip = getClipGeometry(progress);
      const baseIsNight = (direction === 'to-day');
      const incomingIsNight = (direction === 'to-night');

      drawDualLitLayer(backCtx, backTufts, clip, baseIsNight, incomingIsNight);
      drawDualLitLayer(frontCtx, frontTufts, clip, baseIsNight, incomingIsNight);

      const nightFactor = direction === 'to-night' ? progress : (1 - progress);
      drawSeeds(frontCtx, t, nightFactor);
    }
  }

  let grassRafId = null;
  let isVisible = true;
  function loop(now) {
    if (!isVisible || document.hidden) { grassRafId = null; return; }
    try { renderFrame(now); } catch (e) { console.warn('[meadowGrass] renderFrame error:', e); }
    grassRafId = requestAnimationFrame(loop);
  }
  function startLoop() {
    if (grassRafId === null && isVisible && !document.hidden) grassRafId = requestAnimationFrame(loop);
  }

  function resize() {
    W = heroEl.clientWidth || 960;
    H = heroEl.clientHeight || 640;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    [backCanvas, frontCanvas, termCanvas].forEach(function (c) {
      if (!c) return;
      c.width = Math.round(W * DPR);
      c.height = Math.round(H * DPR);
      const ctx = c.getContext('2d');
      if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    });
    if (spritesReady) buildMeadowTufts();
    renderCelestialAndClip(progress);
    if (prefersReduced) renderFrame(performance.now());
  }

  const visObserver = new IntersectionObserver(function (entries) {
    isVisible = entries[0] ? entries[0].isIntersecting : true;
    if (isVisible && !document.hidden && !prefersReduced) startLoop();
  }, { rootMargin: '80px 0px', threshold: 0.01 });
  visObserver.observe(heroEl);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && isVisible && !prefersReduced) startLoop();
  });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(heroEl);

  reducedMotionMQ.addEventListener('change', function (e) {
    prefersReduced = e.matches;
    if (prefersReduced) renderFrame(performance.now());
    else startLoop();
  });

  window.__meadowGrass = {
    updateEntities: function (kuroX, kuroY, kuroVx, beeX, beeY, pointerX, pointerY, kuroState) {
      const nextAlt = kuroY > -100 ? Math.max(0, H - kuroY) : 999;
      if ((entities.prevKuroAlt > 14 && nextAlt <= 24) || (kuroState === 'pounce' && entities.kuroState !== 'pounce')) {
        entities.landingBurst = 1.0;
      }
      entities.prevKuroAlt = nextAlt;
      entities.kuroX = kuroX;
      entities.kuroY = kuroY;
      entities.kuroVx = kuroVx || 0;
      entities.kuroState = kuroState || 'idle';
      entities.beeX = beeX;
      entities.beeY = beeY;
      if (pointerX > -100 && entities.prevPointerX > -100) {
        entities.pointerVx = Math.max(-40, Math.min(40, pointerX - entities.prevPointerX));
      }
      entities.prevPointerX = pointerX;
      entities.prevPointerY = pointerY;
      entities.pointerX = pointerX;
      entities.pointerY = pointerY;
    },
    // Called inside startViewTransition() callback: snaps sky & grass to target so
    // ::view-transition-new(root) sweeps the entire screen from the bottom-right corner
    // in ONE unified circular wave, while hiding the outgoing body and staging the incoming
    // Sun/Moon right below the eastern horizon ready to rise as the wave hits the hero.
    prepareForGlobalSweep: function (nextTheme) {
      const targetMode = nextTheme === 'light' ? 'day' : 'night';
      settledMode = targetMode;
      direction = targetMode === 'day' ? 'to-day' : 'to-night';
      progress = 1;
      isAnimating = false;
      orbitAnimating = false;
      renderCelestialAndClip(1);
      renderSyncedBodies(0, 0);
      renderFrame(performance.now());
    },
    // Called when startViewTransition().ready resolves: locks Sun/Moon rise & hero terminator
    // glow to the exact bottom-right expanding circle geometry and duration.
    startSyncedGlobalOrbit: function (nextTheme, originX, originY, endRadius, duration) {
      const targetMode = nextTheme === 'light' ? 'day' : 'night';
      direction = targetMode === 'day' ? 'to-day' : 'to-night';
      const heroRect = heroEl.getBoundingClientRect();
      const clampedX = Math.max(heroRect.left, Math.min(originX, heroRect.right));
      const clampedY = Math.max(heroRect.top, Math.min(originY, heroRect.bottom));
      const distEnter = Math.hypot(originX - clampedX, originY - clampedY);
      const distExit = Math.hypot(originX - heroRect.left, originY - heroRect.top);
      orbitMeta = {
        originX: originX,
        originY: originY,
        endRadius: endRadius,
        duration: duration || 1400,
        distToHeroEnter: distEnter,
        distToHeroExit: distExit
      };
      orbitAnimating = true;
      orbitStartTime = performance.now();
      startLoop();
    },
    triggerThemeSweep: function (nextTheme) {
      const targetMode = nextTheme === 'light' ? 'day' : 'night';
      if (prefersReduced) {
        settledMode = targetMode;
        direction = targetMode === 'day' ? 'to-day' : 'to-night';
        progress = 1;
        isAnimating = false;
        orbitAnimating = false;
        renderCelestialAndClip(1);
        renderFrame(performance.now());
        return;
      }
      direction = targetMode === 'day' ? 'to-day' : 'to-night';
      progress = 0;
      isAnimating = true;
      orbitAnimating = false;
      animStartTime = performance.now();
      startLoop();
    },
    resize: resize,
    destroy: function () {
      if (grassRafId !== null) cancelAnimationFrame(grassRafId);
      visObserver.disconnect();
      resizeObserver.disconnect();
    }
  };

  resize();
  if (heroEl) heroEl.classList.add('is-meadow-ready');
  loadAllSprites();
  if (prefersReduced) renderFrame(performance.now());
  else startLoop();
})();

      
  } finally {
    window.addEventListener = origWinAdd;
    document.addEventListener = origDocAdd;
  }

  return {
    kuroSay(msg, autoHide) {
      if (typeof kuroSay === 'function') kuroSay(msg, autoHide);
    },
    prepareForGlobalSweep(nextTheme) {
      if (window.__meadowGrass && window.__meadowGrass.prepareForGlobalSweep) {
        window.__meadowGrass.prepareForGlobalSweep(nextTheme);
      }
    },
    startSyncedGlobalOrbit(nextTheme, ox, oy, endR, dur) {
      if (window.__meadowGrass && window.__meadowGrass.startSyncedGlobalOrbit) {
        window.__meadowGrass.startSyncedGlobalOrbit(nextTheme, ox, oy, endR, dur);
      }
    },
    triggerThemeSweep(nextTheme) {
      if (window.__meadowGrass && window.__meadowGrass.triggerThemeSweep) {
        window.__meadowGrass.triggerThemeSweep(nextTheme);
      }
    },
    destroy() {
      const hEl = document.getElementById('heroPlayground');
      if (hEl) hEl.classList.remove('is-meadow-ready');
      window.clearInterval(soundSyncInterval);
      if (heroStageObserver) heroStageObserver.disconnect();
      if (kuroBeeRafId) cancelAnimationFrame(kuroBeeRafId);
      if (window.__meadowGrass && window.__meadowGrass.destroy) {
        window.__meadowGrass.destroy();
      }
      trackedWin.forEach(([type, fn, opts]) => window.removeEventListener(type, fn, opts));
      trackedDoc.forEach(([type, fn, opts]) => document.removeEventListener(type, fn, opts));
      stopHoverPurr();
    },
  };
}
