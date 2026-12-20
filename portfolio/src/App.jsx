import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import FigmaLoader from './components/ui/FigmaLoader';
import HeroMeadow from './components/sections/HeroMeadow';
import SelectedWork from './components/sections/SelectedWork';
import TechStack from './components/sections/TechStack';
import ExperienceSection from './components/sections/ExperienceSection';
import { mountHeroMeadow } from './engines/meadowEngine';
import { playSheetSlide, playTileOpen } from './engines/audioEngine';
import { useTheme } from './hooks/useTheme';
import { useUiSounds } from './hooks/useUiSounds';
import { useSound } from './hooks/useSound';
import { useClipboard } from './hooks/useClipboard';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useGridStarProximity } from './hooks/useGridStarProximity';
import { parseRouteHash, routeToHash, syncUrlHash } from './utils/hashRoute';

const loadAboutPage = () => import('./components/sections/AboutPage');
const loadExperimentsPage = () => import('./components/sections/ExperimentsPage');
const loadCaseStudySheet = () => import('./components/sections/CaseStudySheet');
const loadExperimentFullscreen = () => import('./components/sections/ExperimentFullscreen');

const AboutPage = lazy(loadAboutPage);
const ExperimentsPage = lazy(loadExperimentsPage);
const CaseStudySheet = lazy(loadCaseStudySheet);
const ExperimentFullscreen = lazy(loadExperimentFullscreen);

