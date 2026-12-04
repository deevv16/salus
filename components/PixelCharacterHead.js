// components/PixelCharacterHead.js
// Circular avatar showing the 32x48 character's head (viewBox cropped to head)
// with crisp nearest-neighbor SVG scaling.

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { getCachedCharacterRuns } from '../characters/mirrorCharacterSprites';
import { useThemeColors } from '../theme/theme';

export default function PixelCharacterHead({
  appearance = {},
  characterState,
  customization = {},
  size = 84,
}) {
  const colors = useThemeColors();

  const resolvedAppearance =
    appearance && appearance.eyes
      ? appearance
      : {
          eyes: (characterState?.sleep ?? 55) < 42 ? 'tired' : 'normal',
          posture: 'neutral',
          glow: 'none',
          expression: (characterState?.mood ?? 55) >= 72 ? 'happy' : 'calm',
          fitLook: 'relaxed',
          recoveryShimmer: false,
        };

  const runs = getCachedCharacterRuns({
    customization,
    appearance: resolvedAppearance,
    animation: 'idle',
    frameIndex: 0,
  });

  const innerSize = size - 10;

  return (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: colors.primarySoft,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <View
        style={[
          styles.circle,
          {
            borderRadius: innerSize / 2,
            backgroundColor: colors.surfaceTint,
          },
        ]}
      >
        <Svg width={innerSize} height={innerSize} viewBox="6 3 20 20">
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  circle: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
