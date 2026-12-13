// Web Audio Synthesis Engine (Auto-unlocking, zero external audio files)
let soundEnabled = true;
      let audioCtx = null;
      let audioUnlocked = false;
      let activePurr = null;
                  
// --- Morning Sunrise & Evening Nightfall Web Audio Cues ---
let _meadowPinkNoiseBuf = null;

function getMeadowPinkNoiseBuffer(ctx) {
  if (_meadowPinkNoiseBuf && _meadowPinkNoiseBuf.sampleRate === ctx.sampleRate) {
    return _meadowPinkNoiseBuf;
  }
  const len = Math.floor(ctx.sampleRate * 2.6);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  // Paul Kellet refined pink noise filter
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }
  _meadowPinkNoiseBuf = buf;
  return buf;
}

function createSafeCueBus(ctx, masterPeak) {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 18;
  comp.ratio.value = 4;
  comp.attack.value = 0.005;
  comp.release.value = 0.16;

  const master = ctx.createGain();
  master.gain.setValueAtTime(masterPeak, ctx.currentTime);
  master.connect(comp);
  comp.connect(ctx.destination);
  return { input: master, comp };
}

function playSunriseSound() {
  if (typeof soundEnabled !== 'undefined' && !soundEnabled) return;
  const ctx = typeof ensureAudioCtx === 'function'
    ? ensureAudioCtx()
    : new (window.AudioContext || window.webkitAudioContext)();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();

  const now = ctx.currentTime + 0.02;
  const { input: master } = createSafeCueBus(ctx, 0.24);

  // 1. Warm Golden Horizon Swell (pure open fifth: C4 + G4, zero detuned triangle buzz)
  const warmLP = ctx.createBiquadFilter();
  warmLP.type = 'lowpass';
  warmLP.frequency.setValueAtTime(260, now);
  warmLP.frequency.exponentialRampToValueAtTime(1150, now + 1.35);
  warmLP.frequency.exponentialRampToValueAtTime(620, now + 2.55);
  warmLP.Q.setValueAtTime(0.6, now);
  warmLP.connect(master);

  [
    { freq: 261.63, gain: 0.14, delay: 0.00 }, // C4
    { freq: 392.00, gain: 0.10, delay: 0.12 }  // G4
  ].forEach(function (v) {
    const t0 = now + v.delay;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(v.freq, t0);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v.gain, t0 + 0.85);
    g.gain.exponentialRampToValueAtTime(v.gain * 0.65, t0 + 1.55);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.60);

    osc.connect(g);
    g.connect(warmLP);
    osc.start(t0);
    osc.stop(now + 2.65);
  });

  // 2. Soft Felt-Harp Morning Sunbeam Arpeggio (C5 -> E5 -> G5 -> B5 -> C6)
  const harpFilter = ctx.createBiquadFilter();
  harpFilter.type = 'lowpass';
  harpFilter.frequency.setValueAtTime(2100, now);
  harpFilter.Q.setValueAtTime(0.5, now);
  harpFilter.connect(master);

  const notes = [
    { freq: 523.25, delay: 0.14, peak: 0.085, dur: 1.55, pan: -0.22 }, // C5
    { freq: 659.25, delay: 0.31, peak: 0.080, dur: 1.55, pan: -0.10 }, // E5
    { freq: 783.99, delay: 0.48, peak: 0.082, dur: 1.65, pan:  0.04 }, // G5
    { freq: 987.77, delay: 0.67, peak: 0.068, dur: 1.70, pan:  0.16 }, // B5
    { freq: 1046.50, delay: 0.88, peak: 0.072, dur: 1.90, pan:  0.24 } // C6
  ];

  notes.forEach(function (n) {
    const t0 = now + n.delay;
    const dest = typeof ctx.createStereoPanner === 'function'
      ? (function () { const p = ctx.createStereoPanner(); p.pan.setValueAtTime(n.pan, t0); p.connect(harpFilter); return p; })()
      : harpFilter;

    // Soft fundamental sine with gentle felt attack (no sharp click)
    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(n.freq, t0);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(n.peak, t0 + 0.032);
    env.gain.exponentialRampToValueAtTime(n.peak * 0.28, t0 + 0.48);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);

    fund.connect(env);
    env.connect(dest);
    fund.start(t0);
    fund.stop(t0 + n.dur + 0.05);

    // Whisper-soft 2nd harmonic warmth (decays fast like an acoustic harp string)
    const harm = ctx.createOscillator();
    harm.type = 'sine';
    harm.frequency.setValueAtTime(n.freq * 2, t0);

    const hEnv = ctx.createGain();
    hEnv.gain.setValueAtTime(0.0001, t0);
    hEnv.gain.linearRampToValueAtTime(n.peak * 0.14, t0 + 0.020);
    hEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);

    harm.connect(hEnv);
    hEnv.connect(dest);
    harm.start(t0);
    harm.stop(t0 + 0.38);
  });

  // 3. Barely-There Morning Breeze Breath (soft low-passed pink air)
  const airSrc = ctx.createBufferSource();
  airSrc.buffer = getMeadowPinkNoiseBuffer(ctx);

  const airLP = ctx.createBiquadFilter();
  airLP.type = 'lowpass';
  airLP.frequency.setValueAtTime(280, now);
  airLP.frequency.exponentialRampToValueAtTime(540, now + 1.15);
  airLP.frequency.exponentialRampToValueAtTime(320, now + 2.35);

  const airGain = ctx.createGain();
  airGain.gain.setValueAtTime(0.0001, now);
  airGain.gain.linearRampToValueAtTime(0.014, now + 0.80);
  airGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.40);

  airSrc.connect(airLP);
  airLP.connect(airGain);
  airGain.connect(master);
  airSrc.start(now);
  airSrc.stop(now + 2.45);
}

