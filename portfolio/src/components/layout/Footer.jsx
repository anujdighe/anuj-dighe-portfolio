import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import CopyEmailButton from '../ui/CopyEmailButton';

export default function Footer({ emailCopied, onCopyEmail }) {
  return (
    <footer className="grid-band" id="contact">
      <div className="grid-cell footer-inner">
        <div className="footer-cta-row">
          <h2 className="footer-headline">Open to Product &amp; UI/UX roles.</h2>
          <div className="footer-actions">
            <CopyEmailButton
              id="copyEmailFooter"
              copied={emailCopied}
              onClick={onCopyEmail}
            />
            <a
              href="https://www.linkedin.com/in/anujdighe/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline surface-btn magnetic-btn ui-btn"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="lucide" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/plunkerrao21"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline surface-btn magnetic-btn ui-btn"
            >
              <span>GitHub</span>
              <ArrowUpRight className="lucide" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="footer-meta">
          <span>© 2026 Anuj D. Dighe</span>
          <span>Mumbai, IN</span>
        </div>
      </div>
    </footer>
  );
}
