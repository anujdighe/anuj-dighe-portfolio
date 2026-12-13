import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { WORK_GROUPS, DEMO_VERSION } from '../../data/portfolioData';
import { playTileOpen } from '../../engines/audioEngine';
import { EASE, DURATION, VIEWPORT_ONCE } from '../../theme/motion';
import { useWorkCursor } from '../../hooks/useWorkCursor';
import DitherCanvas from '../ui/DitherCanvas';
import FloatingCursor from '../ui/FloatingCursor';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'work', label: 'Work' },
  { id: 'experiments', label: 'Experiments' },
];

export default function SelectedWork({ onSelectCase, onSelectExperiment, isOverlayOpen = false }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const tabsRef = useRef(null);
  const pillRef = useRef(null);
  const trailRef = useRef(null);
  const { cursorRef, hideCursor } = useWorkCursor(isOverlayOpen);

  useEffect(() => {
    const syncGooey = (animate) => {
      const container = tabsRef.current;
      const pill = pillRef.current;
      const trail = trailRef.current;
      if (!container || !pill || !trail) return;
      const activeBtn = container.querySelector('.filter-tab.active');
      if (!activeBtn) return;

      // The gooey track spans the container's padding box, so offsetLeft already
      // lines the pill up with the tab (no extra padding offset).
      const x = activeBtn.offsetLeft;
      const w = activeBtn.offsetWidth;
      pill.style.transition = animate ? '' : 'none';
      trail.style.transition = animate ? '' : 'none';
      pill.style.width = `${w}px`;
      pill.style.transform = `translate3d(${x}px, 0, 0)`;
      trail.style.width = `${w}px`;
      trail.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    syncGooey(true);
    const onResize = () => syncGooey(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeFilter]);

  const showWork = activeFilter === 'all' || activeFilter === 'work';
  const showExperiments = activeFilter === 'all' || activeFilter === 'experiments';

  const handleOpenItem = (item) => {
    hideCursor();
    // Each tile lands on its own pentatonic note (01 → G4, 02 → A4, ...).
    const variant = Math.max(0, (parseInt(item.index, 10) || 1) - 1) % 5;
    playTileOpen(variant);
    if (item.id === 'frog-pond' || item.openDemo) {
      if (onSelectExperiment) onSelectExperiment(item.id);
      else onSelectCase(item.id);
    } else {
      onSelectCase(item.id);
    }
  };

  const renderCard = (item, isLastInList = false) => (
    <motion.article
      key={item.id}
      className={`project-card${isLastInList ? ' is-last-visible' : ''}`}
      data-category={item.category}
      data-case={item.id}
      data-ui-sound="custom"
      tabIndex={0}
      role="button"
      aria-label={`View ${item.title}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: DURATION.reveal, ease: EASE.out }}
      onClick={() => handleOpenItem(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpenItem(item);
        }
      }}
    >
      <div
        className={`dither-stage${item.demo ? ' has-demo' : ''}${
          item.dither ? '' : ' is-plain'
        }${item.mobileShot ? ' is-mobile-shot' : ''}`}
      >
        {item.dither && <DitherCanvas id={item.id} />}
        <div className="stage-vignette" aria-hidden="true" />
        {item.demo ? (
          <div className="project-shot is-demo">
            <iframe
              className="demo-frame"
              src={`./demos/${item.demo}.html?v=${DEMO_VERSION}`}
              title={`${item.title} interactive demo`}
              loading="lazy"
              allowTransparency="true"
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>
        ) : (
          <div className="project-shot">
            <img src={item.image} alt={item.imageAlt} loading="lazy" />
          </div>
        )}
      </div>
      <div className="project-meta">
        <div className="project-meta-left">
          <div className="project-kicker">
            <span className="project-idx">{item.index}</span>
            <span>{item.tag}</span>
            <span>·</span>
            <span>{item.org}</span>
          </div>
          <h3 className="project-title">{item.title}</h3>
          <p className="project-desc">{item.desc}</p>
        </div>
        <div className="project-meta-right">
          <span className="project-metric">{item.metric}</span>
        </div>
      </div>
    </motion.article>
  );

  return (
    <>
      <section className="grid-band" id="work" aria-label="Work">
        <div className="grid-cell section-bar">
          <div className="section-title-group">
            <span className="section-index">01</span>
            <h2 className="section-heading">Work</h2>
          </div>

          <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
            <defs>
              <filter id="liquidGooey">
                <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                  result="goo"
                />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>

          <div className="filter-tabs" id="filterTabs" ref={tabsRef} role="tablist" aria-label="Filter work and experiments">
            <div className="gooey-track" aria-hidden="true">
              <div className="gooey-trail" ref={trailRef} />
              <div className="gooey-pill" ref={pillRef} />
            </div>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                data-filter={f.id}
                className={`filter-tab${activeFilter === f.id ? ' active' : ''}`}
                role="tab"
                aria-selected={String(activeFilter === f.id)}
                onClick={() => {
                  setActiveFilter(f.id);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {showWork && (
        <section className="grid-band" id="workGridBand" aria-label="Professional case studies">
          <div className="grid-cell">
            <div className="work-grid" id="workGrid">
              {WORK_GROUPS.sociolinq.map((item) => renderCard(item, false))}
            </div>
          </div>
        </section>
      )}

      {showExperiments && (
        <section className="grid-band" id="experimentsGridBand" aria-label="Experiment showcases">
          <div className="grid-cell">
            <div className="work-grid" id="experimentsGrid">
              {WORK_GROUPS.standalone.map((item, idx) =>
                renderCard(item, idx === WORK_GROUPS.standalone.length - 1)
              )}
            </div>
          </div>
        </section>
      )}

      <FloatingCursor cursorRef={cursorRef} label="View" />
    </>
  );
}
