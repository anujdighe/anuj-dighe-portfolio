import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, RotateCcw, Shuffle } from "lucide-react";
import { playPortraitClick } from "../../../engines/audioEngine";
import {
  createPortrait,
  MOOD_NAMES,
  PRIMARY_MOOD_IDS,
  SECONDARY_MOOD_IDS,
  type PortraitController,
  type PortraitTheme,
} from "./portraitEngine";
import "./portrait.css";

const PRIMARY_SET = new Set<number>(PRIMARY_MOOD_IDS);

function readDocumentTheme(): PortraitTheme {
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

export default function AboutPortrait() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PortraitController | null>(null);

  const [activeMood, setActiveMood] = useState<number>(0);
  const [moreOpen, setMoreOpen] = useState<boolean>(false);
  const [nearViewport, setNearViewport] = useState<boolean>(false);

  // Lazy-init observer: only boot engine & load portrait PNGs when near the viewport
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }

    const lazyObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          lazyObs.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    lazyObs.observe(el);
    return () => lazyObs.disconnect();
  }, []);

  // Engine lifecycle (StrictMode-safe) + theme MutationObserver + viewport pause/resume
  useEffect(() => {
    if (!nearViewport) return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const controller = createPortrait({
      canvas,
      stage,
      getTheme: readDocumentTheme,
      onMoodChange: (moodIndex) => setActiveMood(moodIndex),
    });
    engineRef.current = controller;

    // Subscribe to portfolio theme switches (works seamlessly with circular View Transition reveal)
    const themeObserver = new MutationObserver(() => {
      controller.setTheme(readDocumentTheme());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Pause draw loop whenever stage scrolls out of viewport
    let visObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      visObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting) controller.resume();
          else controller.pause();
        },
        { threshold: 0.01 }
      );
      visObserver.observe(stage);
    }

    return () => {
      themeObserver.disconnect();
      visObserver?.disconnect();
      controller.destroy();
      if (engineRef.current === controller) {
        engineRef.current = null;
      }
    };
  }, [nearViewport]);

  const isHiddenActive = !PRIMARY_SET.has(activeMood);
  const moreLabel = moreOpen
    ? "Show less"
    : isHiddenActive
      ? MOOD_NAMES[activeMood]
      : "Show more";

  return (
    <div ref={rootRef} className="about-portrait-root" data-ui-sound="custom">
      <section className="grid-band" aria-label="Interactive portrait hero">
        <div ref={stageRef} className="grid-cell ap-stage">
          <canvas
            ref={canvasRef}
            className="ap-canvas"
            role="img"
            aria-label="Interactive dither portrait of Anuj Dighe"
          />
        </div>
      </section>

      <section className="grid-band" aria-label="Expression controls">
        <div className="grid-cell ap-controls-band">
          <div
            className="ap-row-primary"
            role="group"
            aria-label="Key portrait expressions"
          >
            {PRIMARY_MOOD_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeMood === id}
                className={`ap-mood-btn${activeMood === id ? " is-selected" : ""}`}
                onClick={() => {
                  playPortraitClick(id);
                  engineRef.current?.setEmotion(id, 0);
                }}
              >
                <span>{MOOD_NAMES[id]}</span>
              </button>
            ))}

            <button
              type="button"
              className={`ap-mood-btn ap-more-toggle${moreOpen ? " is-open" : ""}${
                isHiddenActive && !moreOpen ? " has-active" : ""
              }`}
              aria-expanded={moreOpen}
              aria-controls="ap-more-row"
              onClick={() => {
                playPortraitClick(3);
                setMoreOpen((prev) => !prev);
              }}
            >
              <span>{moreLabel}</span>
              <ChevronDown size={12} className="ap-chev" aria-hidden="true" />
            </button>

            <span className="ap-divider" aria-hidden="true" />

            <button
              type="button"
              className="ap-icon-btn"
              aria-label="Random expression"
              title="Random expression"
              onClick={() => {
                playPortraitClick(5);
                engineRef.current?.randomMood();
              }}
            >
              <Shuffle size={13} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="ap-icon-btn"
              aria-label="Replay recollection"
              title="Replay recollection"
              onClick={() => {
                playPortraitClick(1);
                engineRef.current?.replay();
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          </div>

          <div
            id="ap-more-row"
            className={`ap-row-collapse${moreOpen ? " is-open" : ""}`}
            aria-hidden={!moreOpen}
          >
            <div className="ap-row-collapse-inner">
              <div
                className="ap-row-secondary"
                role="group"
                aria-label="Additional portrait expressions"
              >
                {SECONDARY_MOOD_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activeMood === id}
                    className={`ap-mood-btn${activeMood === id ? " is-selected" : ""}`}
                    onClick={() => {
                      playPortraitClick(id);
                      engineRef.current?.setEmotion(id, 0);
                    }}
                  >
                    <span>{MOOD_NAMES[id]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
