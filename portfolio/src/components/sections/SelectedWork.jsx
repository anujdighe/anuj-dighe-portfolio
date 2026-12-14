import React from 'react';
import { motion } from 'framer-motion';
import { WORK_ITEMS, DEMO_VERSION } from '../../data/portfolioData';
import { playTileOpen } from '../../engines/audioEngine';
import { EASE, DURATION, VIEWPORT_ONCE } from '../../theme/motion';
import { useWorkCursor } from '../../hooks/useWorkCursor';
import DitherCanvas from '../ui/DitherCanvas';
import FloatingCursor from '../ui/FloatingCursor';

export default function SelectedWork({ onSelectCase, onSelectExperiment, isOverlayOpen = false }) {
  const { cursorRef, hideCursor } = useWorkCursor(isOverlayOpen);

  const handleOpenItem = (item) => {
    hideCursor();
    // Each tile lands on its own pentatonic note (01 → G4, 02 → A4, ...).
    const variant = Math.max(0, (parseInt(item.index, 10) || 1) - 1) % 5;
    playTileOpen(variant);
    if (item.openDemo && onSelectExperiment) {
      onSelectExperiment(item.id);
    } else {
      onSelectCase(item.id);
    }
  };

  return (
    <>
      <section className="grid-band" id="work" aria-label="Selected Work">
        <div className="grid-cell section-bar">
          <div className="section-title-group">
            <h2 className="section-heading">Selected Work</h2>
          </div>
        </div>
      </section>

      <section className="grid-band" id="workGridBand" aria-label="Selected work case studies">
        <div className="grid-cell">
          <div className="work-grid" id="workGrid">
            {WORK_ITEMS.map((item, idx) => (
              <motion.article
                key={item.id}
                className={`project-card${idx === WORK_ITEMS.length - 1 ? ' is-last-visible' : ''}`}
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
                      <span>{item.org}</span>
                    </div>
                    <h3 className="project-title">{item.title}</h3>
                    <p className="project-desc">{item.desc}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <FloatingCursor cursorRef={cursorRef} label="View" />
    </>
  );
}
