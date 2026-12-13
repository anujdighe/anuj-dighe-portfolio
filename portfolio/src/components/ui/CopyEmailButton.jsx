import React from 'react';
import { Mail, Check } from 'lucide-react';

export default function CopyEmailButton({
  id,
  label = 'anuj.d.dighe@gmail.com',
  copiedLabel = 'Copied to clipboard',
  copied = false,
  onClick,
  className = 'btn-outline surface-btn magnetic-btn',
}) {
  return (
    <button
      type="button"
      id={id}
      className={`ui-btn ${className}${copied ? ' is-copied' : ''}`}
      aria-live="polite"
      data-ui-sound="custom"
      onClick={onClick}
    >
      <span className="copy-icon-slot" aria-hidden="true">
        <span className="ic-default"><Mail className="lucide" /></span>
        <span className="ic-check"><Check className="lucide" /></span>
      </span>
      <span className="copy-label-slot">
        <span className="lbl-default">{label}</span>
        <span className="lbl-copied">{copiedLabel}</span>
      </span>
    </button>
  );
}
