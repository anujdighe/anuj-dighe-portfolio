import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { CASE_STUDIES, RESUME_CONTENT } from '../../data/portfolioData';
import { playFilterClick } from '../../engines/audioEngine';
import PayrollFigure from '../ui/PayrollFigure';

const EDITORIAL_SHORT_LABELS = [
  'Problem',
  'My approach',
  'Type scale',
  'Color tokens',
  'Buttons',
  'Living in code',
  'What changed',
];

export default function CaseStudySheet({ activeId, onClose, onSelectCase }) {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const sheetRef = useRef(null);
  const gooAnchorRef = useRef(null);
  const gooOrbRef = useRef(null);
  const backCursorRef = useRef(null);
  const gooStateRef = useRef({
    active: false,
    raf: 0,
    tx: 76,
    ty: 200,
    orbX: 94,
    orbY: 200,
    velX: 0,
    velY: 0,
    wasDetached: false,
    bounce: 0,
    bounceVel: 0,
    closeEdgeX: null,
  });

  const [hoverDismiss, setHoverDismiss] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [lightboxImg, setLightboxImg] = useState(null);

  // Refs mirror the latest values so the global Escape/ j / k listener can stay
  // mounted for the whole sheet lifetime without re-running (and resetting scroll) on each tick.
  const activeSectionRef = useRef(0);
  const tocItemsRef = useRef([]);
  const lightboxRef = useRef(null);
  const onCloseRef = useRef(onClose);

  activeSectionRef.current = activeSection;
  lightboxRef.current = lightboxImg;
  onCloseRef.current = onClose;

  const isResume = activeId === 'resume';
  const data = isResume ? RESUME_CONTENT : activeId ? CASE_STUDIES[activeId] : null;
  const isEditorial = Boolean(data && !isResume && data.sections && data.sections.length > 0);

  // Build exact TOC items matching the reference HTML
  const tocItems = data
    ? isResume
      ? [{ id: 'res-pdf-doc', label: 'Resume PDF' }]
      : isEditorial
        ? [
            { id: 'cs-sec-overview', label: 'Overview' },
            ...data.sections.map((s, i) => ({
              id: `cs-sec-${i + 1}`,
              label: s.shortLabel || EDITORIAL_SHORT_LABELS[i] || s.heading,
            })),
          ]
        : [
            { id: 'cs-sec-overview', label: 'Overview' },
            ...(data.problem || data.summary ? [{ id: 'cs-sec-problem', label: 'Context & Problem' }] : []),
            ...(data.decisions || data.highlights ? [{ id: 'cs-sec-decisions', label: 'Design Decisions' }] : []),
            ...(data.outcome ? [{ id: 'cs-sec-outcome', label: 'Outcome' }] : []),
          ]
    : [];

  tocItemsRef.current = tocItems;

  const stepGooBack = () => {
    const s = gooStateRef.current;
    s.raf = 0;
    const anchor = gooAnchorRef.current;
    const orb = gooOrbRef.current;
    const icon = backCursorRef.current;
    if (!anchor || !orb || !icon) return;

    // While closing, keep the goo anchored to the edge where it was clicked so it
    // retracts into the edge instead of chasing the departing sheet across the screen.
    const liveEdgeX = sheetRef.current ? sheetRef.current.getBoundingClientRect().left : 76;
    const edgeX = !s.active && s.closeEdgeX != null ? s.closeEdgeX : liveEdgeX;
    const tx = s.active ? Math.max(22, Math.min(edgeX - 6, s.tx)) : edgeX + 24;
    const ty = s.ty;

    const stiffness = s.active ? 0.19 : 0.22;
    const damping = 0.66;
    s.velX = (s.velX + (tx - s.orbX) * stiffness) * damping;
    s.velY = (s.velY + (ty - s.orbY) * stiffness) * damping;
    s.orbX += s.velX;
    s.orbY += s.velY;

    const pull = Math.max(0, edgeX - s.orbX);
    const visibleAmount = Math.max(0, Math.min(1, (edgeX + 20 - s.orbX) / 28));
    const neckRatio = Math.max(0, Math.min(1, pull / 42));
    const stretch = Math.sin(neckRatio * Math.PI) * 0.12;
    const orbScaleX = 0.88 + visibleAmount * 0.12 + stretch + s.bounce;
    const orbScaleY = 0.88 + visibleAmount * 0.12 - stretch * 0.45 + s.bounce;

    const isDetachedNow = s.active && pull > 36;
    if (isDetachedNow && !s.wasDetached) {
      s.bounceVel = 0.085;
      playFilterClick();
    }
    s.wasDetached = isDetachedNow;
    s.bounceVel = (s.bounceVel + (0 - s.bounce) * 0.24) * 0.72;
    s.bounce += s.bounceVel;

    anchor.style.opacity = Math.min(1, visibleAmount * 1.6).toFixed(3);
    anchor.style.transform = `translate3d(${(edgeX + 2).toFixed(1)}px, 0, 0)`;

    orb.style.opacity = Math.min(1, visibleAmount * 1.9).toFixed(3);
    orb.style.transform = `translate3d(${s.orbX.toFixed(1)}px, ${s.orbY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${orbScaleX.toFixed(3)}, ${orbScaleY.toFixed(3)})`;

    const iconOpacity = Math.max(0, Math.min(1, (pull - 10) / 18));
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
  };

  const scrollToSection = (id) => {
    const scroller = window.innerWidth <= 960 ? contentRef.current : scrollRef.current;
    if (!scroller) return;
    const target = scroller.querySelector(`#${id}`);
    if (!target) return;
    const top = scroller.scrollTop + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 48;
    scroller.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.max(0, Math.min(100, (el.scrollTop / maxScroll) * 100));
    setProgressPct(pct);

    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 28 && tocItems.length > 0) {
      setActiveSection(tocItems.length - 1);
      return;
    }

    const triggerY = el.getBoundingClientRect().top + el.clientHeight * 0.3;
    let current = 0;
    tocItems.forEach((item, idx) => {
      const node = el.querySelector(`#${item.id}`);
      if (node && node.getBoundingClientRect().top <= triggerY) {
        current = idx;
      }
    });
    setActiveSection(current);
  };

  useEffect(() => {
    if (!activeId) return;
    document.body.style.overflow = 'hidden';
    setActiveSection(0);
    setProgressPct(0);
    setHoverDismiss(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (contentRef.current) contentRef.current.scrollTop = 0;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxRef.current) setLightboxImg(null);
        else onCloseRef.current();
        return;
      }
      if (!lightboxRef.current && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const items = tocItemsRef.current;
        const idx = activeSectionRef.current;
        const k = e.key.toLowerCase();
        if (k === 'j' && idx < items.length - 1) {
          e.preventDefault();
          scrollToSection(items[idx + 1].id);
          playFilterClick();
        } else if (k === 'k' && idx > 0) {
          e.preventDefault();
          scrollToSection(items[idx - 1].id);
          playFilterClick();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeId]);

  const stepLabel = tocItems.length
    ? `${String(activeSection + 1).padStart(2, '0')} / ${String(tocItems.length).padStart(2, '0')}`
    : '';

  return (
    <AnimatePresence>
      {data && (
        <motion.div
          key="cs-layer"
          className="cs-layer"
          id="csLayer"
          data-open="true"
          initial={false}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch' || window.innerWidth <= 960) return;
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

          {/* Left-edge hover dismiss strip */}
          <button
            type="button"
            className="cs-dismiss"
            aria-label="Close case study"
            onClick={() => {
              setHoverDismiss(false);
              const s = gooStateRef.current;
              s.active = false;
              s.wasDetached = false;
              // Freeze the goo's anchor edge, then let it retract with its spring
              // while the sheet slides out — no one-frame pop on close.
              s.closeEdgeX = sheetRef.current ? sheetRef.current.getBoundingClientRect().left : 76;
              if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
              onClose();
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === 'touch' || window.innerWidth <= 960) return;
              setHoverDismiss(true);
              const s = gooStateRef.current;
              s.closeEdgeX = null;
              const edgeX = sheetRef.current ? sheetRef.current.getBoundingClientRect().left : 68;
              if (!s.active && !s.raf) {
                s.orbX = edgeX + 18;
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
              if (e.pointerType === 'touch' || window.innerWidth <= 960) return;
              const s = gooStateRef.current;
              s.tx = e.clientX;
              s.ty = e.clientY;
              if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
            }}
            onPointerLeave={() => {
              setHoverDismiss(false);
              const s = gooStateRef.current;
              s.active = false;
              s.wasDetached = false;
              if (!s.raf) s.raf = window.requestAnimationFrame(stepGooBack);
            }}
          />

          {/* Crisp un-filtered Back arrow riding on detached gooey orb */}
          <div
            ref={backCursorRef}
            className={`cs-back-cursor${hoverDismiss ? ' is-visible' : ''}`}
            aria-hidden="true"
          >
            <svg width="17" height="17" viewBox="0 0 256 256" fill="currentColor">
              <path d="M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H51.31l34.35,34.34a8,8,0,0,1-11.32,11.32l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,85.66,45.66L51.31,80H168A64.07,64.07,0,0,1,232,144Z" />
            </svg>
          </div>

          <motion.article
            ref={sheetRef}
            className="cs-sheet"
            id="csSheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawerTitle"
            initial={{ x: '100%' }}
            animate={{ x: hoverDismiss ? 8 : 0 }}
            exit={{
              x: '100%',
              // Softer spring than entry: the settle tail happens as a vanishing
              // sliver at the screen edge, so the close needs ~25% more wall
              // time for its visible motion to match the open.
              transition: { type: 'spring', stiffness: 200, damping: 27, mass: 0.9 },
            }}
            transition={{ type: 'spring', stiffness: 320, damping: 34, mass: 0.9 }}
            style={{ pointerEvents: 'auto' }}
          >
            <div className="cs-drag-handle" aria-hidden="true" />
            <div className="cs-top-fade" style={{ opacity: progressPct > 1 ? 1 : 0 }} aria-hidden="true" />

            <div className="cs-content" ref={contentRef} onScroll={handleScroll}>
              {/* Fixed Left Progress Sidebar Rail */}
              <aside className="cs-rail">
                <div className="cs-rail-top">
                  <button type="button" className="cs-rail-back" onClick={onClose} aria-label="Back to portfolio">
                    <svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                      <path d="M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H51.31l34.35,34.34a8,8,0,0,1-11.32,11.32l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,85.66,45.66L51.31,80H168A64.07,64.07,0,0,1,232,144Z" />
                    </svg>
                    <span>Back</span>
                  </button>
                  <div>
                    <div className="cs-rail-kicker">{data.kicker}</div>
                    <div className="cs-rail-title">{data.shortTitle || data.title}</div>
                  </div>
                </div>

                {tocItems.length > 0 && (
                  <div className="cs-toc-wrap" id="csTocWrap">
                    <div className="cs-toc-status">
                      <span>{stepLabel}</span>
                      <span className="cs-toc-pct">{Math.round(progressPct)}%</span>
                    </div>
                    <nav className="cs-toc" aria-label="Case study sections">
                      <div className="cs-toc-track" aria-hidden="true">
                        <div className="cs-toc-fill" style={{ height: `${progressPct}%` }} />
                      </div>
                      <div className="cs-toc-list">
                        {tocItems.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            className="cs-toc-item"
                            aria-current={activeSection === idx ? 'true' : undefined}
                            onClick={() => scrollToSection(item.id)}
                          >
                            <span className="cs-toc-idx">{String(idx + 1).padStart(2, '0')}</span>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </nav>
                  </div>
                )}

                <div className="cs-rail-foot">
                  <div id="drawerFooter">
                    {isResume ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                        <a
                          href={data.pdfUrl || './assets/Anuj_Dighe_Product_Designer.pdf'}
                          download="Anuj_Dighe_Product_Designer.pdf"
                          className="btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                        >
                          <Download className="lucide" aria-hidden="true" />
                          <span>Download PDF</span>
                        </a>
                        <a
                          href="https://www.linkedin.com/in/anujdighe/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline"
                          style={{ width: '100%', justifyContent: 'center' }}
                        >
                          <span>LinkedIn</span>
                          <ArrowUpRight className="lucide" aria-hidden="true" />
                        </a>
                      </div>
                    ) : (
                      (data.linkHref || data.link) && (
                        <a
                          href={data.linkHref || data.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline"
                          style={{ width: '100%', justifyContent: 'center' }}
                        >
                          <span>{data.linkText || 'View Original on Framer'}</span>
                          <ArrowUpRight className="lucide" aria-hidden="true" />
                        </a>
                      )
                    )}
                  </div>
                  <div className="cs-rail-hint">Hover left edge or press ESC</div>
                </div>
              </aside>

              {/* Independent Scrollable Editorial Column */}
              <main className="cs-main" id="csMain" ref={scrollRef} onScroll={handleScroll}>
                <div className="cs-main-inner" id="drawerBody">
                  {isResume ? (
                    <section id="res-pdf-doc" className="resume-pdf-wrap">
                      <div className="resume-pdf-toolbar">
                        <span className="resume-pdf-meta">
                          {data.fileName || 'Anuj_Dighe_Product_Designer.pdf'} · 1 Page · Click sheet to zoom
                        </span>
                        <div className="resume-pdf-actions">
                          <a
                            href={data.pdfUrl || './assets/Anuj_Dighe_Product_Designer.pdf'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-outline"
                            style={{ height: '32px', padding: '0 12px', fontSize: '12px' }}
                          >
                            <span>Open PDF</span>
                            <ArrowUpRight className="lucide" aria-hidden="true" />
                          </a>
                          <a
                            href={data.pdfUrl || './assets/Anuj_Dighe_Product_Designer.pdf'}
                            download="Anuj_Dighe_Product_Designer.pdf"
                            className="btn-primary"
                            style={{ height: '32px', padding: '0 12px', fontSize: '12px' }}
                          >
                            <Download className="lucide" aria-hidden="true" />
                            <span>Download PDF</span>
                          </a>
                        </div>
                      </div>
                      <figure className="resume-pdf-sheet" style={{ margin: 0 }}>
                        <img
                          src={data.pdfPageImg || './assets/resume_page_1.webp'}
                          alt="Anuj Dighe — Product & UI/UX Designer Resume PDF"
                          onClick={() =>
                            setLightboxImg({
                              src: data.pdfPageImg || './assets/resume_page_1.webp',
                              alt: 'Anuj Dighe — Product & UI/UX Designer Resume PDF',
                            })
                          }
                        />
                      </figure>
                    </section>
                  ) : isEditorial ? (
                    <>
                      <section id="cs-sec-overview" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                        <h2 className="drawer-title" id="drawerTitle">
                          {data.title}
                        </h2>
                        {data.lead && <p className="cs-lead">{data.lead}</p>}
                        {data.meta && (
                          <div className="cs-meta-grid">
                            {data.meta.map((m) => (
                              <div className="cs-meta-cell" key={m.label}>
                                <span>{m.label}</span>
                                <p>{m.value}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      <div className="cs-editorial">
                        {data.sections.map((sec, idx) => {
                          const prev = data.sections[idx - 1];
                          if (sec.group && prev && prev.group === sec.group) return null;

                          const group = sec.group
                            ? data.sections.reduce(
                                (acc, s, i) => (s.group === sec.group ? [...acc, { s, i }] : acc),
                                []
                              )
                            : [{ s: sec, i: idx }];

                          return (
                            <div
                              className={sec.group ? 'cs-editorial-group' : 'cs-editorial-row'}
                              key={sec.heading}
                            >
                              {group.map(({ s, i }) => (
                                <section className="cs-editorial-section" id={`cs-sec-${i + 1}`} key={s.heading}>
                                  <h3>{s.heading}</h3>
                                  {s.paragraphs && s.paragraphs.map((p, pi) => <p key={pi}>{p}</p>)}
                                  {s.visual && <PayrollFigure kind={s.visual} />}
                                  {s.image && (
                                    <figure className="cs-editorial-fig">
                                      <img
                                        src={s.image}
                                        alt={s.imageAlt || s.heading}
                                        loading="lazy"
                                        onClick={() =>
                                          setLightboxImg({ src: s.image, alt: s.imageAlt || s.heading })
                                        }
                                      />
                                    </figure>
                                  )}
                                </section>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>
                      <section id="cs-sec-overview" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <h2 className="drawer-title" id="drawerTitle">
                          {data.title}
                        </h2>
                        {data.lead && <p className="cs-lead">{data.lead}</p>}

                        {data.liveEmbedUrl ? (
                          <div className="cs-live-embed">
                            <div className="cs-live-bar">
                              <div className="cs-live-bar-left">
                                <span className="cs-live-dot" />
                                <span>Live Interactive</span>
                                {data.liveHint && <span className="cs-live-hint">· {data.liveHint}</span>}
                              </div>
                              <a
                                href={data.liveEmbedUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cs-live-open-btn"
                              >
                                <span>Fullscreen</span>
                                <ArrowUpRight size={12} aria-hidden="true" />
                              </a>
                            </div>
                            <iframe
                              className="cs-live-frame"
                              src={data.liveEmbedUrl}
                              title={data.title}
                              allow="autoplay"
                            />
                          </div>
                        ) : (
                          data.cover && <img className="drawer-cover" src={data.cover} alt={`${data.title} showcase`} />
                        )}

                        {data.stats && (
                          <div className="drawer-stats">
                            {data.stats.map((s) => (
                              <div className="drawer-stat" key={s.label}>
                                <span>{s.label}</span>
                                <p>{s.value}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {data.meta && !data.stats && (
                          <div className="cs-meta-grid">
                            {data.meta.map((m) => (
                              <div className="cs-meta-cell" key={m.label}>
                                <span>{m.label}</span>
                                <p>{m.value}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      {(data.problem || data.summary) && (
                        <section className="cs-block" id="cs-sec-problem">
                          <h4>Context &amp; Problem</h4>
                          <p>{data.problem || data.summary}</p>
                          {data.challenge && <p style={{ marginTop: '12px' }}>{data.challenge}</p>}
                        </section>
                      )}

                      {(data.decisions || data.highlights) && (
                        <section className="cs-block" id="cs-sec-decisions">
                          <h4>Key Design Decisions</h4>
                          <ul>
                            {(data.decisions || data.highlights).map((d, i) => (
                              <li key={i}>{d}</li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {data.outcome && (
                        <section className="cs-block" id="cs-sec-outcome">
                          <h4>Outcome</h4>
                          <p>{data.outcome}</p>
                        </section>
                      )}
                    </>
                  )}

                  {data.nextCase && (
                    <button
                      type="button"
                      className="cs-next-card"
                      onClick={() => onSelectCase(data.nextCase.id)}
                    >
                      <div className="cs-next-left">
                        <img className="cs-next-thumb" src={data.nextCase.image || data.nextCase.cover || './assets/proj_payroll.webp'} alt="" />
                        <div>
                          <div className="cs-next-kicker">Next Case Study</div>
                          <div className="cs-next-title">{data.nextCase.title}</div>
                          <div className="cs-next-sub">{data.nextCase.subtitle}</div>
                        </div>
                      </div>
                      <ArrowRight className="lucide cs-next-arrow" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </main>
            </div>
          </motion.article>

          <AnimatePresence>
            {lightboxImg && (
              <motion.div
                className="cs-lightbox is-open"
                role="dialog"
                aria-modal="true"
                aria-label="Zoomed case study visual"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setLightboxImg(null)}
              >
                <motion.img
                  src={lightboxImg.src}
                  alt={lightboxImg.alt}
                  initial={{ scale: 0.94 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.96 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                />
                <span className="cs-lightbox-cap">{lightboxImg.alt}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
