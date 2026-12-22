import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Lock, Pause, X } from 'lucide-react';
import { CASE_STUDIES, RESUME_CONTENT, WORK_ITEMS } from '../../data/portfolioData';
import { ensureAudioCtx, isSoundEnabled, playHoverTick, playSheetSlide, playTileOpen } from '../../engines/audioEngine';
import PayrollFigure from '../ui/PayrollFigure';
import QuizMasterFigure from '../ui/QuizMasterFigure';
import './caseStudySheet.css';

/* Subtle mechanical Esc keycap tap synced to portfolio global sound toggle */
function playEscKeySound() {
  if (!isSoundEnabled()) return;
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  } catch {
    // Ignore autoplay-locked audio context
  }
}

/* Built-in SociolinQ SVG mark (used automatically for hrms-ds & payroll) */
function SociolinqLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="0.15" y="0" width="27.7" height="28" rx="2.8" fill="#004BAD" />
      <path d="M12.9033 7.31573C14.4823 7.12556 16.181 7.75788 17.2921 8.88238C18.2537 9.8657 18.7836 11.1918 18.7644 12.567C18.7551 13.9947 18.2375 15.187 17.2263 16.1885C17.5608 16.6267 17.9026 17.0592 18.2518 17.4858C17.7925 17.5972 16.8595 17.9274 16.3974 18.0924C16.2157 17.8258 15.9329 17.5283 15.7259 17.2395C15.6233 17.2911 15.4654 17.3505 15.3556 17.3958C14.9108 17.5613 14.4465 17.6683 13.9741 17.7139C12.4685 17.8593 11.0521 17.4685 9.88194 16.4969C8.83372 15.6146 8.17744 14.3532 8.05672 12.9884C7.92899 11.6065 8.35986 10.2309 9.25317 9.16876C10.1766 8.06372 11.4786 7.44061 12.9033 7.31573Z" fill="#F4F6F6" />
      <path d="M13.0405 9.25044C13.7349 9.14457 14.6217 9.3732 15.2052 9.77063C15.9097 10.2608 16.3911 11.0103 16.5437 11.855C16.7301 12.8666 16.4923 13.7723 15.9182 14.6084C15.816 14.4204 15.3245 13.8367 15.1635 13.6382C14.5574 13.8331 13.8963 14.0444 13.3009 14.2619C13.4393 14.3985 13.6998 14.7421 13.8317 14.9062C14.0556 15.178 14.2175 15.3936 14.419 15.6788C9.40535 16.784 8.78889 9.7197 13.0405 9.25044Z" fill="#004BAD" />
      <path d="M4.43091 20.2317L18.3111 20.2363L22.2136 20.2357C22.9502 20.2348 23.9669 20.2072 24.6804 20.2885L24.6635 20.3074C24.4591 20.3485 24.2298 20.3476 24.0198 20.353C21.7629 20.385 19.479 20.5115 17.2225 20.6013L4.45053 21.0923C4.43007 20.8302 4.43443 20.4992 4.43091 20.2317Z" fill="#F4F6F6" />
      <path d="M20.771 15.6189C21.4591 15.5302 22.0901 16.013 22.1844 16.7003C22.2787 17.3877 21.8012 18.0226 21.1145 18.1226C20.42 18.2237 19.7761 17.7394 19.6806 17.0439C19.5851 16.3485 20.0748 15.7086 20.771 15.6189Z" fill="#F4F6F6" />
    </svg>
  );
}

/* Built-in Squidly SVG mark */
function SquidlyLogo() {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="#603F97" />
      <path
        d="M14 6.5C10.7 6.5 8.5 9.1 8.5 12.2C8.5 14.3 9.6 15.8 10.2 16.5L8.6 20.5C8.4 21 9 21.4 9.4 21.1L11.8 19.2L13.4 21.3C13.7 21.7 14.3 21.7 14.6 21.3L16.2 19.2L18.6 21.1C19 21.4 19.6 21 19.4 20.5L17.8 16.5C18.4 15.8 19.5 14.3 19.5 12.2C19.5 9.1 17.3 6.5 14 6.5Z"
        fill="#F2ECFF"
      />
      <circle cx="11.9" cy="12.2" r="1.25" fill="#4C2F7D" />
      <circle cx="16.1" cy="12.2" r="1.25" fill="#4C2F7D" />
    </svg>
  );
}

