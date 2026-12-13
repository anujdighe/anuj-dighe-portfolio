import React, { useEffect, useRef } from 'react';

const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

function HeroPreviewFigure() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = 3;
      const w = Math.max(40, Math.ceil(rect.width / px));
      const h = Math.max(30, Math.ceil(rect.height / px));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#0b1915';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1c5a46';
      for (let y = 0; y < h; y++) {
        const ny = (y / h) * 2 - 1;
        for (let x = 0; x < w; x++) {
          const nx = (x / w) * 2 - 1;
          const dist = Math.sqrt(nx * nx * 0.95 + ny * ny * 1.15);
          const wave =
            Math.sin(nx * 2.4 + ny * 1.8) * 0.08 +
            Math.cos(nx * 1.9 - ny * 2.4) * 0.065;
          const density = Math.max(0.06, Math.min(0.9, (dist - 0.14) * 0.72 + wave));
          if (density > (BAYER_8[y & 7][x & 7] + 0.5) / 64) {
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    };

    draw();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null;
    if (canvas.parentElement) ro?.observe(canvas.parentElement);
    window.addEventListener('resize', draw);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', draw);
    };
  }, []);

  return (
    <div className="qm-hero-stack">
      <div className="qm-nda-note">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span>
          To respect Ceeras IT Services&apos; proprietary client work, this sheet omits raw internal screenshots and illustrates the UX architecture with sanitized interface diagrams.
        </span>
      </div>

      <div className="qm-hero-shot-card" aria-label="Sanitized Quiz Master test runner preview">
        <canvas ref={canvasRef} className="qm-hero-dither-canvas" aria-hidden="true" />
        <div className="qm-hero-shot-inner">
          <div className="qm-hsi-bar">
            <div className="qm-hsi-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span>quizmaster · active assessment</span>
            <span className="qm-hsi-timer">14:28 left</span>
          </div>
          <div className="qm-hsi-body">
            <div>
              <div className="qm-hsi-kicker">ROUND 1 · QUESTION 5 OF 10</div>
              <div className="qm-hsi-q">What is the value of x in 2x + 5 = 15?</div>
              <div className="qm-hsi-opts">
                <div className="qm-hsi-opt"><span>A.</span><span>x = 3</span></div>
                <div className="qm-hsi-opt is-sel"><span>B.</span><span>x = 5</span></div>
                <div className="qm-hsi-opt"><span>C.</span><span>x = 7</span></div>
                <div className="qm-hsi-opt"><span>D.</span><span>x = 10</span></div>
              </div>
            </div>
            <div className="qm-hsi-overview">
              <div className="qm-hsi-overview-label">Overview</div>
              <div className="qm-hsi-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <span
                    key={n}
                    className={`qm-hsi-cell ${n === 8 ? 'rev' : 'ans'}`}
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleArchitectureFigure() {
  return (
    <div className="qm-figure-stack">
      <div className="qm-diagram-card">
        <div className="qm-diagram-head">
          <span>DUAL-SIDED ACCESS ARCHITECTURE</span>
          <span>2 roles · 1 shared visual system</span>
        </div>
        <div className="qm-role-split">
          <div className="qm-role-box">
            <span className="qm-role-badge">Student Portal</span>
            <ul className="qm-role-list">
              <li>Role-verified Google sign-in &amp; Quiz ID entry</li>
              <li>Mandatory pre-test instruction gate</li>
              <li>Distraction-free multi-round quiz runner</li>
              <li>Instant score breakdown &amp; question review</li>
            </ul>
          </div>
          <div className="qm-role-box">
            <span className="qm-role-badge">Admin Workspace</span>
            <ul className="qm-role-list">
              <li>Live participation &amp; completion KPI overview</li>
              <li>Inline Accept / Reject student access queue</li>
              <li>3-step quiz builder with side-by-side preview</li>
              <li>Quiz status, scheduling &amp; moderation controls</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="qm-diagram-card">
        <div className="qm-diagram-head">
          <span>STUDENT 4-STEP MENTAL MODEL</span>
          <span>Explained pre-login to reduce drop-off</span>
        </div>
        <div className="qm-flow-grid-4">
          <div className="qm-flow-step">
            <span className="qm-flow-num">01</span>
            <div className="qm-flow-title">Sign In</div>
            <div className="qm-flow-desc">Select Student role and authenticate cleanly.</div>
          </div>
          <div className="qm-flow-step">
            <span className="qm-flow-num">02</span>
            <div className="qm-flow-title">Enter Quiz ID</div>
            <div className="qm-flow-desc">Join an assigned session and read test rules.</div>
          </div>
          <div className="qm-flow-step">
            <span className="qm-flow-num">03</span>
            <div className="qm-flow-title">Take Quiz</div>
            <div className="qm-flow-desc">Move across rounds with persistent state tracking.</div>
          </div>
          <div className="qm-flow-step">
            <span className="qm-flow-num">04</span>
            <div className="qm-flow-title">Review Score</div>
            <div className="qm-flow-desc">Inspect accuracy, subject breakdown, and answers.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthoringSchematicFigure() {
  return (
    <div className="qm-diagram-card">
      <div className="qm-diagram-head">
        <span>AUTHORING WORKFLOW SCHEMATIC</span>
        <span>Form + Live Preview side-by-side</span>
      </div>
      <div className="qm-builder-schematic">
        <div className="qm-builder-pane">
          <div className="qm-builder-steps">
            <span className="qm-builder-step-pill">1. Info</span>
            <span className="qm-builder-step-pill is-on">2. Questions</span>
            <span className="qm-builder-step-pill">3. Publish</span>
          </div>
          <div className="qm-wire-bar" style={{ width: '45%' }} />
          <div className="qm-wire-input" />
          <div className="qm-wire-grid-2">
            <div className="qm-wire-input" />
            <div className="qm-wire-input" />
          </div>
        </div>
        <div className="qm-builder-pane">
          <div className="qm-builder-preview-label">LIVE STUDENT PREVIEW</div>
          <div className="qm-wire-bar" style={{ width: '82%' }} />
          <div className="qm-wire-bar" style={{ width: '60%', opacity: 0.6 }} />
          <div className="qm-builder-preview-foot">
            <span>Auto-validates answer key</span>
            <span className="qm-builder-sync-pill">Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StateMatrixFigure() {
  return (
    <div className="qm-state-matrix">
      <div className="qm-state-card">
        <div className="qm-state-swatch-row">
          <span className="qm-state-dot s-ans" />
          Answered
        </div>
        <div className="qm-flow-desc">
          Emerald fill confirms the response is saved and counted toward the progress bar.
        </div>
      </div>
      <div className="qm-state-card">
        <div className="qm-state-swatch-row">
          <span className="qm-state-dot s-rev" />
          Marked for Review
        </div>
        <div className="qm-flow-desc">
          Amber state flags uncertain questions so students can sweep back before submitting.
        </div>
      </div>
      <div className="qm-state-card">
        <div className="qm-state-swatch-row">
          <span className="qm-state-dot s-un" />
          Not Answered
        </div>
        <div className="qm-flow-desc">
          Quiet neutral tile stays visually recessive until visited or flagged.
        </div>
      </div>
    </div>
  );
}

function TakeawaysFigure() {
  return (
    <div className="qm-takeaways">
      <div className="qm-takeaway-item">
        <div className="qm-takeaway-title">Edge states are half the product in timed workflows</div>
        <div className="qm-takeaway-body">
          Designing the pre-quiz instruction gate, review flags, and connection-drop recovery mattered as much to student confidence as the main question card.
        </div>
      </div>
      <div className="qm-takeaway-item">
        <div className="qm-takeaway-title">Shared foundations speed up dual-role interfaces</div>
        <div className="qm-takeaway-body">
          Keeping one consistent type scale, card surface, and semantic color logic across both Admin and Student views made developer handoff cleaner and reduced one-off CSS.
        </div>
      </div>
    </div>
  );
}

function CertificateFigure({ onZoom }) {
  const openCert = () =>
    onZoom?.({
      src: './assets/cs_ceeras_certificate.jpg',
      alt: 'Ceeras IT Services internship completion certificate for Anuj Dattatray Dighe (Feb 07, 2025 to June 10, 2025)',
      cap: 'Ceeras IT Services Pvt Limited · Certificate Ref IOP70957 (ceeras.in/verify)',
    });

  return (
    <div className="qm-cert-card">
      <button
        type="button"
        className="qm-cert-thumb-btn"
        aria-label="Inspect full Ceeras IT Services internship completion certificate"
        onClick={openCert}
      >
        <img
          className="qm-cert-thumb-img"
          src="./assets/cs_ceeras_certificate.jpg"
          alt="Ceeras IT Services internship completion certificate for Anuj Dattatray Dighe (Feb 07, 2025 to June 10, 2025)"
          loading="lazy"
        />
        <span className="qm-cert-zoom-hint">Click to zoom</span>
      </button>

      <div className="qm-cert-meta">
        <span className="qm-cert-badge">Verified Internship · Ref IOP70957</span>
        <div className="qm-cert-title">Ceeras IT Services Pvt Limited</div>
        <div className="qm-cert-facts">
          <div>
            <div className="qm-cert-fact-label">Role &amp; Dept</div>
            <div className="qm-cert-fact-val">UI/UX Designer Intern · Software Dev</div>
          </div>
          <div>
            <div className="qm-cert-fact-label">Duration</div>
            <div className="qm-cert-fact-val">Feb 07, 2025 – Jun 10, 2025</div>
          </div>
          <div>
            <div className="qm-cert-fact-label">Certificate ID</div>
            <div className="qm-cert-fact-val">IOP70957 (ceeras.in/verify)</div>
          </div>
          <div>
            <div className="qm-cert-fact-label">Signed By</div>
            <div className="qm-cert-fact-val">G Akshay Kumar, Director</div>
          </div>
        </div>
        <div className="qm-cert-actions">
          <button type="button" className="qm-cert-inspect-btn" onClick={openCert}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            <span>View full certificate</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QuizMasterFigure({ kind, onZoom }) {
  switch (kind) {
    case 'hero-preview':
      return <HeroPreviewFigure />;
    case 'role-architecture':
      return <RoleArchitectureFigure />;
    case 'authoring-schematic':
      return <AuthoringSchematicFigure />;
    case 'state-matrix':
      return <StateMatrixFigure />;
    case 'takeaways':
      return <TakeawaysFigure />;
    case 'certificate':
      return <CertificateFigure onZoom={onZoom} />;
    default:
      return null;
  }
}
