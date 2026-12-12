import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ThousandSunnyPlayground from './ThousandSunnyPlayground';
import { playFilterClick } from '../../engines/audioEngine';

export default function AboutPage({ onBackHome, onJumpExperiments }) {
  return (
    <motion.div
      id="aboutPage"
      className="about-page"
      aria-label="About Anuj D. Dighe"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
    >
      <section className="grid-band" aria-label="About Header">
        <div className="grid-cell about-header-cell">
          <div className="section-title-group">
            <span className="section-index">01</span>
            <h1 className="section-heading">About</h1>
          </div>
          <button
            type="button"
            className="about-back-link"
            onClick={() => {
              playFilterClick();
              onBackHome();
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to Work</span>
          </button>
        </div>
      </section>

      <section className="grid-band" aria-label="About Story">
        <div className="grid-cell about-body-cell">
          <div className="about-editorial-grid">
            <div>
              <h2 className="about-lead">
                Computer engineering graduate who stopped fighting code and started designing with it.
              </h2>
              <div className="about-prose">
                <p>
                  I got pulled into UI/UX through card design and visual craft—pure coding never clicked the same way
                  until I let go of trying to be the “best coder” and realized{' '}
                  <strong>design paired with code produces far better work than either alone.</strong>
                </p>
                <p>
                  I care about clean, crisp interfaces with motion that feels alive and genuinely enjoyable to use. I
                  love prototyping hands-on in the browser with tools like Claude Code and OpenCode, and long-term I
                  want to build with craft-driven product teams like <strong>Magic Patterns</strong> or{' '}
                  <strong>xAI</strong>.
                </p>
              </div>
              <div className="about-aside-line">
                <span>Outside of work: side experiments, the gym, and anime.</span>
                <button
                  type="button"
                  className="about-inline-link"
                  onClick={() => {
                    playFilterClick();
                    onJumpExperiments();
                  }}
                >
                  <span>See experiments</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </div>

            <div className="about-portrait-slot" aria-label="Portrait placeholder">
              <div className="about-portrait-monogram">AD</div>
              <div className="about-portrait-caption">Portrait slot</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid-band" aria-label="Background Facts">
        <div className="grid-cell about-meta-strip">
          <div className="about-meta-col">
            <div className="about-meta-label">Education</div>
            <div className="about-meta-val">B.E. Computer Engineering</div>
            <div className="about-meta-sub">Dilkap Research Institute · 7.67 CGPA</div>
          </div>
          <div className="about-meta-col">
            <div className="about-meta-label">Certificate</div>
            <div className="about-meta-val">UI/UX Design</div>
            <div className="about-meta-sub">Squidbin Institute · 2024</div>
          </div>
          <div className="about-meta-col">
            <div className="about-meta-label">Based In</div>
            <div className="about-meta-val">Mumbai, India</div>
            <div className="about-meta-sub">Open to Product &amp; UI/UX roles</div>
          </div>
        </div>
      </section>

      <ThousandSunnyPlayground />
    </motion.div>
  );
}
