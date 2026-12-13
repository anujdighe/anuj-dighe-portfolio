import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import FigmaLoader from './components/ui/FigmaLoader';
import HeroMeadow from './components/sections/HeroMeadow';
import SelectedWork from './components/sections/SelectedWork';
import TechStack from './components/sections/TechStack';
import ExperienceSection from './components/sections/ExperienceSection';
import AboutPage from './components/sections/AboutPage';
import CaseStudySheet from './components/sections/CaseStudySheet';
import ExperimentFullscreen from './components/sections/ExperimentFullscreen';
import { mountHeroMeadow } from './engines/meadowEngine';
import { playSheetSlide, playTileOpen } from './engines/audioEngine';
import { useTheme } from './hooks/useTheme';
import { useUiSounds } from './hooks/useUiSounds';
import { useSound } from './hooks/useSound';
import { useClipboard } from './hooks/useClipboard';
import { useScrollProgress } from './hooks/useScrollProgress';
import { useGridStarProximity } from './hooks/useGridStarProximity';

export default function App() {
  const meadowRef = useRef(null);
  const [activeView, setActiveView] = useState(() => (window.location.hash === '#about' ? 'about' : 'home'));
  const [loaderDone, setLoaderDone] = useState(() => window.location.hash === '#about');
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [activeExperimentId, setActiveExperimentId] = useState(null);
  const handleLoaderComplete = useCallback(() => setLoaderDone(true), []);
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

  useEffect(() => {
    // Keep the living meadow (Kuro, grass, fireflies) asleep while the loader runs.
    // It should only come alive once the loader has finished revealing the site.
    if (!loaderDone) return undefined;
    const controller = mountHeroMeadow();
    meadowRef.current = controller;
    return () => {
      controller.destroy();
      meadowRef.current = null;
    };
  }, [loaderDone]);

  const prevCaseRef = useRef(null);
  useEffect(() => {
    if (prevCaseRef.current !== activeCaseId) {
      if (activeCaseId) playSheetSlide(true);
      else if (prevCaseRef.current) playSheetSlide(false);
      prevCaseRef.current = activeCaseId;
    }
  }, [activeCaseId]);

  const handleNavigate = (view, hash) => {
    setActiveView(view);
    if (view === 'about') {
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
    setActiveView('home');
    requestAnimationFrame(() => {
      document.querySelector('.filter-tab[data-filter="experiments"]')?.click();
      document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const isOverlayOpen = Boolean(activeCaseId || activeExperimentId || activeView === 'about' || !loaderDone);

  return (
    <MotionConfig reducedMotion="user">
      <FigmaLoader enabled={!loaderDone} onComplete={handleLoaderComplete} />
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} aria-hidden="true" />

      <Navbar
        theme={theme}
        soundEnabled={soundEnabled}
        activeView={activeView}
        onNavigate={handleNavigate}
        onToggleSound={toggleSound}
        onToggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
      />

      <main id="top" hidden={activeView === 'about'}>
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
        <TechStack />
        <ExperienceSection />
        <Footer
          emailCopied={emailCopied}
          onCopyEmail={handleCopyEmail}
          theme={theme}
          onToggleTheme={toggleTheme}
          enabled={loaderDone}
        />
      </main>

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

      <CaseStudySheet
        activeId={activeCaseId}
        onClose={() => setActiveCaseId(null)}
        onSelectCase={setActiveCaseId}
      />

      <ExperimentFullscreen
        activeId={activeExperimentId}
        theme={theme}
        onClose={() => setActiveExperimentId(null)}
      />
    </MotionConfig>
  );
}