export default function App() {
  const meadowRef = useRef(null);
  const initialRouteRef = useRef(undefined);
  if (initialRouteRef.current === undefined) {
    initialRouteRef.current = parseRouteHash(window.location.hash);
  }
  const initialRoute = initialRouteRef.current;

  const [activeView, setActiveView] = useState(() => initialRoute?.view || 'home');
  const [loaderDone, setLoaderDone] = useState(() => Boolean(initialRoute));
  const [meadowReady, setMeadowReady] = useState(() => Boolean(initialRoute));
  const [activeCaseId, setActiveCaseId] = useState(() => initialRoute?.caseId || null);
  const [activeExperimentId, setActiveExperimentId] = useState(
    () => initialRoute?.experimentId || null
  );
  const [sheetMounted, setSheetMounted] = useState(() => Boolean(initialRoute?.caseId));
  const [expFullMounted, setExpFullMounted] = useState(() => Boolean(initialRoute?.experimentId));

  const activeViewRef = useRef(activeView);
  const activeCaseIdRef = useRef(activeCaseId);
  const activeExperimentIdRef = useRef(activeExperimentId);
  activeViewRef.current = activeView;
  activeCaseIdRef.current = activeCaseId;
  activeExperimentIdRef.current = activeExperimentId;

  const handleRevealStart = useCallback(() => setMeadowReady(true), []);
  const handleLoaderComplete = useCallback(() => {
    setMeadowReady(true);
    setLoaderDone(true);
  }, []);

  const handleSelectCase = useCallback((nextId) => {
    if (!nextId) return;
    const mode = activeCaseIdRef.current ? 'replace' : 'push';
    setActiveExperimentId(null);
    setActiveCaseId(nextId);
    syncUrlHash(routeToHash({ view: activeViewRef.current, caseId: nextId }), mode);
  }, []);

  const handleCloseCase = useCallback(() => {
    setActiveCaseId(null);
    syncUrlHash(routeToHash({ view: activeViewRef.current }), 'replace');
  }, []);

  const handleSelectExperiment = useCallback((nextId) => {
    if (!nextId) return;
    const mode = activeExperimentIdRef.current ? 'replace' : 'push';
    setActiveCaseId(null);
    setActiveExperimentId(nextId);
    syncUrlHash(
      routeToHash({ view: activeViewRef.current, experimentId: nextId }),
      mode
    );
  }, []);

  const handleCloseExperiment = useCallback(() => {
    setActiveExperimentId(null);
    syncUrlHash(routeToHash({ view: activeViewRef.current }), 'replace');
  }, []);

  const handleOpenResume = useCallback(() => {
    playTileOpen();
    handleSelectCase('resume');
  }, [handleSelectCase]);

  const { theme, toggleTheme } = useTheme(meadowRef);
  const { soundEnabled, toggleSound } = useSound(meadowRef);
  const scrollProgress = useScrollProgress();
  const { copied: emailCopied, copy: handleCopyEmail } = useClipboard('anuj.d.dighe@gmail.com', {
    onCopied: () => meadowRef.current?.kuroSay('email copied', true),
  });

  useGridStarProximity();
  useUiSounds();

  // Warm lazy chunks only when a visitor shows intent (hover/focus), keeping initial bundle light
  useEffect(() => {
    const onIntent = (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('a[href="#about"]')) loadAboutPage();
      else if (target.closest('a[href="#experiments"], .about-inline-link')) loadExperimentsPage();
      else if (target.closest('.project-card, #openResumeNav, #openResumeHero')) {
        loadCaseStudySheet();
        loadExperimentFullscreen();
      } else if (target.closest('.exp-blob-node, .exp-mobile-card')) {
        loadExperimentFullscreen();
      }
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, []);

  useEffect(() => {
    if (activeCaseId) setSheetMounted(true);
  }, [activeCaseId]);

  useEffect(() => {
    if (activeExperimentId) setExpFullMounted(true);
  }, [activeExperimentId]);

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseRouteHash(window.location.hash);
      if (parsed) {
        setLoaderDone(true);
        setMeadowReady(true);
        setActiveView(parsed.view);
        setActiveCaseId(parsed.caseId);
        setActiveExperimentId(parsed.experimentId);
      } else {
        setActiveCaseId(null);
        setActiveExperimentId(null);
        setActiveView('home');
      }
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const resetTop = () => {
      if (!parseRouteHash(window.location.hash)) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    };
    resetTop();
    window.addEventListener('load', resetTop, { once: true });
    window.addEventListener('pageshow', resetTop);
    return () => {
      window.removeEventListener('load', resetTop);
      window.removeEventListener('pageshow', resetTop);
    };
  }, []);

  useEffect(() => {
    // Keep the living meadow asleep while the wireframe loader is opaque, then
    // mount cleanly right as disintegration begins revealing the hero/footer.
    if (!meadowReady) return undefined;
    if (activeView === 'home') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    const controller = mountHeroMeadow();
    meadowRef.current = controller;
    return () => {
      controller.destroy();
      meadowRef.current = null;
    };
  }, [meadowReady]);

  const prevCaseRef = useRef(initialRoute?.caseId || null);
  useEffect(() => {
    if (prevCaseRef.current !== activeCaseId) {
      if (activeCaseId) playSheetSlide(true);
      else if (prevCaseRef.current) playSheetSlide(false);
      prevCaseRef.current = activeCaseId;
    }
  }, [activeCaseId]);

  const handleNavigate = (view, hash) => {
    setActiveExperimentId(null);
    setActiveCaseId(null);
    setActiveView(view);
    syncUrlHash(routeToHash({ view }), 'push');
    if (view === 'about' || view === 'experiments') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (hash) {
      requestAnimationFrame(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpExperiments = () => {
    handleNavigate('experiments');
  };

  const isOverlayOpen = Boolean(activeCaseId || activeExperimentId || activeView !== 'home' || !loaderDone);

  return (
    <MotionConfig reducedMotion="user">
      <FigmaLoader enabled={!loaderDone} onRevealStart={handleRevealStart} onComplete={handleLoaderComplete} />
      <div
        className="scroll-progress"
        style={{
          transform: `scaleX(${scrollProgress})`,
          opacity: activeView === 'experiments' ? 0 : undefined,
        }}
        aria-hidden="true"
      />

      <Navbar
        theme={theme}
        soundEnabled={soundEnabled}
        activeView={activeView}
        hasOpenOverlay={Boolean(activeCaseId || activeExperimentId)}
        onNavigate={handleNavigate}
        onToggleSound={toggleSound}
        onToggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
      />

      <main id="top" hidden={activeView !== 'home'}>
        <HeroMeadow
          onOpenResume={handleOpenResume}
          onCopyEmail={handleCopyEmail}
          emailCopied={emailCopied}
        />
        <SelectedWork
          isOverlayOpen={isOverlayOpen}
          onSelectCase={handleSelectCase}
          onSelectExperiment={handleSelectExperiment}
        />
        <TechStack theme={theme} />
        <ExperienceSection />
        <Footer
          emailCopied={emailCopied}
          onCopyEmail={handleCopyEmail}
          theme={theme}
          onToggleTheme={toggleTheme}
          enabled={meadowReady}
        />
      </main>

      <Suspense fallback={null}>
        <AnimatePresence>
          {activeView === 'experiments' && (
            <ExperimentsPage
              key="experiments-page"
              isDetailOpen={Boolean(activeCaseId || activeExperimentId)}
              onSelectExperiment={handleSelectExperiment}
            />
          )}
        </AnimatePresence>
      </Suspense>

      <Suspense fallback={null}>
        <AnimatePresence>
          {activeView === 'about' && (
            <AboutPage
              key="about-page"
              onBackHome={() => handleNavigate('home')}
              onJumpExperiments={handleJumpExperiments}
              emailCopied={emailCopied}
              onCopyEmail={handleCopyEmail}
              theme={theme}
              onToggleTheme={toggleTheme}
            />
          )}
        </AnimatePresence>
      </Suspense>

      {(activeCaseId || sheetMounted) && (
        <Suspense fallback={null}>
          <CaseStudySheet
            activeId={activeCaseId}
            onClose={handleCloseCase}
            onSelectCase={handleSelectCase}
          />
        </Suspense>
      )}

      {(activeExperimentId || expFullMounted) && (
        <Suspense fallback={null}>
          <ExperimentFullscreen
            activeId={activeExperimentId}
            theme={theme}
            onClose={handleCloseExperiment}
          />
        </Suspense>
      )}
    </MotionConfig>
  );
}
