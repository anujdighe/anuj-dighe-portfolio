import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowDown, FileText, Copy, Check } from 'lucide-react';

export default function HeroMeadow({ onOpenResume, onCopyEmail, emailCopied }) {
  const [istTime, setIstTime] = useState('12:00 PM IST');

  useEffect(() => {
    const updateIST = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setIstTime(`${fmt.toUpperCase()} IST`);
      } catch {
        setIstTime('IST +05:30');
      }
    };
    updateIST();
    const timer = window.setInterval(updateIST, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="grid-band" aria-label="Introduction">
      <div className="grid-cell">
        <div className="hero-frame" id="heroPlayground">
          {/* Exact Same Meadow: East -> West Celestial Clip-Path Sweep (Day <-> Night) */}
          <div className="hero-parallax" id="heroParallax">
            <div className="hero-scene-layer" id="heroLayerDay" style={{ zIndex: 1 }}>
              <img
                className="hero-bg hero-bg-day"
                src="./assets/hero_meadow_day.webp"
                alt="Clear daytime blue sky over a sunlit green grass meadow"
              />
            </div>
            <div className="hero-scene-layer" id="heroLayerNight" style={{ zIndex: 2 }}>
              <img
                className="hero-bg hero-bg-night"
                src="./assets/hero_meadow_night.webp"
                alt="Starry night sky over a quiet moonlit grass meadow"
              />
            </div>
          </div>

          {/* Orbiting Painterly Sun & Moon (East -> West Arc) */}
          <div className="celestial-stage" aria-hidden="true">
            <div className="celestial-body" id="heroSunBody">
              <img src="./assets/celestial_sun.webp" alt="" />
            </div>
            <div className="celestial-body" id="heroMoonBody">
              <img src="./assets/celestial_moon.webp" alt="" />
            </div>
          </div>

          {/* Atmospheric Terminator Arc Glow */}
          <canvas id="heroTerminatorCanvas" aria-hidden="true" />
          {/* Living Atmosphere: Fireflies & Stars (Night) / Sunlight Motes & Birds (Day) */}
          <canvas id="meadowAtmosphere" aria-hidden="true" />
          <div className="day-sunbeam" aria-hidden="true" />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="hero-floor-mist" aria-hidden="true" />
          {/* Multi-layered Interactive Botanical Grass: Back/Mid Depth (Behind Bee & Kuro) */}
          <canvas id="meadowGrassBack" className="meadow-grass-canvas meadow-grass-back" aria-hidden="true" />

          <motion.div
            className="hero-top-meta"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="meta-loc">
              <MapPin className="lucide" aria-hidden="true" /> MUMBAI, IN
            </span>
            <span id="istClock">{istTime}</span>
          </motion.div>

          <motion.div
            className="hero-center"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-role">Product &amp; UI/UX Designer</div>
            <h1 className="hero-title">Designing clear systems and calm interfaces.</h1>
            <p className="hero-sub">Design systems, HR software, and interactive prototypes.</p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <a href="#work" className="btn-primary surface-btn magnetic-btn">
                <span>Work</span>
                <ArrowDown className="lucide" aria-hidden="true" />
              </a>
              <button
                type="button"
                id="openResumeHero"
                className="btn-glass surface-btn magnetic-btn"
                data-ui-sound="custom"
                onClick={onOpenResume}
              >
                <FileText className="lucide" aria-hidden="true" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                id="copyEmailHero"
                className={`btn-glass surface-btn magnetic-btn${emailCopied ? ' is-copied' : ''}`}
                aria-live="polite"
                data-ui-sound="custom"
                onClick={onCopyEmail}
              >
                <span className="copy-icon-slot" aria-hidden="true">
                  <span className="ic-default"><Copy className="lucide" /></span>
                  <span className="ic-check"><Check className="lucide" /></span>
                </span>
                <span className="copy-label-slot">
                  <span className="lbl-default">Email</span>
                  <span className="lbl-copied">Copied</span>
                </span>
              </button>
            </motion.div>
          </motion.div>

          {/* Meadow Bee Companion (Flutters organically, dodges cursor & Kuro) */}
          <div className="meadow-bee" id="meadowBee" aria-hidden="true">
            <div className="bee-sprite" id="beeSprite" />
          </div>

          {/* Grounded Meadow Cat Playground (Lives strictly inside Hero grass) */}
          <div className="meadow-cat" id="roamingKuro">
            <div className="kuro-bubble" id="kuroBubble" role="status" aria-live="polite">
              watching the stars
            </div>
            <button
              type="button"
              className="kuro-hit"
              id="kuroBtn"
              aria-label="Pet Kuro the meadow cat"
              title="Pet Kuro"
            >
              <div className="kuro-shadow" id="kuroShadow" aria-hidden="true" />
              <div className="kuro-sprite" id="kuroSprite" aria-hidden="true" />
              <div className="kuro-dizzy-halo" id="kuroDizzyHalo" aria-hidden="true">
                <span className="dizzy-star" />
                <span className="dizzy-star" />
                <span className="dizzy-star" />
              </div>
              <div className="spark-layer" id="sparkLayer" aria-hidden="true" />
            </button>
          </div>

          {/* Multi-layered Interactive Botanical Grass: Foreground Depth (In Front of Kuro's Paws) */}
          <canvas id="meadowGrassFront" className="meadow-grass-canvas meadow-grass-front" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
