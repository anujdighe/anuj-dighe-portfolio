import React from 'react';

export default function SectionHeader({ index, title, meta, rightSlot, className = 'exp-section-head' }) {
  return (
    <div className={className}>
      <div className="section-title-group">
        {index && <span className="section-index">{index}</span>}
        <h2 className="section-heading">{title}</h2>
      </div>
      {rightSlot || (meta && <span className="exp-section-meta">{meta}</span>)}
    </div>
  );
}
