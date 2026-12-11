import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE_ROWS } from '../../data/experienceData';
import { playFilterClick } from '../../engines/audioEngine';
import { REVEAL_VARIANTS, VIEWPORT_ONCE } from '../../theme/motion';
import SectionHeader from '../ui/SectionHeader';
import AccordionItem from '../ui/AccordionItem';

export default function ExperienceSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="grid-band" id="experience" aria-label="Experience">
      <motion.div
        className="grid-cell"
        variants={REVEAL_VARIANTS}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
      >
        <SectionHeader index="03" title="Experience" meta="2022 — Present" />
        <div className="exp-list" id="expList">
          {EXPERIENCE_ROWS.map((exp, idx) => (
            <AccordionItem
              key={exp.id}
              title={exp.role}
              subtitle={exp.org}
              meta={exp.year}
              bullets={exp.bullets}
              isOpen={openIdx === idx}
              onToggle={() => {
                setOpenIdx(openIdx === idx ? -1 : idx);
                playFilterClick();
              }}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
