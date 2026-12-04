// characters/characterState.js
// Central character state object, animation speed settings (one place),
// and fallback visual-state helper.

export const DEFAULT_CHARACTER_STATE = {
  energy: 55,
  sleep: 55,
  nutrition: 55,
  activity: 55,
  mood: 55,
};

// Central animation speeds (milliseconds per frame) — edit in one place.
export const ANIMATION_SPEEDS = {
  idle: 440,
  greeting: 320,
  tired: 540,
  energetic: 280,
  drink: 340,
  eat: 340,
  workout: 260,
  sleep: 600,
  celebrate: 280,
  comfort: 480,
};

// Preset appearance tags for the hidden Debug panel on Domi
export const APPEARANCE_DEBUG_PRESETS = {
  low: {
    eyes: 'dark-circles',
    posture: 'slouched',
    glow: 'none',
    expression: 'weary',
    fitLook: 'relaxed',
    recoveryShimmer: false,
  },
  normal: {
    eyes: 'normal',
    posture: 'neutral',
    glow: 'none',
    expression: 'calm',
    fitLook: 'relaxed',
    recoveryShimmer: false,
  },
  great: {
    eyes: 'fresh',
    posture: 'upright',
    glow: 'soft',
    expression: 'happy',
    fitLook: 'active',
    recoveryShimmer: true,
  },
};

export const CHARACTER_STATE_PRESETS = {
  low: { energy: 25, sleep: 25, nutrition: 35, activity: 25, mood: 30 },
  normal: { ...DEFAULT_CHARACTER_STATE },
  great: { energy: 88, sleep: 85, nutrition: 85, activity: 88, mood: 88 },
};
