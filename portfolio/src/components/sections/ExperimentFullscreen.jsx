import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { CASE_STUDIES } from '../../data/portfolioData';

export default function ExperimentFullscreen({ activeId, theme, onClose }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (!activeId) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const onMessage = (ev) => {
      if (ev.data && ev.data.type === 'portfolio-close-experiment') onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('message', onMessage);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('message', onMessage);
    };
  }, [activeId, onClose]);

  const handleIframeLoad = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage({ type: 'portfolio-theme', theme }, '*');
      win.postMessage({ type: 'portfolio-unlock-audio' }, '*');
    } catch {}
  };

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage({ type: 'portfolio-theme', theme }, '*');
      } catch {}
    }
  }, [theme]);

  const data = activeId ? CASE_STUDIES[activeId] : null;

  return (
    <AnimatePresence>
      {activeId && (
        <motion.div
          key="exp-layer"
          className="exp-full-layer"
          data-open="true"
          role="dialog"
          aria-modal="true"
          aria-label="Experiment Preview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
      <button
        type="button"
        className="exp-full-back"
        onClick={() => {
          onClose();
        }}
        aria-label="Back to portfolio"
      >
        <ArrowLeft size={14} />
        <span>Back</span>
      </button>

      <div className="exp-full-stage">
        {activeId === 'frog-pond' ? (
          <iframe
            ref={iframeRef}
            className="exp-full-iframe"
            title="Emerald Frog Pond"
            allow="autoplay"
            onLoad={handleIframeLoad}
            src={`/experiments/emerald_frog_pond.html#${theme}`}
          />
        ) : data?.liveEmbedUrl ? (
          <iframe
            ref={iframeRef}
            className="exp-full-iframe"
            title={data.title}
            allow="autoplay"
            onLoad={handleIframeLoad}
            src={data.liveEmbedUrl}
          />
        ) : data ? (
          <div className="exp-full-article">
            <div className="exp-full-kicker">{data.kicker || 'Experiment'}</div>
            <h1 className="exp-full-title">{data.title}</h1>
            {data.cover && (
              <div className="drawer-cover" style={{ marginBottom: 28 }}>
                <img src={data.cover} alt={data.title} />
              </div>
            )}
            {data.stats && (
              <div className="cs-meta-grid" style={{ marginBottom: 32 }}>
                {data.stats.map((st, i) => (
                  <div className="cs-meta-cell" key={i}>
                    <span>{st.label}</span>
                    <p>{st.value}</p>
                  </div>
                ))}
              </div>
            )}
            {data.problem && (
              <div className="cs-sec">
                <h3>Context</h3>
                <p>{data.problem}</p>
              </div>
            )}
            {data.decisions && (
              <div className="cs-sec">
                <h3>Key Decisions</h3>
                <ul className="exp-bullets">
                  {data.decisions.map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
            )}
            {data.outcome && (
              <div className="cs-sec">
                <h3>Outcome</h3>
                <p>{data.outcome}</p>
              </div>
            )}
          </div>
        ) : null}
      </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
