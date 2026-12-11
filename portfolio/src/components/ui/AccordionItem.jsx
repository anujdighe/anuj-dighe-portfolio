import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function AccordionItem({ title, subtitle, meta, bullets, isOpen, onToggle }) {
  return (
    <div className={`exp-row${isOpen ? ' is-open' : ''}`}>
      <button
        type="button"
        className="exp-trigger"
        aria-expanded={String(isOpen)}
        onClick={onToggle}
      >
        <div>
          <div className="exp-role">{title}</div>
          <div className="exp-org">{subtitle}</div>
        </div>
        <div className="exp-trigger-right">
          <span className="exp-year">{meta}</span>
          <span className="exp-plus exp-chevron" aria-hidden="true">
            <ChevronRight size={19} strokeWidth={2.2} />
          </span>
        </div>
      </button>
      <div className="exp-details">
        <div className="exp-details-inner">
          <ul className="exp-bullets">
            {bullets.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