function playNightfallSound() {
  if (typeof soundEnabled !== 'undefined' && !soundEnabled) return;
  const ctx = typeof ensureAudioCtx === 'function'
    ? ensureAudioCtx()
    : new (window.AudioContext || window.webkitAudioContext)();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();

  const now = ctx.currentTime + 0.015;
  const { input: master } = createSafeCueBus(ctx, 0.18);

  // 1. Calm Twilight Pad Closing Downward (B3 + F#4)
  const duskFilter = ctx.createBiquadFilter();
  duskFilter.type = 'lowpass';
  duskFilter.Q.setValueAtTime(0.9, now);
  duskFilter.frequency.setValueAtTime(1250, now);
  duskFilter.frequency.exponentialRampToValueAtTime(240, now + 1.45);
  duskFilter.connect(master);

  [246.94, 369.99].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.11, now + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    osc.connect(g);
    g.connect(duskFilter);
    osc.start(now);
    osc.stop(now + 1.60);
  });

  // 2. Descending Starlight Chime (E6 -> B5 -> F#5) with soft glassy bell partial
  const stars = [
    { freq: 1318.51, delay: 0.04, peak: 0.072, dur: 0.85, pan: 0.22 },
    { freq: 987.77,  delay: 0.24, peak: 0.068, dur: 0.95, pan: -0.18 },
    { freq: 739.99,  delay: 0.46, peak: 0.076, dur: 1.12, pan: 0.05 }
  ];

  stars.forEach((s) => {
    const t0 = now + s.delay;
    const out = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (out) {
      out.pan.setValueAtTime(s.pan, t0);
      out.connect(master);
    }
    const dest = out || master;

    // Warm fundamental sine
    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(s.freq, t0);
    const fEnv = ctx.createGain();
    fEnv.gain.setValueAtTime(0.0001, t0);
    fEnv.gain.linearRampToValueAtTime(s.peak, t0 + 0.018);
    fEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + s.dur);
    fund.connect(fEnv);
    fEnv.connect(dest);
    fund.start(t0);
    fund.stop(t0 + s.dur + 0.04);

    // Delicate bell overtone (2.76x partial, decays faster for glassy shimmer)
    const partial = ctx.createOscillator();
    partial.type = 'sine';
    partial.frequency.setValueAtTime(s.freq * 2.76, t0);
    const pEnv = ctx.createGain();
    pEnv.gain.setValueAtTime(0.0001, t0);
    pEnv.gain.linearRampToValueAtTime(s.peak * 0.16, t0 + 0.010);
    pEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + s.dur * 0.36);
    partial.connect(pEnv);
    pEnv.connect(dest);
    partial.start(t0);
    partial.stop(t0 + s.dur * 0.40);
  });

  // 3. Soft Evening Air Exhale
  const airSrc = ctx.createBufferSource();
  airSrc.buffer = getMeadowPinkNoiseBuffer(ctx);
  const airFilter = ctx.createBiquadFilter();
  airFilter.type = 'bandpass';
  airFilter.Q.setValueAtTime(1.1, now);
  airFilter.frequency.setValueAtTime(340, now);
  airFilter.frequency.exponentialRampToValueAtTime(180, now + 1.35);

  const airGain = ctx.createGain();
  airGain.gain.setValueAtTime(0.0001, now);
  airGain.gain.linearRampToValueAtTime(0.016, now + 0.35);
  airGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

  airSrc.connect(airFilter);
  airFilter.connect(airGain);
  airGain.connect(master);
  airSrc.start(now);
  airSrc.stop(now + 1.40);
}

      function ensureAudioCtx() {
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return null;
          if (!audioCtx) {
            audioCtx = new Ctx();
            audioCtx.onstatechange = function () {
              audioUnlocked = (audioCtx && audioCtx.state === 'running');
            };
          }
          if (audioCtx.state === 'suspended') {
            const p = audioCtx.resume();
            if (p && typeof p.then === 'function') {
              p.then(function () {
                audioUnlocked = (audioCtx && audioCtx.state === 'running');
              }).catch(function () {});
            }
          }
          audioUnlocked = (audioCtx.state === 'running');
          return audioCtx;
        } catch (e) {
          return null;
        }
      }

      function withAudioReady(fn) {
        if (!soundEnabled) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          ctx.resume().then(() => {
            if (soundEnabled) fn(ctx);
          }).catch(() => {});
          return;
        }
        fn(ctx);
      }

      function unlockAudioOnGesture() {
        if (!soundEnabled) return;
        if (!audioCtx || audioCtx.state !== 'running') {
          ensureAudioCtx();
        }
      }
      document.addEventListener('pointerdown', unlockAudioOnGesture, { capture: true, passive: true });
      document.addEventListener('click', unlockAudioOnGesture, { capture: true, passive: true });
      document.addEventListener('touchstart', unlockAudioOnGesture, { capture: true, passive: true });
      document.addEventListener('keydown', unlockAudioOnGesture, { capture: true, passive: true });

      // Continuous warm cat purr while hovering or sleeping (loops smoothly until stopped)
      function startHoverPurr(targetVol) {
        if (!soundEnabled || activePurr) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        try {
          const vol = targetVol || 0.22;
          const t0 = ctx.currentTime;
          const master = ctx.createGain();
          master.gain.setValueAtTime(0.0001, t0);
          master.gain.linearRampToValueAtTime(vol, t0 + 0.28);

          // Slow natural breathing swell (~0.45 Hz inhale/exhale)
          const breathGain = ctx.createGain();
          breathGain.gain.setValueAtTime(0.76, t0);
          const breathLfo = ctx.createOscillator();
          const breathDepth = ctx.createGain();
          breathLfo.type = 'sine';
          breathLfo.frequency.setValueAtTime(0.45, t0);
          breathDepth.gain.setValueAtTime(0.24, t0);
          breathLfo.connect(breathDepth);
          breathDepth.connect(breathGain.gain);

          // 26 Hz rhythmic purr pulse
          const pulseGain = ctx.createGain();
          pulseGain.gain.setValueAtTime(0.55, t0);
          const lfo = ctx.createOscillator();
          const lfoDepth = ctx.createGain();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(26, t0);
          lfoDepth.gain.setValueAtTime(0.44, t0);
          lfo.connect(lfoDepth);
          lfoDepth.connect(pulseGain.gain);

          const osc1 = ctx.createOscillator();
          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(26, t0);
          const g1 = ctx.createGain();
          g1.gain.setValueAtTime(0.42, t0);
          osc1.connect(g1);
          g1.connect(pulseGain);

          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(52, t0);
          const g2 = ctx.createGain();
          g2.gain.setValueAtTime(0.32, t0);
          osc2.connect(g2);
          g2.connect(pulseGain);

          // Looping soft filtered throat noise
          const bufLen = Math.floor(ctx.sampleRate * 2);
          const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
          const data = noiseBuf.getChannelData(0);
          let b0 = 0, b1 = 0;
          for (let i = 0; i < bufLen; i++) {
            const w = Math.random() * 2 - 1;
            b0 = 0.96 * b0 + w * 0.04;
            b1 = 0.85 * b1 + b0 * 0.15;
            data[i] = b1 * 3.2;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = noiseBuf;
          noise.loop = true;
          const nFilter = ctx.createBiquadFilter();
          nFilter.type = 'bandpass';
          nFilter.frequency.setValueAtTime(145, t0);
          nFilter.Q.setValueAtTime(1.4, t0);
          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.55, t0);
          noise.connect(nFilter);
          nFilter.connect(nGain);
          nGain.connect(pulseGain);

          const lpf = ctx.createBiquadFilter();
          lpf.type = 'lowpass';
          lpf.frequency.setValueAtTime(225, t0);
          lpf.Q.setValueAtTime(1.1, t0);

          pulseGain.connect(lpf);
          lpf.connect(breathGain);
          breathGain.connect(master);
          master.connect(ctx.destination);

          breathLfo.start(t0);
          lfo.start(t0);
          osc1.start(t0);
          osc2.start(t0);
          noise.start(t0);

          activePurr = {
            master: master,
            nodes: [breathLfo, lfo, osc1, osc2, noise],
            ctx: ctx
          };
        } catch (e) {}
      }

      function stopHoverPurr() {
        if (!activePurr) return;
        const p = activePurr;
        activePurr = null;
        try {
          const t0 = p.ctx.currentTime;
          p.master.gain.cancelScheduledValues(t0);
          p.master.gain.setValueAtTime(Math.max(0.0001, p.master.gain.value), t0);
          p.master.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
          p.nodes.forEach(function (n) {
            try { n.stop(t0 + 0.21); } catch (e) {}
          });
        } catch (e) {}
      }

      // Cute organic cat Meow synthesized with vocal pitch glide + formant filter on tap
      function playMeow(pitchShift) {
        if (!soundEnabled) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        try {
          const t0 = ctx.currentTime;
          const shift = pitchShift || (0.94 + Math.random() * 0.14);
          const dur = 0.42;

          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          // Classic feline "mee-ow" pitch arch: rises smoothly then falls gently
          osc.frequency.setValueAtTime(490 * shift, t0);
          osc.frequency.exponentialRampToValueAtTime(760 * shift, t0 + 0.13);
          osc.frequency.exponentialRampToValueAtTime(640 * shift, t0 + 0.24);
          osc.frequency.exponentialRampToValueAtTime(430 * shift, t0 + dur);

          // Soft vibrato on the vowel tail
          const vib = ctx.createOscillator();
          const vibG = ctx.createGain();
          vib.type = 'sine';
          vib.frequency.setValueAtTime(14, t0);
          vibG.gain.setValueAtTime(12, t0);
          vib.connect(vibG);
          vibG.connect(osc.frequency);

          // Formant filter glides from "ee" (~1750 Hz) to "ow" (~780 Hz)
          const formant = ctx.createBiquadFilter();
          formant.type = 'bandpass';
          formant.frequency.setValueAtTime(1650 * shift, t0);
          formant.frequency.exponentialRampToValueAtTime(1900 * shift, t0 + 0.12);
          formant.frequency.exponentialRampToValueAtTime(760 * shift, t0 + dur);
          formant.Q.setValueAtTime(2.6, t0);

          const bodyLp = ctx.createBiquadFilter();
          bodyLp.type = 'lowpass';
          bodyLp.frequency.setValueAtTime(2400, t0);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.095, t0 + 0.055);
          gain.gain.linearRampToValueAtTime(0.08, t0 + 0.25);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

          osc.connect(formant);
          formant.connect(bodyLp);
          bodyLp.connect(gain);
          gain.connect(ctx.destination);

          osc.start(t0);
          vib.start(t0);
          osc.stop(t0 + dur + 0.03);
          vib.stop(t0 + dur + 0.03);
        } catch (e) {}
      }

      // Cute annoyed feline hiss / grumpy mew when poked > 4 times
      function playAngryHiss() {
        if (!soundEnabled) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        try {
          const t0 = ctx.currentTime;
          const dur = 0.42;

          // Short high-passed air hiss
          const bufLen = Math.floor(ctx.sampleRate * dur);
          const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) ch[i] = Math.random() * 2 - 1;

          const noise = ctx.createBufferSource();
          noise.buffer = buf;
          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(2900, t0);
          hp.Q.setValueAtTime(1.2, t0);

          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, t0);
          ng.gain.linearRampToValueAtTime(0.075, t0 + 0.04);
          ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

          noise.connect(hp);
          hp.connect(ng);
          ng.connect(ctx.destination);
          noise.start(t0);
          noise.stop(t0 + dur + 0.02);

          // Brief grumpy downward feline growl/mew
          const osc = ctx.createOscillator();
          const og = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(320, t0);
          osc.frequency.exponentialRampToValueAtTime(155, t0 + 0.28);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(680, t0);
          og.gain.setValueAtTime(0.0001, t0);
          og.gain.linearRampToValueAtTime(0.055, t0 + 0.03);
          og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.30);

          osc.connect(lp);
          lp.connect(og);
          og.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.32);
        } catch (e) {}
      }

      // Distinct whimsical spinning dizzy sound (spiraling vertigo warble + soft spin whoosh)
      function playDizzyWarble() {
        withAudioReady((ctx) => {
        try {
          const t0 = ctx.currentTime;
          const dur = 1.45;

          const master = ctx.createGain();
          master.gain.setValueAtTime(0.0001, t0);
          master.gain.linearRampToValueAtTime(0.065, t0 + 0.08);
          master.gain.linearRampToValueAtTime(0.052, t0 + dur * 0.65);
          master.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          master.connect(ctx.destination);

          // Main spiraling whistle oscillator
          const osc1 = ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(560, t0);
          osc1.frequency.exponentialRampToValueAtTime(390, t0 + dur * 0.45);
          osc1.frequency.exponentialRampToValueAtTime(510, t0 + dur * 0.72);
          osc1.frequency.exponentialRampToValueAtTime(290, t0 + dur);

          // Harmonic overtone for classic spinning-stars chime feel
          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(840, t0);
          osc2.frequency.exponentialRampToValueAtTime(585, t0 + dur * 0.45);
          osc2.frequency.exponentialRampToValueAtTime(765, t0 + dur * 0.72);
          osc2.frequency.exponentialRampToValueAtTime(435, t0 + dur);
          const g2 = ctx.createGain();
          g2.gain.setValueAtTime(0.28, t0);

          // Swirling LFO that slows down as the spin settles
          const lfo = ctx.createOscillator();
          lfo.type = 'sine';
          lfo.frequency.setValueAtTime(9.5, t0);
          lfo.frequency.exponentialRampToValueAtTime(4.8, t0 + dur);
          const lfoDepth1 = ctx.createGain();
          lfoDepth1.gain.setValueAtTime(78, t0);
          const lfoDepth2 = ctx.createGain();
          lfoDepth2.gain.setValueAtTime(110, t0);

          lfo.connect(lfoDepth1);
          lfo.connect(lfoDepth2);
          lfoDepth1.connect(osc1.frequency);
          lfoDepth2.connect(osc2.frequency);

          // Subtle airy spin whoosh
          const bufLen = Math.floor(ctx.sampleRate * dur);
          const nBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
          const ch = nBuf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) ch[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = nBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(900, t0);
          bp.frequency.exponentialRampToValueAtTime(420, t0 + dur);
          bp.Q.setValueAtTime(3.2, t0);
          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.22, t0);

          osc1.connect(master);
          osc2.connect(g2);
          g2.connect(master);
          noise.connect(bp);
          bp.connect(nGain);
          nGain.connect(master);

          osc1.start(t0);
          osc2.start(t0);
          lfo.start(t0);
          noise.start(t0);
          const tEnd = t0 + dur + 0.04;
          osc1.stop(tEnd);
          osc2.stop(tEnd);
          lfo.stop(tEnd);
          noise.stop(tEnd);
        } catch (e) {}
        });
      }

      // Subtle celestial shimmer when a shooting star streaks across the night sky
      function playShootingStarSound() {
        if (!soundEnabled || !audioUnlocked) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        try {
          const t0 = ctx.currentTime;
          const dur = 0.85;
          const master = ctx.createGain();
          master.gain.setValueAtTime(0.0001, t0);
          master.gain.linearRampToValueAtTime(0.036, t0 + 0.10);
          master.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          master.connect(ctx.destination);

          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1760, t0);
          osc.frequency.exponentialRampToValueAtTime(1180, t0 + dur);
          osc.connect(master);

          const osc2 = ctx.createOscillator();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(2640, t0);
          osc2.frequency.exponentialRampToValueAtTime(1760, t0 + dur * 0.75);
          const g2 = ctx.createGain();
          g2.gain.setValueAtTime(0.32, t0);
          osc2.connect(g2);
          g2.connect(master);

          osc.start(t0);
          osc2.start(t0);
          osc.stop(t0 + dur + 0.03);
          osc2.stop(t0 + dur + 0.03);
        } catch (e) {}
      }

      // Subtle distant songbird chirps when a flock glides across the daytime sky
      function playBirdChirp() {
        if (!soundEnabled || !audioUnlocked) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        try {
          const baseT = ctx.currentTime;
          const notes = [0, 0.28, 0.62];
          notes.forEach(function (offset, idx) {
            const t0 = baseT + offset;
            const dur = 0.11;
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            const f0 = 2450 + idx * 180 + Math.random() * 200;
            osc.frequency.setValueAtTime(f0, t0);
            osc.frequency.exponentialRampToValueAtTime(f0 * 1.32, t0 + dur * 0.45);
            osc.frequency.exponentialRampToValueAtTime(f0 * 1.06, t0 + dur);

            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(3600, t0);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.linearRampToValueAtTime(0.062, t0 + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

            osc.connect(lp);
            lp.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + dur + 0.02);
          });
        } catch (e) {}
      }

      // Gentle, realistic reactive honeybee wing-hum (whisper-soft, swells gently when darting near cursor/Kuro)
      let beeHum = null;
      function ensureBeeHum() {
        if (beeHum || !soundEnabled || !audioUnlocked) return beeHum;
        const ctx = ensureAudioCtx();
        if (!ctx) return null;
        try {
          const t0 = ctx.currentTime;
          const master = ctx.createGain();
          master.gain.setValueAtTime(0.0001, t0);

          // Subtle wing-flutter amplitude modulation (~28 Hz)
          const amGain = ctx.createGain();
          amGain.gain.setValueAtTime(0.75, t0);
          const amLfo = ctx.createOscillator();
          const amDepth = ctx.createGain();
          amLfo.type = 'sine';
          amLfo.frequency.setValueAtTime(28, t0);
          amDepth.gain.setValueAtTime(0.25, t0);
          amLfo.connect(amDepth);
          amDepth.connect(amGain.gain);

          // Warm bee wing tone (~198 Hz fundamental + gentle 396 Hz harmonic)
          const osc1 = ctx.createOscillator();
          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(198, t0);
          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(396, t0);
          const g2 = ctx.createGain();
          g2.gain.setValueAtTime(0.28, t0);

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(440, t0);
          bp.Q.setValueAtTime(2.2, t0);

          osc1.connect(bp);
          osc2.connect(g2);
          g2.connect(bp);
          bp.connect(amGain);
          amGain.connect(master);
          master.connect(ctx.destination);

          amLfo.start(t0);
          osc1.start(t0);
          osc2.start(t0);

          beeHum = { ctx: ctx, master: master, osc1: osc1, osc2: osc2 };
        } catch (e) {}
        return beeHum;
      }

      function updateBeeHum(speed, distToCursor, heroVisible) {
        if (!soundEnabled || !audioUnlocked || !heroVisible) {
          if (beeHum) {
            try {
              beeHum.master.gain.setTargetAtTime(0.0001, beeHum.ctx.currentTime, 0.12);
            } catch (e) {}
          }
          return;
        }
        const hum = ensureBeeHum();
        if (!hum) return;
        try {
          const prox = distToCursor < 190 ? (1 - distToCursor / 190) : 0;
          const spdBoost = Math.min(1, speed / 3.2);
          const targetVol = 0.0045 + prox * 0.013 + spdBoost * 0.0065;
          const baseFreq = 194 + spdBoost * 24 + prox * 16;
          const nowT = hum.ctx.currentTime;
          hum.master.gain.setTargetAtTime(targetVol, nowT, 0.08);
          hum.osc1.frequency.setTargetAtTime(baseFreq, nowT, 0.08);
          hum.osc2.frequency.setTargetAtTime(baseFreq * 2, nowT, 0.08);
        } catch (e) {}
      }

      // Soft quiet UI tick (for non-cat actions like copy/drawer)
      function playChime(freq) {
        if (!soundEnabled) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        try {
          const t0 = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq || 420, t0);
          gain.gain.setValueAtTime(0.016, t0);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.1);
        } catch (e) {}
      }

      
