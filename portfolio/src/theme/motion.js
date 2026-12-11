/**
 * Centralized motion tokens following Emil Kowalski's design engineering principles:
 * - Strong custom ease-out for UI entrances/exits (never weak built-in ease-in)
 * - Fast UI durations (< 300ms for interactive feedback)
 * - Transform & opacity only (GPU-composited)
 */
export const EASE = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  drawer: [0.32, 0.72, 0, 1],
};

export const DURATION = {
  press: 0.14,
  fast: 0.18,
  base: 0.24,
  reveal: 0.44,
  sheet: 0.36,
};

export const SPRING = {
  tactile: { type: 'spring', duration: 0.38, bounce: 0.14 },
  sheet: { type: 'spring', stiffness: 320, damping: 34, mass: 0.9 },
};

export const VIEWPORT_ONCE = { once: true, amount: 0.14 };

export const REVEAL_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.reveal, ease: EASE.out },
  },
};