/* Built-in Ceeras IT SVG mark */
function CeerasLogo() {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ceeras_mark_bg" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#154684" />
          <stop offset="100%" stopColor="#0F7E7C" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="7" fill="url(#ceeras_mark_bg)" />
      <path
        d="M18.6 10.3C17.6 8.9 16 8.1 14.1 8.1C10.7 8.1 8.2 10.6 8.2 14C8.2 17.4 10.7 19.9 14.1 19.9C16 19.9 17.6 19.1 18.6 17.7"
        stroke="#F4F8FA"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="19.2" cy="14" r="1.5" fill="#6EE7B7" />
    </svg>
  );
}

/* Render simple **bold**, *italic*, and `code` inline tokens safely */
function renderInlineText(text) {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

/* Normalize ANY case study (editorial or legacy portfolioData.js entry) into one uniform editorial shape */
function normalizeCaseStudy(activeId, raw) {
  if (!raw) return null;

  const isSociolinq = activeId === 'hrms-ds' || activeId === 'payroll' || (raw.kicker || '').toLowerCase().includes('sociolinq');
  const isSquidly = activeId === 'squidly';
  const isCeeras = activeId === 'quiz-master';
  const kickerParts = (raw.kicker || '').split('·').map((s) => s.trim());

  const company = raw.company || (isSociolinq ? 'SociolinQ Technologies' : kickerParts[0] || 'Case Study');
  const tagline = raw.tagline || (activeId === 'hrms-ds' ? 'B2B HRMS design system' : kickerParts[1] || 'Product case study');
  const displayTitle = raw.displayTitle || (activeId === 'hrms-ds' ? 'SociolinQ Design System' : raw.title);

  // Build top metadata pill groups from metaPills, meta, or stats
  let metaGroups = raw.metaPills;
  if (!metaGroups) {
    const src = raw.meta || raw.stats || [];
    metaGroups = src.map((m) => ({
      label: m.label,
      pills: Array.isArray(m.pills)
        ? m.pills
        : String(m.value || '')
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
    }));
  }

  // Build normalized editorial sections
  let sections = [];
  if (Array.isArray(raw.sections) && raw.sections.length > 0) {
    // Merge adjacent "Problem" + "My approach" into a crisp single Intro if desired, or keep exact sections
    const hasProblemApproach =
      raw.sections.length >= 2 &&
      raw.sections[0].heading === 'Problem' &&
      raw.sections[1].heading === 'My approach';

    if (hasProblemApproach) {
      sections.push({
        id: 'sec-intro',
        tocLabel: 'Intro',
        heading: raw.title || 'Overview',
        paragraphs: [...(raw.sections[0].paragraphs || []), ...(raw.sections[1].paragraphs || [])],
      });
      raw.sections.slice(2).forEach((s, i) => {
        const defaultLabels = ['Type scale', 'Color tokens', 'Buttons', 'Living in code', 'Impact'];
        sections.push({
          id: s.id || `sec-${i + 2}`,
          tocLabel: s.tocLabel || (activeId === 'hrms-ds' ? defaultLabels[i] : undefined) || s.heading,
          heading: s.heading,
          paragraphs: s.paragraphs || [],
          bullets: s.bullets,
          image: s.image,
          imageAlt: s.imageAlt || s.heading,
          caption: s.caption || s.imageAlt,
          visual: s.visual,
          liveEmbedUrl: s.liveEmbedUrl,
          videoUrl: s.videoUrl,
          videoPoster: s.videoPoster,
        });
      });
    } else {
      sections = raw.sections.map((s, i) => ({
        id: s.id || `sec-${i + 1}`,
        tocLabel: s.tocLabel || s.heading,
        eyebrow: s.eyebrow,
        heading: s.heading,
        paragraphs: s.paragraphs || [],
        bullets: s.bullets,
        specChips: s.specChips,
        phoneStage: s.phoneStage,
        mediaTone: s.mediaTone,
        quizVisual: s.quizVisual,
        visualBeforeCopy: s.visualBeforeCopy,
        image: s.image,
        imageAlt: s.imageAlt || s.heading,
        caption: s.caption || s.imageAlt,
        visual: s.visual,
        liveEmbedUrl: s.liveEmbedUrl,
        videoUrl: s.videoUrl,
        videoPoster: s.videoPoster,
      }));
    }
  } else {
    // Adapt standard portfolioData.js entries (cover / liveEmbedUrl / problem / decisions / outcome)
    if (raw.liveEmbedUrl || raw.cover || raw.problem || raw.summary) {
      sections.push({
        id: 'sec-overview',
        tocLabel: 'Overview',
        heading: raw.problem ? 'Context & problem' : 'Overview',
        paragraphs: [raw.problem || raw.summary].filter(Boolean),
        image: raw.cover,
        imageAlt: raw.title,
        caption: raw.title,
        liveEmbedUrl: raw.liveEmbedUrl,
        videoUrl: raw.videoUrl,
        videoPoster: raw.videoPoster,
      });
    }
    if (raw.decisions || raw.highlights) {
      sections.push({
        id: 'sec-decisions',
        tocLabel: raw.decisions ? 'Decisions' : 'Highlights',
        heading: raw.decisions ? 'Key design decisions' : 'Highlights',
        bullets: raw.decisions || raw.highlights,
      });
    }
    if (raw.outcome) {
      sections.push({
        id: 'sec-impact',
        tocLabel: 'Outcome',
        heading: 'What changed',
        paragraphs: [raw.outcome],
      });
    }
  }

  // Bottom sidebar link: always https://www.sociolinq.com/ for SociolinQ projects unless overridden
  const domainUrl = raw.domainUrl || (isSociolinq ? 'https://www.sociolinq.com/' : raw.linkHref || raw.link || '');
  const domainLabel =
    raw.domainLabel ||
    (isSociolinq
      ? 'sociolinq.com'
      : raw.linkText || (domainUrl.startsWith('http') ? domainUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : ''));

  const workIdx = WORK_ITEMS.findIndex((item) => item.id === activeId);
  const prevItem = workIdx > 0 ? WORK_ITEMS[workIdx - 1] : null;
  const nextItem = workIdx >= 0 && workIdx < WORK_ITEMS.length - 1 ? WORK_ITEMS[workIdx + 1] : null;

  const prevCase = prevItem
    ? { id: prevItem.id, title: prevItem.title, subtitle: prevItem.org }
    : null;
  const nextCase = nextItem
    ? { id: nextItem.id, title: nextItem.title, subtitle: nextItem.org }
    : raw.nextCase || null;

  return {
    company,
    tagline,
    displayTitle,
    isSociolinq,
    isSquidly,
    isCeeras,
    logoText: raw.logoText || company.slice(0, 2).toUpperCase(),
    metaGroups,
    ndaNote: raw.ndaNote,
    sections,
    domainUrl,
    domainLabel,
    prevCase,
    nextCase,
  };
}

/* Looping showcase video that pauses on pointer hover (or tap on touch) with a quiet Pause pill */
function LoopVideoMedia({ src, poster, heading }) {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="cs-media-full" style={{ cursor: 'default' }}>
      <div className={`cs-media-inner is-video${isPaused ? ' is-paused' : ''}`}>
        <video
          className="cs-live-video"
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={(e) => {
            if (!e.currentTarget.matches(':hover')) {
              e.currentTarget.play()?.catch(() => {});
            }
          }}
          onPlay={() => setIsPaused(false)}
          onPlaying={() => setIsPaused(false)}
          onPause={() => setIsPaused(true)}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') e.currentTarget.pause();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== 'touch') e.currentTarget.play()?.catch(() => {});
          }}
          onClick={(e) => {
            if (window.matchMedia?.('(hover: none), (pointer: coarse)').matches) {
              const vid = e.currentTarget;
              if (vid.paused) vid.play()?.catch(() => {});
              else vid.pause();
            }
          }}
          aria-label={`${heading} — screen recording, pauses on hover`}
        />
        <span className="cs-video-pause-badge" aria-hidden="true">
          <Pause size={11} strokeWidth={2.3} />
          <span>Paused</span>
        </span>
      </div>
    </div>
  );
}

