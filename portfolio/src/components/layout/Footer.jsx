import React, { useEffect, useRef } from 'react';
import CopyEmailButton from '../ui/CopyEmailButton';
import SignatureMark from '../ui/SignatureMark';
import { mountFooterMeadow } from '../../engines/footerMeadow';

const GRID_STAR = 'M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8Z';

function GridNode({ position }) {
  return (
    <span className={`grid-node ${position}`} aria-hidden="true">
      <svg viewBox="0 0 12 12" fill="currentColor">
        <path d={GRID_STAR} />
      </svg>
    </span>
  );
}

export default function Footer({ emailCopied, onCopyEmail, theme = 'dark', onToggleTheme, idSuffix = '', enabled = true }) {
  const stageRef = useRef(null);
  const layerDayRef = useRef(null);
  const layerNightRef = useRef(null);
  const termCanvasRef = useRef(null);
  const fireflyCanvasRef = useRef(null);
  const spriteRef = useRef(null);
  const moonRef = useRef(null);
  const sunRef = useRef(null);
  const jDotRef = useRef(null);
  const sigApiRef = useRef(null);

  const engineRef = useRef(null);
  const prevThemeRef = useRef(null);

  /* --------------------------------------------------------------------
     Living meadow controller (canvas, grass physics, celestial sweep)
     -------------------------------------------------------------------- */
  useEffect(() => {
    // Stay dormant until the loader hands over, so no meadow animation runs behind it.
    if (!enabled) return undefined;
    const engine = mountFooterMeadow({
      stage: stageRef.current,
      layerDay: layerDayRef.current,
      layerNight: layerNightRef.current,
      termCanvas: termCanvasRef.current,
      canvas: fireflyCanvasRef.current,
      spriteImg: spriteRef.current,
      moonBody: moonRef.current,
      sunBody: sunRef.current,
      jDotAnchor: jDotRef.current,
      theme,
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Theme is handled by the dedicated effect below so the scene is only
    // mounted once across the page's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  useEffect(() => {
    const previous = prevThemeRef.current;
    prevThemeRef.current = theme;
    if (previous === null) return;
    if (previous === theme) return;
    engineRef.current?.setTheme(theme, true);
  }, [theme]);

  const isDark = theme === 'dark';
  const suffix = idSuffix ? `-${idSuffix}` : '';

  const handleThemeToggle = (targetTheme) => {
    if (theme !== targetTheme) onToggleTheme?.();
  };

  return (
    <footer className="meadow-footer" id={`contact${suffix}`} aria-label="Site footer">
      <div className="footer-rail">
        <GridNode position="tl" />
        <GridNode position="tr" />

        <div className="footer-inner">
          <div className="footer-cta-row">
            <div className="footer-brand-stack">
              <a
                href="#top"
                className="footer-brand-lockup"
                aria-label="Anuj Dighe — back to top"
                onClick={(event) => {
                  event.preventDefault();
                  sigApiRef.current?.play();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <SignatureMark playOn="inView" replayOnHover apiRef={sigApiRef} className="footer-sig-svg" />
              </a>
              <p className="footer-tagline">Designing clear systems and calm interfaces.</p>
            </div>

            <div className="footer-actions">
              <CopyEmailButton
                id={`copyEmailFooter${suffix}`}
                copied={emailCopied}
                onClick={onCopyEmail}
                className="btn-outline surface-btn"
              />

              <a
                href="https://www.linkedin.com/in/anujdighe/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline social-icon-btn"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <img src="./assets/icon_linkedin.svg" alt="" width="16" height="16" />
              </a>

              <a
                href="https://github.com/anujdighe"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline social-icon-btn"
                aria-label="GitHub"
                title="GitHub"
              >
                <img
                  src={isDark ? './assets/icon_github_dark.svg' : './assets/icon_github_light.svg'}
                  alt=""
                  width="16"
                  height="16"
                />
              </a>

              <a
                href="https://www.instagram.com/uxanuj/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline social-icon-btn"
                aria-label="Instagram"
                title="Instagram"
              >
                <img src="./assets/icon_instagram.svg" alt="" width="16" height="16" />
              </a>

              <a
                href="https://x.com/Anuj_Dighe"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline social-icon-btn"
                aria-label="X"
                title="X"
              >
                <img
                  src={isDark ? './assets/icon_x_dark.svg' : './assets/icon_x_light.svg'}
                  alt=""
                  width="15"
                  height="15"
                />
              </a>
            </div>
          </div>

          <div className="footer-meta">
            <span>© 2026 Anuj D. Dighe</span>
            <span>Mumbai, IN</span>
          </div>

          <GridNode position="bl" />
          <GridNode position="br" />
        </div>
      </div>

      <div
        className="meadow-stage"
        id={`meadowStage${suffix}`}
        ref={stageRef}
        role="region"
        aria-label="Interactive meadow artwork"
      >
        <div className="meadow-top-veil" aria-hidden="true" />
        <div className="meadow-inner-frame" aria-hidden="true" />

        <div
          className="meadow-scene-layer"
          ref={layerDayRef}
          style={{ zIndex: isDark ? 1 : 2 }}
        >
          <img
            src="./assets/hero_meadow_day.webp"
            alt="Clear daytime sky over a sunlit green wildflower meadow"
            draggable="false"
          />
        </div>
        <div
          className="meadow-scene-layer"
          ref={layerNightRef}
          style={{ zIndex: isDark ? 2 : 1 }}
        >
          <img
            src="./assets/hero_meadow_night.webp"
            alt="Starry night sky over a moonlit wildflower meadow"
            draggable="false"
          />
        </div>

        <div className="wordmark-layer">
          <div className="giant-wordmark" role="img" aria-label="Anuj">
            <span className="glyph">A</span>
            <span className="glyph">n</span>
            <span className="glyph">u</span>
            <span className="letter-j-wrap">
              <span className="letter-j-stem">j</span>
              <span className="j-dot-anchor" ref={jDotRef} aria-hidden="true" />
            </span>
          </div>
        </div>

        <canvas
          id={`footerTerminatorCanvas${suffix}`}
          className="footer-terminator-canvas"
          ref={termCanvasRef}
          aria-hidden="true"
        />

        <div className="celestial-orbit-stage">
          <button
            type="button"
            className={`orbiting-body body-moon${isDark ? ' is-interactive' : ''}`}
            ref={moonRef}
            onClick={() => handleThemeToggle('light')}
            aria-label="Switch to day meadow"
            tabIndex={isDark ? 0 : -1}
          >
            <span className="orb-halo" aria-hidden="true" />
            <img src="./assets/celestial_moon.webp" alt="" draggable="false" />
          </button>

          <button
            type="button"
            className={`orbiting-body body-sun${isDark ? '' : ' is-interactive'}`}
            ref={sunRef}
            onClick={() => handleThemeToggle('dark')}
            aria-label="Switch to night meadow"
            tabIndex={isDark ? -1 : 0}
          >
            <span className="orb-halo" aria-hidden="true" />
            <img src="./assets/celestial_sun.webp" alt="" draggable="false" />
          </button>
        </div>

        <div className="foreground-meadow" aria-hidden="true">
          <img className="grass-tuft tuft-1" src="./assets/grass_tall_left.webp" alt="" draggable="false" />
          <img className="grass-tuft tuft-2" src="./assets/grass_white_blossom.webp" alt="" draggable="false" />
          <img className="grass-tuft tuft-3" src="./assets/grass_buttercups_blue.webp" alt="" draggable="false" />
          <img className="grass-tuft tuft-4" src="./assets/grass_dandelions.webp" alt="" draggable="false" />
          <img className="grass-tuft tuft-5" src="./assets/grass_dense_tuft.webp" alt="" draggable="false" />
          <img className="grass-tuft tuft-6" src="./assets/grass_tall_right.webp" alt="" draggable="false" />
        </div>

        <canvas
          id={`footerFireflyCanvas${suffix}`}
          className="footer-firefly-canvas"
          ref={fireflyCanvasRef}
          aria-hidden="true"
        />

        <img
          ref={spriteRef}
          src="./assets/firefly_sprite.png"
          alt=""
          style={{ display: 'none' }}
          aria-hidden="true"
        />
      </div>
    </footer>
  );
}
