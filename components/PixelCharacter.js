// components/PixelCharacter.js
// Renders the 32x48 layered character via react-native-svg (crispEdges)
// with frame caching and AccessibilityInfo.isReduceMotionEnabled() support.

import React, { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { ANIMATION_SPEEDS } from '../characters/characterState';
import {
  getAnimationFrameCount,
  getCachedCharacterRuns,
} from '../characters/mirrorCharacterSprites';

export default function PixelCharacter({
  appearance = {},
  characterState,
  customization = {},
  animation = 'idle',
  pixelSize = 4.2,
  paused = false,
}) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Derive fallback appearance if caller only passed characterState
  const resolvedAppearance =
    appearance && appearance.eyes
      ? appearance
      : {
          eyes: (characterState?.sleep ?? 55) < 42 ? 'tired' : 'normal',
          posture: (characterState?.energy ?? 55) < 40 ? 'slouched' : 'neutral',
          glow: (characterState?.energy ?? 55) >= 75 ? 'soft' : 'none',
          expression: (characterState?.mood ?? 55) >= 72 ? 'happy' : 'calm',
          fitLook: 'relaxed',
          recoveryShimmer: false,
        };

  let activeAnim = animation;
  if (animation === 'idle' && resolvedAppearance.eyes === 'dark-circles') {
    activeAnim = 'tired';
  }

  const frameCount = getAnimationFrameCount(activeAnim);
  const intervalMs = ANIMATION_SPEEDS[activeAnim] || ANIMATION_SPEEDS.idle;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    setFrameIndex(0);
  }, [activeAnim]);

  useEffect(() => {
    if (reduceMotion || paused) return undefined;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frameCount);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [frameCount, intervalMs, reduceMotion, paused]);

  const runs = getCachedCharacterRuns({
    customization,
    appearance: resolvedAppearance,
    animation: activeAnim,
    frameIndex: reduceMotion ? 0 : frameIndex,
  });

  const width = Math.round(32 * pixelSize);
  const height = Math.round(48 * pixelSize);

  return (
    <Svg width={width} height={height} viewBox="0 0 32 48">
      {runs.map((r, idx) => (
        <Rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.color}
          shapeRendering="crispEdges"
        />
      ))}
    </Svg>
  );
}
