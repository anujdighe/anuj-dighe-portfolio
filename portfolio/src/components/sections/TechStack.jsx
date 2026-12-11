import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { STACK_TOOLS } from '../../data/portfolioData';
import { playStackTick } from '../../engines/audioEngine';
import { EASE, VIEWPORT_ONCE } from '../../theme/motion';
import SectionHeader from '../ui/SectionHeader';

const STACK_NOTES = [
  'Figma — Systems, auto-layout, variables & dev handoff',
  'Framer — Portfolio sites, motion & live web builds',
  'Paper — Rapid layout exploration & visual studies',
  'OpenCode — Terminal AI agent for prototyping & UI polish',
  'ChatGPT — UX copy, edge-case mapping & rapid ideation',
  'Notion — Design guides, tokens & developer handoff docs',
  'Claude — Claude Code & Figma MCP design-to-code workflows',
  'Gemini — Creative prototyping & research synthesis',
  'GitHub — Version control, PR reviews & deployments',
];

export default function TechStack() {
  const [activeIdx, setActiveIdx] = useState(null);

  return (
    <section className="grid-band" id="stack" aria-label="Tools and stack">
      <div className="grid-cell">
        <SectionHeader
          index="02"
          title="Stack"
          className="stack-section-head"
          rightSlot={
            <span className={`stack-sub${activeIdx !== null ? ' is-active' : ''}`} id="stackNote">
              {activeIdx !== null ? STACK_NOTES[activeIdx] : '09 core tools'}
            </span>
          }
        />

        <div
          className="kadir-stack-grid"
          id="kadirStackGrid"
          onPointerLeave={() => setActiveIdx(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setActiveIdx(null);
          }}
        >
          {STACK_TOOLS.map((tool, idx) => (
            <motion.button
              key={tool.slug}
              type="button"
              className="stack-tile"
              style={{ '--brand-glow': tool.glow }}
              aria-label={`${tool.name} — ${tool.role}`}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.32, delay: idx * 0.025, ease: EASE.out }}
              onPointerEnter={() => {
                setActiveIdx(idx);
                playStackTick(idx);
              }}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => playStackTick(idx)}
            >
              <div className="stack-tile-top">
                <span className="stack-logo-wrap" aria-hidden="true">
                  <img
                    className={`stack-logo-img${tool.invertLight ? ' logo-invert-light' : ''}${tool.invertDark ? ' logo-invert-dark' : ''}`}
                    src={`https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/${tool.slug}/default.svg`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://thesvg.org/icons/${tool.slug}/default.svg`;
                    }}
                    alt=""
                    width="24"
                    height="24"
                    loading="lazy"
                  />
                </span>
                <span className="stack-idx">{String(idx + 1).padStart(2, '0')}</span>
              </div>
              <div className="stack-meta">
                <span className="stack-name">{tool.name}</span>
                <span className="stack-role">{tool.role}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
