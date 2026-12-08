// components/NumberStepper.js
// Modern "-" / "+" stepper with 44pt+ tap targets, Ionicons, and light haptics.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function NumberStepper({
  label,
  value,
  onChange,
  min = 0,
  max = 12,
  step = 1,
  unit = '',
}) {
  const colors = useThemeColors();

  const handleDecrease = () => {
    triggerLightHaptic();
    onChange(Math.max(min, Number((value - step).toFixed(1))));
  };

  const handleIncrease = () => {
    triggerLightHaptic();
    onChange(Math.min(max, Number((value + step).toFixed(1))));
  };

  return (
    <View style={styles.container}>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600', marginBottom: 6 }]}>
        {label}
      </Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={[
            styles.stepBtn,
            { backgroundColor: colors.surfaceTint, opacity: value <= min ? 0.4 : 1 },
          ]}
          onPress={handleDecrease}
          disabled={value <= min}
          activeOpacity={0.75}
        >
          <Ionicons name="remove" size={20} color={colors.primary} />
        </TouchableOpacity>

        <View
          style={[
            styles.valueBox,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>
            {value}
            {unit ? ` ${unit}` : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.stepBtn,
            { backgroundColor: colors.surfaceTint, opacity: value >= max ? 0.4 : 1 },
          ]}
          onPress={handleIncrease}
          disabled={value >= max}
          activeOpacity={0.75}
        >
          <Ionicons name="add" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepBtn: {
    width: MIN_TAP_SIZE + 4,
    height: MIN_TAP_SIZE,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueBox: {
    flex: 1,
    height: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
