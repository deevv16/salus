// components/WhatChangedCard.js
// Displays Today or This Week summary with positive-first wording (from messages.json),
// per-area rows (Sleep, Movement, Meals tags without calories, Mood), and optional
// adult-only Habit recovery row.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from './Card';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY } from '../theme/theme';

const AREA_ICONS = {
  sleep: 'moon-outline',
  activity: 'walk-outline',
  meals: 'nutrition-outline',
  mood: 'happy-outline',
};

export default function WhatChangedCard({ title, data }) {
  const colors = useThemeColors();

  return (
    <Card style={styles.card}>
      <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
        {title}
      </Text>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
        {data.summary}
      </Text>

      {(data.rows || []).map((row, idx) => {
        const isDown = row.direction === 'down';
        const isUp = row.direction === 'up';
        const chipBg = isDown ? colors.amberBg : colors.surfaceTint;
        const chipColor = isDown ? colors.amberText : colors.primary;
        const arrowIcon = isUp ? 'arrow-up' : isDown ? 'arrow-down' : 'remove';
        const statusText = isUp ? 'Improved' : isDown ? 'Resting' : 'Steady';

        return (
          <View
            key={row.key}
            style={[
              styles.row,
              idx < data.rows.length - 1
                ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider }
                : null,
            ]}
          >
            <View style={styles.rowLeft}>
              <Ionicons
                name={AREA_ICONS[row.key] || 'ellipse-outline'}
                size={18}
                color={colors.primary}
                style={{ marginRight: 10 }}
              />
              <View>
                <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary }]}>
                  {row.label}
                </Text>
                {row.mealCounts ? (
                  <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary }]}>
                    Healthy: {row.mealCounts.healthy} • Avg: {row.mealCounts.average} • Junk: {row.mealCounts.junk}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={[styles.chip, { backgroundColor: chipBg }]}>
              <Ionicons name={arrowIcon} size={12} color={chipColor} />
              <Text style={[TYPOGRAPHY.caption, { color: chipColor, marginLeft: 4 }]}>
                {statusText}
              </Text>
            </View>
          </View>
        );
      })}

      {data.habitRecovery ? (
        <View style={[styles.recoveryBox, { backgroundColor: colors.surfaceTint }]}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 2 }]}>
            HABIT RECOVERY
          </Text>
          <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary }]}>
            {data.habitRecovery.message}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  recoveryBox: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
});