export default function CaseStudySheet({ activeId, onClose, onSelectCase }) {
  const mainRef = useRef(null);
  const sheetRef = useRef(null);
  const gooAnchorRef = useRef(null);
  const gooOrbRef = useRef(null);
  const backCursorRef = useRef(null);
  const gooStateRef = useRef({
    active: false,
    raf: 0,
    tx: 44,
    ty: 200,
    orbX: 54,
    orbY: 200,
    velX: 0,
    velY: 0,
    wasDetached: false,
    bounce: 0,
    bounceVel: 0,
    closeEdgeX: null,
  });

  const [activeIdx, setActiveIdx] = useState(0);
  const [edgeHover, setEdgeHover] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const isResume = activeId === 'resume';
  const raw = isResume ? RESUME_CONTENT : activeId ? CASE_STUDIES[activeId] : null;
  const study = useMemo(() => (isResume ? null : normalizeCaseStudy(activeId, raw)), [activeId, isResume, raw]);

  const stepGooBack = useCallback(() => {
    const s = gooStateRef.current;
    s.raf = 0;
    const anchor = gooAnchorRef.current;
    const orb = gooOrbRef.current;
    const icon = backCursorRef.current;
    if (!anchor || !orb || !icon) return;

    const liveEdgeX = sheetRef.current ? sheetRef.current.getBoundingClientRect().left : 44;
    const edgeX = !s.active && s.closeEdgeX != null ? s.closeEdgeX : liveEdgeX;
    const tx = s.active ? Math.max(18, Math.min(edgeX - 4, s.tx)) : edgeX + 22;
    const ty = s.ty;

    const stiffness = s.active ? 0.19 : 0.22;
    const damping = 0.66;
    s.velX = (s.velX + (tx - s.orbX) * stiffness) * damping;
    s.velY = (s.velY + (ty - s.orbY) * stiffness) * damping;
    s.orbX += s.velX;
    s.orbY += s.velY;

    const pull = Math.max(0, edgeX - s.orbX);
    const visibleAmount = Math.max(0, Math.min(1, (edgeX + 20 - s.orbX) / 28));
    const neckRatio = Math.max(0, Math.min(1, pull / 30));
    const stretch = Math.sin(neckRatio * Math.PI) * 0.12;
    const orbScaleX = 0.88 + visibleAmount * 0.12 + stretch + s.bounce;
    const orbScaleY = 0.88 + visibleAmount * 0.12 - stretch * 0.45 + s.bounce;

    const isDetachedNow = s.active && pull > 24;
    if (isDetachedNow && !s.wasDetached) {
      s.bounceVel = 0.085;
      playHoverTick();
    }
    s.wasDetached = isDetachedNow;
    s.bounceVel = (s.bounceVel + (0 - s.bounce) * 0.24) * 0.72;
    s.bounce += s.bounceVel;

    anchor.style.opacity = Math.min(1, visibleAmount * 1.6).toFixed(3);
    anchor.style.transform = `translate3d(${(edgeX + 2).toFixed(1)}px, 0, 0)`;

    orb.style.opacity = Math.min(1, visibleAmount * 1.9).toFixed(3);
    orb.style.transform = `translate3d(${s.orbX.toFixed(1)}px, ${s.orbY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${orbScaleX.toFixed(3)}, ${orbScaleY.toFixed(3)})`;

    const iconOpacity = Math.max(0, Math.min(1, (pull - 8) / 14));
    icon.style.opacity = iconOpacity.toFixed(3);
    icon.setAttribute('data-detached', isDetachedNow ? 'true' : 'false');
    icon.style.transform = `translate3d(${s.orbX.toFixed(1)}px, ${s.orbY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.76 + iconOpacity * 0.24).toFixed(3)})`;

    if (s.active || Math.abs(tx - s.orbX) > 0.5 || Math.abs(s.velX) > 0.15 || Math.abs(s.velY) > 0.15) {
      s.raf = window.requestAnimationFrame(stepGooBack);
    } else {
      anchor.style.opacity = '0';
      orb.style.opacity = '0';
      icon.style.opacity = '0';
      icon.setAttribute('data-detached', 'false');
    }
  }, []);

  const handleDismiss = useCallback(() => {
    playEscKeySound();
    playSheetSlide(false);
    const s = gooStateRef.current;
    s.active = false;
    s.wasDetached = false;
    s.closeEdgeX = sheetRef.current ? sheetRef.current.getBoundingClientRect().left : 52;
    if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
    setEdgeHover(false);
    setLightbox(null);
    onClose?.();
  }, [onClose, stepGooBack]);

  const scrollToSection = useCallback((idx, sectionId) => {
    const main = mainRef.current;
    const el = sectionId ? document.getElementById(sectionId) : null;
    if (!main || !el) return;
    setActiveIdx(idx);
    const top = main.scrollTop + el.getBoundingClientRect().top - main.getBoundingClientRect().top - 36;
    main.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, []);

  // Reset scroll, active nav, and goo state when opening a case study (preserve close retract spring)
  useEffect(() => {
    if (!activeId) return;
    setActiveIdx(0);
    setLightbox(null);
    setEdgeHover(false);
    const s = gooStateRef.current;
    s.active = false;
    s.wasDetached = false;
    s.closeEdgeX = null;
    if (s.raf) {
      window.cancelAnimationFrame(s.raf);
      s.raf = 0;
    }
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [activeId]);

  useEffect(() => {
    const state = gooStateRef.current;
    return () => {
      if (state.raf) {
        window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    };
  }, []);

  // Lock body scroll while sheet is open
  useEffect(() => {
    if (!activeId) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeId]);

  // Keyboard shortcuts: Esc closes lightbox or sheet (with sound); J / K jump sections
  useEffect(() => {
    if (!activeId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (lightbox) {
          playEscKeySound();
          setLightbox(null);
        } else {
          handleDismiss();
        }
        return;
      }
      if (lightbox || !study || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'j' || k === 'k') {
        const next =
          k === 'j'
            ? Math.min(study.sections.length - 1, activeIdx + 1)
            : Math.max(0, activeIdx - 1);
        if (next !== activeIdx && study.sections[next]) {
          e.preventDefault();
          scrollToSection(next, study.sections[next].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, activeIdx, handleDismiss, lightbox, scrollToSection, study]);

  // Track active section while scrolling
  const handleScroll = useCallback(() => {
    const main = mainRef.current;
    if (!main || !study) return;
    const nearBottom = main.scrollTop + main.clientHeight >= main.scrollHeight - 24;
    if (nearBottom) {
      setActiveIdx(study.sections.length - 1);
      return;
    }
    const triggerY = main.scrollTop + main.clientHeight * 0.28;
    let found = 0;
    for (let i = 0; i < study.sections.length; i++) {
      const el = document.getElementById(study.sections[i].id);
      if (el && el.offsetTop <= triggerY) found = i;
    }
    setActiveIdx(found);
  }, [study]);

  return (
    <AnimatePresence>
      {activeId && raw && (
        <div
          className="cs-layer"
          data-open="true"
          onPointerMove={(e) => {
            if (e.pointerType === 'touch' || window.innerWidth <= 900) return;
            const s = gooStateRef.current;
            if (!s.active) {
              s.ty = e.clientY;
              s.orbY = e.clientY;
            }
          }}
        >
          {/* SVG Metaball Goo Filter + Liquid Bubble Detach Layer */}
          <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
            <defs>
              <filter id="csBackGoo" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="8.5" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"
                  result="goo"
                />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>
          <div className="cs-goo-stage" aria-hidden="true">
            <div ref={gooAnchorRef} className="cs-goo-anchor" />
            <div ref={gooOrbRef} className="cs-goo-orb" />
          </div>

          <motion.div
            className="cs-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26 }}
            onClick={handleDismiss}
            aria-hidden="true"
          />

          <button
            className="cs-dismiss-edge"
            type="button"
            aria-label="Close case study sheet"
            onClick={handleDismiss}
            onPointerEnter={(e) => {
              if (e.pointerType === 'touch' || window.innerWidth <= 900) return;
              setEdgeHover(true);
              const s = gooStateRef.current;
              s.closeEdgeX = null;
              const edgeX = sheetRef.current ? sheetRef.current.getBoundingClientRect().left : 44;
              if (!s.active && !s.raf) {
                s.orbX = edgeX + 16;
                s.orbY = e.clientY;
                s.velX = -2.2;
                s.velY = 0;
              }
              s.tx = e.clientX;
              s.ty = e.clientY;
              s.active = true;
              if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'touch' || window.innerWidth <= 900) return;
              const s = gooStateRef.current;
              s.tx = e.clientX;
              s.ty = e.clientY;
              if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
            }}
            onPointerLeave={() => {
              setEdgeHover(false);
              const s = gooStateRef.current;
              s.active = false;
              s.wasDetached = false;
              if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
            }}
          />

          {/* Crisp un-filtered Back arrow riding on detached gooey orb */}
          <div ref={backCursorRef} className="cs-back-cursor" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 256 256" fill="currentColor">
              <path d="M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H51.31l34.35,34.34a8,8,0,0,1-11.32,11.32l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,85.66,45.66L51.31,80H168A64.07,64.07,0,0,1,232,144Z" />
            </svg>
          </div>

          <motion.article
            ref={sheetRef}
            className={`cs-sheet${edgeHover ? ' is-edge-hover' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={isResume ? 'Anuj Dighe Resume' : `${study.company} case study`}
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* LEFT STICKY SIDEBAR */}
            <aside className="cs-sidebar">
              <div className="cs-brand">
                <button
                  className="cs-logo-back"
                  type="button"
                  aria-label="Back to portfolio (Esc)"
                  onClick={handleDismiss}
                >
                  <span className="cs-logo-slot">
                    <span className="cs-logo-mark">
                      {!isResume && study?.isSociolinq ? (
                        <SociolinqLogo />
                      ) : !isResume && study?.isSquidly ? (
                        <SquidlyLogo />
                      ) : !isResume && study?.isCeeras ? (
                        <CeerasLogo />
                      ) : (
                        <span className="cs-logo-fallback">{isResume ? 'AD' : study?.logoText}</span>
                      )}
                    </span>
                    <span className="cs-logo-arrow" aria-hidden="true">
                      <ArrowLeft size={15} strokeWidth={1.85} />
                    </span>
                  </span>
                  <span className="cs-back-reveal" aria-hidden="true">
                    <span className="cs-back-label">Back</span>
                    <span className="cs-back-kbd">Esc</span>
                  </span>
                </button>

                <div className="cs-brand-copy">
                  <div className="cs-company">{isResume ? raw.title : study.company}</div>
                  <div className="cs-tagline">{isResume ? 'Resume · PDF' : study.tagline}</div>
                </div>
              </div>

              {/* Mobile-only circular close button */}
              <div className="cs-mobile-utils">
                <button
                  className="cs-mobile-esc"
                  type="button"
                  aria-label="Close sheet"
                  onClick={handleDismiss}
                >
                  <X size={16} strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>

              {!isResume && study.sections.length > 0 && (
                <nav className="cs-nav" aria-label="Case study sections">
                  {study.sections.map((sec, idx) => (
                    <button
                      key={sec.id}
                      type="button"
                      className={`cs-nav-item${idx === activeIdx ? ' is-active' : ''}`}
                      onClick={() => scrollToSection(idx, sec.id)}
                    >
                      {sec.tocLabel}
                    </button>
                  ))}
                </nav>
              )}

              <div className="cs-sidebar-foot">
                {isResume ? (
                  <a className="cs-domain" href={raw.pdfUrl} download={raw.fileName}>
                    Download PDF
                  </a>
                ) : study.domainUrl ? (
                  <a
                    className="cs-domain"
                    href={study.domainUrl}
                    target={study.domainUrl.startsWith('http') ? '_blank' : undefined}
                    rel={study.domainUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    {study.domainLabel}
                  </a>
                ) : (
                  study.domainLabel && <span className="cs-domain">{study.domainLabel}</span>
                )}
              </div>
            </aside>

            {/* RIGHT-ALIGNED SCROLLABLE EDITORIAL STREAM */}
            <main ref={mainRef} className="cs-main" onScroll={handleScroll}>
              <div className="cs-stream">
                {isResume ? (
                  <>
                    <header className="cs-hero-header">
                      <h1 className="cs-page-title">Resume</h1>
                      <div className="cs-resume-actions">
                        <a className="cs-action-btn" href={raw.pdfUrl} download={raw.fileName}>
                          <Download size={14} strokeWidth={1.8} />
                          <span>Download PDF</span>
                        </a>
                        <a
                          className="cs-action-btn"
                          href={raw.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>Open in new tab</span>
                          <ArrowUpRight size={14} strokeWidth={1.8} />
                        </a>
                      </div>
                    </header>
                    <section className="cs-section">
                      <figure
                        className="cs-media-full"
                        onClick={() =>
                          setLightbox({ src: raw.pdfPageImg, alt: 'Anuj Dighe Resume', cap: raw.fileName })
                        }
                      >
                        <div className="cs-media-inner">
                          <img src={raw.pdfPageImg} alt="Anuj Dighe Product Designer Resume" />
                        </div>
                      </figure>
                    </section>
                  </>
                ) : (
                  <>
                    <header className="cs-hero-header">
                      <h1 className="cs-page-title">{study.displayTitle}</h1>

                      {study.metaGroups.length > 0 && (
                        <div className="cs-meta-top" aria-label="Project metadata">
                          {study.metaGroups.map((group) => (
                            <div key={group.label} className="cs-meta-group">
                              <span className="cs-meta-label">{group.label}</span>
                              <div className="cs-meta-pills">
                                {group.pills.map((pill) => (
                                  <span key={pill} className="cs-pill">
                                    {pill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {study.ndaNote && (
                        <div className="cs-nda-note" role="note" aria-label="Confidentiality notice">
                          <Lock size={15} strokeWidth={2} aria-hidden="true" />
                          <span>{study.ndaNote}</span>
                        </div>
                      )}
                    </header>

                    {study.sections.map((sec) => (
                      <section key={sec.id} id={sec.id} className="cs-section">
                        {sec.liveEmbedUrl && (
                          <div className="cs-media-full" style={{ cursor: 'default' }}>
                            <div className="cs-media-inner">
                              <iframe
                                className="cs-live-embed"
                                src={sec.liveEmbedUrl}
                                title={sec.heading}
                                loading="lazy"
                              />
                            </div>
                          </div>
                        )}

                        {sec.videoUrl && (
                          <LoopVideoMedia
                            src={sec.videoUrl}
                            poster={sec.videoPoster}
                            heading={sec.heading}
                          />
                        )}

                        {sec.visual && <PayrollFigure kind={sec.visual} />}

                        {sec.quizVisual && sec.visualBeforeCopy && (
                          <QuizMasterFigure kind={sec.quizVisual} onZoom={setLightbox} />
                        )}

                        {sec.phoneStage && (
                          <div className="cs-media-full has-phone-stage">
                            <div
                              className={`cs-phone-stage${sec.phoneStage.layout === 'pair' ? ' is-pair' : ''}`}
                            >
                              {sec.phoneStage.items.map((phone) => (
                                <figure
                                  key={phone.src}
                                  className="cs-phone-card"
                                  onClick={() =>
                                    setLightbox({
                                      src: phone.src,
                                      alt: phone.alt,
                                      cap: phone.cap || phone.alt,
                                    })
                                  }
                                >
                                  <img src={phone.src} alt={phone.alt} loading="lazy" />
                                </figure>
                              ))}
                            </div>
                          </div>
                        )}

                        {sec.image && (
                          <figure
                            className={`cs-media-full${sec.mediaTone === 'farewell' ? ' is-farewell' : ''}`}
                            onClick={() => {
                              setLightbox({
                                src: sec.image,
                                alt: sec.imageAlt || sec.heading,
                                cap: sec.caption || sec.imageAlt || sec.heading,
                              });
                            }}
                          >
                            {sec.mediaTone === 'farewell' ? (
                              <div className="cs-farewell-inner">
                                <img src={sec.image} alt={sec.imageAlt || sec.heading} loading="lazy" />
                              </div>
                            ) : (
                              <div
                                className={`cs-media-inner${sec.mediaTone === 'purple' ? ' is-purple' : ''}`}
                              >
                                <img src={sec.image} alt={sec.imageAlt || sec.heading} loading="lazy" />
                              </div>
                            )}
                          </figure>
                        )}

                        <div className="cs-copy">
                          {sec.eyebrow && <span className="cs-sec-eyebrow">{sec.eyebrow}</span>}
                          {sec.heading && <h2>{sec.heading}</h2>}
                          {sec.paragraphs?.map((p, i) => (
                            <p key={i}>{renderInlineText(p)}</p>
                          ))}
                          {sec.specChips && sec.specChips.length > 0 && (
                            <div className="cs-spec-strip">
                              {sec.specChips.map((chip) => (
                                <span key={chip.label} className="cs-spec-chip">
                                  <strong>{chip.label}</strong> {chip.value}
                                </span>
                              ))}
                            </div>
                          )}
                          {sec.bullets && sec.bullets.length > 0 && (
                            <ul className="cs-list">
                              {sec.bullets.map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {sec.quizVisual && !sec.visualBeforeCopy && (
                          <QuizMasterFigure kind={sec.quizVisual} onZoom={setLightbox} />
                        )}
                      </section>
                    ))}

                    {(study.prevCase || study.nextCase) && onSelectCase && (
                      <section className="cs-section">
                        <div
                          className={`cs-pager${
                            study.prevCase && study.nextCase ? ' has-both' : ' is-single'
                          }`}
                        >
                          {study.prevCase && (
                            <button
                              type="button"
                              className="cs-next-card is-prev"
                              data-ui-sound="custom"
                              onClick={() => {
                                playTileOpen(2);
                                onSelectCase(study.prevCase.id);
                              }}
                            >
                              <div className="cs-pager-copy">
                                <span className="cs-next-kicker">Previous</span>
                                <div className="cs-next-title">{study.prevCase.title}</div>
                                {study.prevCase.subtitle && (
                                  <div className="cs-next-sub">{study.prevCase.subtitle}</div>
                                )}
                              </div>
                              <ArrowLeft size={20} strokeWidth={1.75} className="cs-pager-arrow" aria-hidden="true" />
                            </button>
                          )}

                          {study.nextCase && (
                            <button
                              type="button"
                              className="cs-next-card is-next"
                              data-ui-sound="custom"
                              onClick={() => {
                                playTileOpen(4);
                                onSelectCase(study.nextCase.id);
                              }}
                            >
                              <div className="cs-pager-copy">
                                <span className="cs-next-kicker">Next</span>
                                <div className="cs-next-title">{study.nextCase.title}</div>
                                {study.nextCase.subtitle && (
                                  <div className="cs-next-sub">{study.nextCase.subtitle}</div>
                                )}
                              </div>
                              <ArrowRight size={20} strokeWidth={1.75} className="cs-pager-arrow" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>
            </main>
          </motion.article>

          {/* Click-to-Zoom Lightbox */}
          <AnimatePresence>
            {lightbox && (
              <motion.div
                className="cs-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label="Zoomed image"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => {
                  playEscKeySound();
                  setLightbox(null);
                }}
              >
                <img src={lightbox.src} alt={lightbox.alt} />
                {lightbox.cap && <span className="cs-lightbox-cap">{lightbox.cap}</span>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
}