function playStackTick(idx) {
        if (!soundEnabled) return;
        const ctx = ensureAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        // Subtle pitch-stepped woody tactile click (clean, crisp, never harsh)
        const freqs = [460, 515, 570, 630, 690, 750, 815, 880, 950];
        const f = freqs[idx % freqs.length];

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.58, now + 0.042);

        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(f * 1.4, now);
        filt.Q.setValueAtTime(1.8, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.075, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

        osc.connect(filt);
        filt.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      }



export function isSoundEnabled() {
  return soundEnabled;
}

export function isPurrActive() {
  return Boolean(activePurr);
}

export function setSoundEnabled(next) {
  soundEnabled = Boolean(next);
  if (!soundEnabled) {
    stopHoverPurr();
  }
}

export {
  ensureAudioCtx,
  playSunriseSound,
  playNightfallSound,
  startHoverPurr,
  stopHoverPurr,
  playMeow,
  playAngryHiss,
  playDizzyWarble,
  playShootingStarSound,
  playBirdChirp,
  updateBeeHum,
  playStackTick,
};


// ---------------------------------------------------------------------------
// Bao-style UI voice kit
// Synthesis recipes ported from the baothiento.com sound extractor audition deck
// (hover tick / tap click / select chime / toggle switch), bound to our shared
// AudioContext so every interactive surface speaks with one consistent voice.
// ---------------------------------------------------------------------------
const BAO_PENTA = [392, 440, 523.25, 587.33, 698.46];
let _baoWhiteNoise = null;
let _lastHoverTickAt = 0;

