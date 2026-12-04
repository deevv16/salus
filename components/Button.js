// components/Button.js
// Modern rounded button (14px radius, or pill 999) with scale-down press feedback,
// minimum 44pt tap target, and light haptic feedback.

import React, { useRef } from 'react';
import { Pressable, Text, Animated, StyleSheet } from 'react-native';
import { useThemeColors, RADII, SPACING, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function Button({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'ghost'
  pill = false,
  disabled = false,
  accessibilityLabel,
  style,
}) {
  const colors = useThemeColors();
  const scale = useRef(new Animated.Value(1)).current;

  const isSecondary = variant === 'secondary';
  const isGhost = variant === 'ghost';

  const bgColor = isSecondary
    ? colors.surfaceTint
    : isGhost
    ? 'transparent'
    : colors.primary;

  const textColor = isSecondary || isGhost ? colors.primary : colors.white;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        triggerLightHaptic();
        onPress?.();
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled }}
    >
      <Animated.View
        style={[
          styles.base,
          {
            backgroundColor: bgColor,
            borderRadius: pill ? RADII.chip : RADII.button,
            opacity: disabled ? 0.55 : 1,
            transform: [{ scale }],
          },
          style,
        ]}
      >
        <Text style={[TYPOGRAPHY.headline, { color: textColor }]}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TAP_SIZE,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
