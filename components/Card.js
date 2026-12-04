// components/Card.js
// Shared modern card with 20px corner radius, soft shadow, and optional press animation.

import React, { useRef } from 'react';
import { View, Pressable, Animated } from 'react-native';
import { useThemeColors, RADII, SPACING, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function Card({
  children,
  style,
  tinted = false,
  noPadding = false,
  onPress,
}) {
  const colors = useThemeColors();
  const scale = useRef(new Animated.Value(1)).current;

  const baseStyle = {
    backgroundColor: tinted ? colors.surfaceTint : colors.surface,
    borderRadius: RADII.card,
    padding: noPadding ? 0 : SPACING.lg,
    ...CARD_SHADOW,
    shadowColor: colors.shadow,
  };

  if (!onPress) {
    return <View style={[baseStyle, style]}>{children}</View>;
  }

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      onPress={() => {
        triggerLightHaptic();
        onPress();
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[baseStyle, style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