const baoPenta = (step) => {
  const len = BAO_PENTA.length;
  const oct = Math.floor(step / len);
  return BAO_PENTA[((step % len) + len) % len] * Math.pow(2, oct);
};

const baoDetune = (freq, cents = 30) =>
  freq * Math.pow(2, ((2 * Math.random() - 1) * cents) / 1200);

function getBaoWhiteNoise(ctx) {
  if (_baoWhiteNoise && _baoWhiteNoise.sampleRate === ctx.sampleRate) return _baoWhiteNoise;
  const len = Math.floor(ctx.sampleRate * 1.2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
  _baoWhiteNoise = buf;
  return buf;
}

function baoRoute(ctx, tail, src, pan, stopAt, startFn) {
  let node = tail;
  if (pan !== undefined && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    node.connect(p);
    node = p;
  }
  node.connect(ctx.destination);
  startFn();
  src.stop(stopAt);
}

function baoQ(ctx, opts) {
  const t0 = ctx.currentTime + (opts.delay || 0);
  const dur = opts.dur ?? 0.05;
  const gain = opts.gain ?? 0.08;
  const noise = getBaoWhiteNoise(ctx);
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const offset = Math.random() * Math.max(0, noise.duration - dur - 0.05);
  const filt = ctx.createBiquadFilter();
  filt.type = opts.filter || 'bandpass';
  filt.frequency.setValueAtTime(opts.freq ?? 1200, t0);
  if (opts.to !== undefined) {
    filt.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
  }
  filt.Q.value = opts.q ?? 1;
  const g = ctx.createGain();
  g.gain.setValueAtTime(1e-4, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(1e-4, gain), t0 + 0.003);
  g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
  src.connect(filt);
  filt.connect(g);
  baoRoute(ctx, g, src, opts.pan, t0 + dur + 0.02, () => src.start(t0, offset, dur + 0.02));
}

function baoV(ctx, opts) {
  const t0 = ctx.currentTime + (opts.delay || 0);
  const dur = opts.dur ?? 0.12;
  const attack = opts.attack ?? 0.004;
  const gain = opts.gain ?? 0.1;
  const osc = ctx.createOscillator();
  osc.type = opts.type || 'sine';
  osc.frequency.setValueAtTime(opts.freq, t0);
  if (opts.to !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.to), t0 + dur);
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(1e-4, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(1e-4, gain), t0 + attack);
  g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
  osc.connect(g);
  let tail = g;
  if (opts.cutoff !== undefined) {
    const filt = ctx.createBiquadFilter();
    filt.type = opts.filter || 'lowpass';
    filt.frequency.value = opts.cutoff;
    filt.Q.value = opts.q ?? 0.7;
    g.connect(filt);
    tail = filt;
  }
  baoRoute(ctx, tail, osc, opts.pan, t0 + dur + 0.02, () => osc.start(t0));
}

