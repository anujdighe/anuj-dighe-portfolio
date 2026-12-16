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
  const [activeView, setActiveView] = useState(() => {
    if (window.location.hash === '#about') return 'about';
    if (window.location.hash === '#experiments') return 'experiments';
    return 'home';
  });
  const [loaderDone, setLoaderDone] = useState(
    () => window.location.hash === '#about' || window.location.hash === '#experiments'
  );
  const [meadowReady, setMeadowReady] = useState(
    () => window.location.hash === '#about' || window.location.hash === '#experiments'
  );
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [activeExperimentId, setActiveExperimentId] = useState(null);
  const [sheetMounted, setSheetMounted] = useState(false);
  const [expFullMounted, setExpFullMounted] = useState(false);
  const handleRevealStart = useCallback(() => setMeadowReady(true), []);
  const handleLoaderComplete = useCallback(() => {
    setMeadowReady(true);
    setLoaderDone(true);
  }, []);
  const handleOpenResume = useCallback(() => {
    playTileOpen();
    setActiveCaseId('resume');
  }, []);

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
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const resetTop = () => {
      if (window.location.hash !== '#about' && window.location.hash !== '#experiments') {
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

  const prevCaseRef = useRef(null);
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
          onSelectCase={setActiveCaseId}
          onSelectExperiment={setActiveExperimentId}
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
              onSelectExperiment={setActiveExperimentId}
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
            onClose={() => setActiveCaseId(null)}
            onSelectCase={setActiveCaseId}
          />
        </Suspense>
      )}

      {(activeExperimentId || expFullMounted) && (
        <Suspense fallback={null}>
          <ExperimentFullscreen
            activeId={activeExperimentId}
            theme={theme}
            onClose={() => setActiveExperimentId(null)}
          />
        </Suspense>
      )}
    </MotionConfig>
  );
}
