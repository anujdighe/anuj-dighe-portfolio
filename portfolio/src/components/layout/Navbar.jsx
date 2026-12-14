import React from 'react';
import { Volume2, VolumeX, Sun, Moon } from 'lucide-react';
import SignatureMark from '../ui/SignatureMark';

export default function Navbar({
  theme,
  soundEnabled,
  activeView,
  hasOpenOverlay = false,
  onNavigate,
  onToggleSound,
  onToggleTheme,
  onOpenResume,
}) {
  return (
    <header className="nav-band" role="banner">
      <div className="grid-cell nav-inner">
        <a
          href="#top"
          className="brand"
          aria-label="Anuj D. Dighe home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
        >
          <SignatureMark playOn="mount" replayOnHover className="brand-sig" />
        </a>

        <nav className="nav-links" aria-label="Primary">
          <a
            href="#work"
            className={activeView === 'home' ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home', '#work');
            }}
          >
            Work
          </a>
          <a
            href="#experiments"
            className={activeView === 'experiments' ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('experiments');
            }}
          >
            Experiments
          </a>
          <a
            href="#about"
            className={activeView === 'about' ? 'is-active' : ''}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('about');
            }}
          >
            About
          </a>
        </nav>

        <div className="nav-actions">
          <button type="button" id="openResumeNav" className="nav-resume-btn" data-ui-sound="custom" onClick={onOpenResume}>
            Resume
          </button>
          <div className="nav-center" aria-label="Sound and theme controls">
            <button
              id="soundToggle"
              className="icon-btn"
              type="button"
              data-ui-sound="custom"
              aria-label="Toggle Kuro sound"
              aria-pressed={String(soundEnabled)}
              title="Toggle Kuro purr sound"
              onClick={onToggleSound}
            >
              {soundEnabled ? <Volume2 className="lucide" aria-hidden="true" /> : <VolumeX className="lucide" aria-hidden="true" />}
            </button>
            <button
              id="themeToggle"
              className="icon-btn"
              type="button"
              data-ui-sound="custom"
              aria-label="Switch between night and day meadow"
              title="Switch starry night / clear day"
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? <Sun className="lucide" aria-hidden="true" /> : <Moon className="lucide" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