function baoTapBase(ctx, vol = 1) {
  baoQ(ctx, { filter: 'lowpass', freq: 1500, dur: 0.022, gain: 0.295 * vol, q: 0.5 });
  baoV(ctx, { freq: baoDetune(196), to: 120, dur: 0.07, gain: 0.1023 * vol, cutoff: 900 });
}

/**
 * Ultra-crisp ~12ms micro tick for hovering interactive elements.
 * Throttled so a fast pointer sweep doesn't machine-gun the channel.
 */
export function playHoverTick() {
  if (!soundEnabled) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - _lastHoverTickAt < 32) return;
  _lastHoverTickAt = now;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  try {
    baoQ(ctx, { freq: baoDetune(2600, 120), dur: 0.012, gain: 0.07, q: 2.2 });
  } catch {}
}

/** Primary tactile button press (tap click). */
export function playTapClick() {
  if (!soundEnabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  try {
    baoTapBase(ctx, 1);
  } catch {}
}

/** Tactile tap plus a pentatonic note indexed by item position (tile entry). */
export function playSelectChime(variant = 0) {
  if (!soundEnabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  try {
    baoTapBase(ctx, 0.85);
    baoV(ctx, { freq: baoPenta(variant), dur: 0.13, gain: 0.0665, attack: 0.006, cutoff: 2200 });
  } catch {}
}

/** Two-note mechanical switch: ascending A4→D5 for on, descending for off. */
export function playToggleSwitch(on = true) {
  if (!soundEnabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  try {
    baoTapBase(ctx, 0.7);
    const f1 = on ? baoPenta(1) : baoPenta(3);
    const f2 = on ? baoPenta(3) : baoPenta(1);
    baoV(ctx, { freq: f1, dur: 0.06, gain: 0.057, cutoff: 2400 });
    baoV(ctx, { freq: f2, dur: 0.14, gain: 0.0665, delay: 0.045, attack: 0.006, cutoff: 2400 });
  } catch {}
}

/** Every generic UI click now uses the deck's tap click voice. */
export function playFilterClick() {
  playTapClick();
}

/**
 * Tile entry voice: the deck's select chime. Each tile in the work grid passes
 * its index so successive tiles land on different pentatonic notes.
 */
export function playTileOpen(variant = 0) {
  playSelectChime(variant);
}


export function playSheetSlide(opening) {
  if (!soundEnabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    const buf = getMeadowPinkNoiseBuffer(ctx);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(opening ? 480 : 960, t0);
    bp.frequency.exponentialRampToValueAtTime(opening ? 1120 : 380, t0 + 0.14);
    bp.Q.setValueAtTime(1.4, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    noise.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    noise.start(t0, Math.random() * 1.2, 0.18);
  } catch {}
}

export function playCopyChime() {
  if (!soundEnabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0 + i * 0.055);
      g.gain.setValueAtTime(0.0001, t0 + i * 0.055);
      g.gain.linearRampToValueAtTime(0.055, t0 + i * 0.055 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.055 + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0 + i * 0.055);
      osc.stop(t0 + i * 0.055 + 0.24);
    });
  } catch {}
}

/**
 * Crisp, pitch-stepped tactile UI click for the About portrait expression & action buttons.
 */
export function playPortraitClick(idx = 0) {
  withAudioReady((ctx) => {
    try {
      const t0 = ctx.currentTime;
      const freqs = [560, 620, 680, 740, 600, 650, 710, 540, 790, 580, 520, 490];
      const f = freqs[Math.abs(idx | 0) % freqs.length];
      const { input: master } = createSafeCueBus(ctx, 0.20);

      // Warm resonant tactile body
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 0.52, t0 + 0.044);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f * 1.35, t0);
      bp.Q.setValueAtTime(1.5, t0);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, t0);
      bodyGain.gain.linearRampToValueAtTime(0.24, t0 + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.052);

      osc.connect(bp);
      bp.connect(bodyGain);
      bodyGain.connect(master);
      osc.start(t0);
      osc.stop(t0 + 0.058);

      // Crisp upper-harmonic click transient
      const tick = ctx.createOscillator();
      tick.type = 'sine';
      tick.frequency.setValueAtTime(f * 2.8, t0);
      tick.frequency.exponentialRampToValueAtTime(f * 1.2, t0 + 0.016);

      const tickGain = ctx.createGain();
      tickGain.gain.setValueAtTime(0.0001, t0);
      tickGain.gain.linearRampToValueAtTime(0.11, t0 + 0.002);
      tickGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.020);

      tick.connect(tickGain);
      tickGain.connect(master);
      tick.start(t0);
      tick.stop(t0 + 0.024);
    } catch {}
  });
}

