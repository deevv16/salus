// components/StatTile.js
// Clean stat tile with large number, small label, and tiny trend arrow.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, TYPOGRAPHY, RADII, CARD_SHADOW } from '../theme/theme';

export default function StatTile({ value, label, trend = 'steady' }) {
  const colors = useThemeColors();

  const trendIcon =
    trend === 'up'
      ? 'arrow-up'
      : trend === 'down'
      ? 'arrow-down'
      : 'remove';

  const trendColor =
    trend === 'up'
      ? colors.primary
      : trend === 'down'
      ? colors.amberText
      : colors.textTertiary;

  return (
    <View
      style={[
        styles.tile,
        {
          backgroundColor: colors.surface,
          borderRadius: RADII.card,
          ...CARD_SHADOW,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary }]}>
          {value}
        </Text>
        <View
          style={[
            styles.arrowPill,
            {
              backgroundColor:
                trend === 'down' ? colors.amberBg : colors.surfaceTint,
            },
          ]}
        >
          <Ionicons name={trendIcon} size={13} color={trendColor} />
        </View>
      </View>
      <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    padding: SPACING.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowPill: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
