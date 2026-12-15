import React from 'react';

/*
 * Before/After figures for the payroll case study.
 * Kept as light "design artifact" plates, matching the SociolinQ case-study
 * illustrations used on the design-system study.
 */

function Compare({ beforeNote, afterNote, before, after }) {
  return (
    <figure className="cs-fig">
      <div className="cs-fig-half">
        <div className="cs-fig-head">
          <span className="cs-fig-chip is-before">Before</span>
          <p>{beforeNote}</p>
        </div>
        <div className="cs-fig-canvas">{before}</div>
      </div>
      <div className="cs-fig-half">
        <div className="cs-fig-head">
          <span className="cs-fig-chip is-after">After</span>
          <p>{afterNote}</p>
        </div>
        <div className="cs-fig-canvas">{after}</div>
      </div>
    </figure>
  );
}

const SOURCES = [
  { label: 'Shift rosters', meta: '12 unfilled', dot: 'is-warn' },
  { label: 'Overtime', meta: '6 requests', dot: 'is-warn' },
  { label: 'Attendance', meta: '3 exceptions', dot: 'is-bad' },
  { label: 'Onboarding', meta: '2 pending', dot: '' },
];

const CHECKPOINTS = [
  { label: 'Shift rosters', meta: '124 shifts', status: 'Checked', tone: 'is-ok' },
  { label: 'Overtime', meta: '6 requests', status: '3 open', tone: 'is-warn' },
  { label: 'Attendance', meta: '3 exceptions', status: '3 open', tone: 'is-bad' },
  { label: 'Onboarding', meta: '2 documents', status: 'Pending', tone: '' },
];

function FlowFigure() {
  return (
    <Compare
      beforeNote="Every source lives on its own screen. The run is rebuilt by hand each month."
      afterNote="One run assembles each source as a checkpoint before anything is committed."
      before={
        <>
          <div className="cs-fig-sources">
            {SOURCES.map((s) => (
              <div className="cs-fig-source" key={s.label}>
                <span className="cs-fig-source-label">
                  <i className={`cs-fig-dot ${s.dot}`} />
                  {s.label}
                </span>
                <em>{s.meta}</em>
              </div>
            ))}
          </div>
          <div className="cs-fig-cta">Run payroll</div>
          <div className="cs-fig-note">Draft or final? The button reads the same either way.</div>
        </>
      }
      after={
        <>
          <div className="cs-fig-card">
            <div className="cs-fig-card-head">
              <span>Payroll run · March</span>
              <span className="cs-fig-tag">Draft</span>
            </div>
            {CHECKPOINTS.map((c) => (
              <div className="cs-fig-checkpoint" key={c.label}>
                <span className="cs-fig-source-label">
                  <i className={`cs-fig-dot ${c.tone}`} />
                  {c.label}
                </span>
                <em>{c.meta}</em>
                <span className={`cs-fig-status ${c.tone}`}>{c.status}</span>
              </div>
            ))}
            <div className="cs-fig-progress">
              <span>3 of 4 sources checked</span>
              <span className="cs-fig-progress-track">
                <i style={{ width: '75%' }} />
              </span>
            </div>
          </div>
          <div className="cs-fig-cta is-muted">Verify run · 1 source open</div>
        </>
      }
    />
  );
}

const BROKEN_ROWS = [
  { name: 'R. Shah', amount: '48.2k', note: '1 exception in overtime' },
  { name: 'A. Iyer', amount: '61,900', note: 'ok' },
  { name: 'M. Khan', amount: '37,450.00', note: 'shift changed late' },
  { name: 'P. Rao', amount: '52.3k', note: 'ok' },
];

const CLEAN_ROWS = [
  { name: 'R. Shah', component: 'Overtime', amount: '₹48,200.00', status: '2 open', tone: 'is-bad' },
  { name: 'A. Iyer', component: 'Base', amount: '₹61,900.00', status: 'OK', tone: 'is-ok' },
  { name: 'M. Khan', component: 'Shift diff', amount: '₹37,450.00', status: 'Review', tone: 'is-warn' },
  { name: 'P. Rao', component: 'Base', amount: '₹52,300.00', status: 'OK', tone: 'is-ok' },
];