/**
 * Tactile dot-matrix scatter burst sound for clicking on the About portrait.
 */
export function playPortraitBurst() {
  withAudioReady((ctx) => {
    try {
      const t0 = ctx.currentTime;
      const pitch = 0.94 + Math.random() * 0.14;
      const { input: master } = createSafeCueBus(ctx, 0.22);

      // 1. Soft low-mid impact thump
      const thump = ctx.createOscillator();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(175 * pitch, t0);
      thump.frequency.exponentialRampToValueAtTime(48 * pitch, t0 + 0.095);
      const thumpGain = ctx.createGain();
      thumpGain.gain.setValueAtTime(0.0001, t0);
      thumpGain.gain.linearRampToValueAtTime(0.28, t0 + 0.006);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      thump.connect(thumpGain);
      thumpGain.connect(master);
      thump.start(t0);
      thump.stop(t0 + 0.12);

      // 2. Airy pink-noise particle dispersion puff
      const air = ctx.createBufferSource();
      air.buffer = getMeadowPinkNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 * pitch, t0);
      bp.frequency.exponentialRampToValueAtTime(340 * pitch, t0 + 0.18);
      bp.Q.setValueAtTime(1.15, t0);
      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.0001, t0);
      airGain.gain.linearRampToValueAtTime(0.22, t0 + 0.012);
      airGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.19);
      air.connect(bp);
      bp.connect(airGain);
      airGain.connect(master);
      air.start(t0, Math.random() * 0.8, 0.21);

      // 3. Crisp halftone stipple sparkle snap
      const snap = ctx.createOscillator();
      snap.type = 'triangle';
      snap.frequency.setValueAtTime(1760 * pitch, t0);
      snap.frequency.exponentialRampToValueAtTime(720 * pitch, t0 + 0.032);
      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.0001, t0);
      snapGain.gain.linearRampToValueAtTime(0.085, t0 + 0.003);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.036);
      snap.connect(snapGain);
      snapGain.connect(master);
      snap.start(t0);
      snap.stop(t0 + 0.042);
    } catch {}
  });
}
