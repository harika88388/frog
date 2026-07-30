export const ANIMATION_TOKENS = {
  popover: {
    openDurationMs: 200,
    closeDurationMs: 180,
    easingOpen: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easingClose: 'cubic-bezier(0.7, 0, 0.84, 0)',
  },
  blink: {
    durationMs: 100,
    minIntervalMs: 2500,
    maxIntervalMs: 6000,
  },
  cursorTrack: {
    dampFactor: 0.2,
    maxOffsetPx: 6,
  },
  tongue: {
    durationMs: 600,
    extendDurationMs: 200,
    retractDurationMs: 250,
  },
} as const;

export const MASCOT_THEME = {
  bodyFill: '#A78BFA',
  strokeDark: '#1E1B4B',
  blushPink: '#F472B6',
  tongueFill: '#F472B6',
  tongueStroke: '#E11D48',
  eyeWhite: '#FFFFFF',
} as const;