function ExceptionsFigure() {
  return (
    <Compare
      beforeNote="Amounts use three formats and sit wherever the text ends. Exceptions are buried in prose."
      afterNote="Tabular figures on one right edge, with status as a chip you can scan."
      before={
        <div className="cs-fig-card is-plain">
          <table className="cs-fig-table is-broken">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Amount</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {BROKEN_ROWS.map((r, i) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td className="cs-fig-num" style={{ paddingLeft: `${4 + ((i * 7) % 18)}px` }}>
                    {r.amount}
                  </td>
                  <td className={r.note.startsWith('1 exception') ? 'cs-fig-buried' : ''}>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
      after={
        <div className="cs-fig-card is-plain">
          <table className="cs-fig-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Component</th>
                <th className="cs-fig-num">Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {CLEAN_ROWS.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{r.component}</td>
                  <td className="cs-fig-num">{r.amount}</td>
                  <td>
                    <span className={`cs-fig-status ${r.tone}`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cs-fig-total">
            <span>Run total</span>
            <strong>₹2,14,850.00</strong>
          </div>
        </div>
      }
    />
  );
}

function StatesFigure() {
  return (
    <Compare
      beforeNote="One button covers a rough draft and a checked run. Nothing signals which one you are looking at."
      afterNote="Three explicit states, and the totals lock when a run is verified."
      before={
        <>
          <div className="cs-fig-card">
            <div className="cs-fig-card-head">
              <span>Payroll · March</span>
              <span className="cs-fig-tag">Draft?</span>
            </div>
            <div className="cs-fig-total">
              <span>Net pay</span>
              <strong>₹21,48,600</strong>
            </div>
            <div className="cs-fig-footline">Status: not sure</div>
          </div>
          <div className="cs-fig-cta">Run payroll</div>
          <div className="cs-fig-note">Same wording for a draft and for a final run.</div>
        </>
      }
      after={
        <>
          <div className="cs-fig-steps">
            <span className="cs-fig-step">Draft</span>
            <span className="cs-fig-arrow" aria-hidden="true">→</span>
            <span className="cs-fig-step">In review</span>
            <span className="cs-fig-arrow" aria-hidden="true">→</span>
            <span className="cs-fig-step is-active">Verified</span>
          </div>
          <div className="cs-fig-card">
            <div className="cs-fig-card-head">
              <span>Payroll · March</span>
              <span className="cs-fig-status is-ok">Verified</span>
            </div>
            <div className="cs-fig-total">
              <span>Net pay</span>
              <strong>₹21,48,600</strong>
            </div>
            <div className="cs-fig-lockrow">
              <svg viewBox="0 0 16 16" width="9" height="9" aria-hidden="true">
                <path
                  d="M4.5 7V5.2a3.5 3.5 0 0 1 7 0V7M3.5 7h9v6h-9z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              </svg>
              <span>Totals locked · 12:40 PM</span>
            </div>
          </div>
          <div className="cs-fig-cta is-muted">View verified run</div>
        </>
      }
    />
  );
}

function SystemFigure() {
  return (
    <Compare
      beforeNote="States were drawn per screen, so the same run looked different in each build."
      afterNote="One component set in Storybook owns the chips, rows and footer actions."
      before={
        <div className="cs-fig-sources">
          {['Draft screen', 'Review screen', 'Final screen'].map((label) => (
            <div className="cs-fig-source" key={label}>
              <span className="cs-fig-source-label">
                <i className="cs-fig-dot is-bad" />
                {label}
              </span>
              <em>own rules</em>
            </div>
          ))}
          <div className="cs-fig-note">Three screens, three versions of “verified”.</div>
        </div>
      }
      after={
        <div className="cs-fig-card is-plain">
          <div className="cs-fig-card-head">
            <span>PayrollRun · states</span>
            <span className="cs-fig-tag">Storybook</span>
          </div>
          <table className="cs-fig-table cs-fig-table--lib">
            <thead>
              <tr>
                <th>Component</th>
                <th>Draft</th>
                <th>Review</th>
                <th>Verified</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Status</td>
                <td><span className="cs-fig-status">Draft</span></td>
                <td><span className="cs-fig-status is-warn">Review</span></td>
                <td><span className="cs-fig-status is-ok">Verified</span></td>
              </tr>
              <tr>
                <td>Row</td>
                <td><span className="cs-fig-swatch">default</span></td>
                <td><span className="cs-fig-swatch is-hover">hover</span></td>
                <td><span className="cs-fig-swatch">locked</span></td>
              </tr>
              <tr>
                <td>Footer</td>
                <td><span className="cs-fig-btn">Run</span></td>
                <td><span className="cs-fig-btn is-ghost">Review</span></td>
                <td><span className="cs-fig-btn is-lock">Lock</span></td>
              </tr>
            </tbody>
          </table>
          <div className="cs-fig-total is-plain">
            <span>Same tokens as the HRMS system</span>
            <span>8 components</span>
          </div>
        </div>
      }
    />
  );
}

export default function PayrollFigure({ kind }) {
  if (kind === 'flow') return <FlowFigure />;
  if (kind === 'exceptions') return <ExceptionsFigure />;
  if (kind === 'states') return <StatesFigure />;
  if (kind === 'system') return <SystemFigure />;
  return null;
}
