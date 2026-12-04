// components/OptionRow.js
// Clean pill/chip selector row with 44pt+ tap targets and light haptic feedback.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function OptionRow({ label, options, value, onChange }) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: 6 }]}>
          {label}
        </Text>
      ) : null}

      <View style={styles.row}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.pill,
                {
                  backgroundColor: isSelected ? colors.primary : colors.background,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                triggerLightHaptic();
                onChange(opt.value);
              }}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  TYPOGRAPHY.footnote,
                  {
                    color: isSelected ? colors.white : colors.textPrimary,
                    fontWeight: '600',
                  },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  pill: {
    flexGrow: 1,
    minWidth: '22%',
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
