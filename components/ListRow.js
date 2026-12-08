// components/ListRow.js
// Clean Accounts-Center-style row with an Ionicons outline icon, title,
// optional right value, chevron, thin divider, and 44pt+ tap target.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function ListRow({
  iconName,
  title,
  subtitle,
  onPress,
  showDivider = true,
}) {
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[
        styles.row,
        showDivider
          ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider }
          : null,
      ]}
      onPress={() => {
        triggerLightHaptic();
        onPress?.();
      }}
      activeOpacity={0.7}
      accessibilityRole="button"
    >
      <View style={styles.left}>
        {iconName ? (
          <View style={[styles.iconWrap, { backgroundColor: colors.surfaceTint }]}>
            <Ionicons name={iconName} size={20} color={colors.primary} />
          </View>
        ) : null}
        <View style={styles.textWrap}>
          <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle ? (
            <Text style={[TYPOGRAPHY.footnote, { color: colors.textTertiary }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TAP_SIZE + 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  textWrap: {
    flex: 1,
  },
});
