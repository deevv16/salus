// characters/mirrorCharacterSprites.js
// Builds & caches 32x48 frames for all 10 animations (4+ frames each)
// and merges horizontal pixel runs for fast, crisp SVG rendering.

import { compose32x48Frame } from './pixelLayers';
import {
  HAIR_COLORS,
  SKIN_TONES,
  OUTFITS,
  PALETTES,
} from './characterCustomization';

const ANIMATION_POSES = {
  idle: [
    { bobY: 0 },
    { bobY: 0 },
    { bobY: 1 },
    { bobY: 0 },
    { bobY: 0, blink: true },
    { bobY: 1 },
  ],
  greeting: [
    { bobY: 0, waveRight: true },
    { bobY: -1, waveRight: true },
    { bobY: 0, waveRight: true, blink: true },
    { bobY: -1, waveRight: true },
  ],
  tired: [
    { bobY: 1 },
    { bobY: 1, yawn: true },
    { bobY: 2, yawn: true },
    { bobY: 1, blink: true },
  ],
  energetic: [
    { bobY: 0 },
    { bobY: -1, armRaise: 1 },
    { bobY: 0 },
    { bobY: -1, armRaise: 1 },
  ],
  drink: [
    { bobY: 0 },
    { bobY: 0, prop: 'water' },
    { bobY: 1, prop: 'water' },
    { bobY: 0 },
  ],
  eat: [
    { bobY: 0 },
    { bobY: 0, prop: 'food' },
    { bobY: 1, prop: 'food' },
    { bobY: 0 },
  ],
  workout: [
    { bobY: 0, armRaise: 1 },
    { bobY: 1, armRaise: 3 },
    { bobY: 0, armRaise: 1 },
    { bobY: 1, armRaise: 3 },
  ],
  sleep: [
    { bobY: 1, sleeping: true, prop: 'zzz' },
    { bobY: 1, sleeping: true, prop: 'zzz' },
    { bobY: 2, sleeping: true, prop: 'zzz' },
    { bobY: 2, sleeping: true, prop: 'zzz' },
  ],
  celebrate: [
    { bobY: -1, armRaise: 4 },
    { bobY: 0, armRaise: 2 },
    { bobY: -1, armRaise: 4 },
    { bobY: 0, armRaise: 2 },
  ],
  comfort: [
    { bobY: 0 },
    { bobY: 1, blink: true },
    { bobY: 1 },
    { bobY: 0 },
  ],
};

// Bounded frame cache so memory never grows over long idling
const FRAME_CACHE = new Map();
const MAX_CACHE_SIZE = 120;

export function getAnimationFrameCount(animationName = 'idle') {
  return (ANIMATION_POSES[animationName] || ANIMATION_POSES.idle).length;
}

function resolvePalette(customization = {}) {
  const hairObj = HAIR_COLORS.find((h) => h.id === customization.hairColor) || HAIR_COLORS[0];
  const skinObj = SKIN_TONES.find((s) => s.id === customization.skinTone) || SKIN_TONES[2];
  const outfitObj = OUTFITS.find((o) => o.id === customization.outfit) || OUTFITS[0];
  const palObj = PALETTES.find((p) => p.id === customization.palette) || PALETTES[0];

  return {
    H: hairObj.hex,
    S: skinObj.hex,
    E: '#161F19',
    K: '#5E4B42',
    Z: '#8D7D8C',
    M: '#A66E60',
    T: outfitObj.main,
    C: outfitObj.trim,
    P: palObj.pants,
    B: palObj.shoes,
    A: customization.accessory === 'sunglasses' ? '#161F19' : '#3C5947',
    D: palObj.accent,
    G: '#7BC47F',
    R: '#F2C96B',
    W: '#5CA9D6',
    F: '#D96B52',
  };
}

/**
 * Merge adjacent same-color pixels into horizontal SVG rect runs.
 */
function gridToRuns(grid, palette) {
  const runs = [];
  for (let y = 0; y < grid.length; y += 1) {
    const row = grid[y];
    let x = 0;
    while (x < row.length) {
      const code = row[x];
      if (code === '.') {
        x += 1;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === code) {
        end += 1;
      }
      runs.push({
        x,
        y,
        w: end - x,
        color: palette[code] || '#161F19',
      });
      x = end;
    }
  }
  return runs;
}

export function getCachedCharacterRuns({
  customization = {},
  appearance = {},
  animation = 'idle',
  frameIndex = 0,
}) {
  const poses = ANIMATION_POSES[animation] || ANIMATION_POSES.idle;
  const safeIdx = frameIndex % poses.length;
  const key = JSON.stringify({ customization, appearance, animation, safeIdx });

  if (FRAME_CACHE.has(key)) {
    return FRAME_CACHE.get(key);
  }

  const pose = { ...poses[safeIdx], frameIdx: safeIdx };
  const grid = compose32x48Frame({ customization, appearance, pose });
  const palette = resolvePalette(customization);
  const runs = gridToRuns(grid, palette);

  if (FRAME_CACHE.size >= MAX_CACHE_SIZE) {
    const firstKey = FRAME_CACHE.keys().next().value;
    FRAME_CACHE.delete(firstKey);
  }
  FRAME_CACHE.set(key, runs);
  return runs;
}
