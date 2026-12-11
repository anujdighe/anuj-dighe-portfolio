import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function FloatingCursor({ cursorRef, label = 'View' }) {
  return (
    <div ref={cursorRef} className="work-cursor" id="workCursor" aria-hidden="true">
      <span>{label}</span>
      <ArrowUpRight strokeWidth={1.85} aria-hidden="true" />
    </div>
  );
}
