// components/WeekStrip.js
// 7-day strip under the hero card with soft colored dots for what was logged
// (green = activity, teal = sleep/water, soft gold = meals). No red, no missed markers.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from './Card';
import { formatDateKey } from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const SHORT_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function WeekStrip({
  allLogs = {},
  goalLogs = [],
  earnedMap = {},
  selectedDate,
  onSelectDate,
  onOpenMonthCalendar,
}) {
  const colors = useThemeColors();
  const today = new Date();
  const days = [];

  const goalDoneDates = new Set(
    (goalLogs || [])
      .filter((g) => g.outcome === 'completed' || g.outcome === 'half')
      .map((g) => g.date_key)
  );
  const starDates = new Set(
    Object.values(earnedMap || {}).map((iso) => String(iso).slice(0, 10))
  );

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    const entry = allLogs[key] || null;
    days.push({
      key,
      weekday: SHORT_DAYS[d.getDay()],
      dayNum: d.getDate(),
      hasSleepOrWater: Boolean(entry && (entry.sleepHours !== null || entry.waterGlasses !== null)),
      hasActivity: Boolean(entry && entry.activityLevel && entry.activityLevel !== 'none'),
      hasMeals: Boolean(entry && entry.meals && Object.keys(entry.meals).length > 0),
      hasGoalStep: goalDoneDates.has(key),
      hasStar: starDates.has(key),
    });
  }

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600' }]}>
          This week
        </Text>
        <TouchableOpacity
          style={styles.calBtn}
          onPress={() => {
            triggerLightHaptic();
            onOpenMonthCalendar();
          }}
          accessibilityLabel="Open monthly calendar"
        >
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.strip}>
        {days.map((item) => {
          const isSelected = item.key === selectedDate;
          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.dayCell,
                {
                  backgroundColor: isSelected ? colors.primary : colors.background,
                },
              ]}
              onPress={() => {
                triggerLightHaptic();
                onSelectDate(item.key);
              }}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  { color: isSelected ? colors.white : colors.textTertiary },
                ]}
              >
                {item.weekday}
              </Text>
              <Text
                style={[
                  TYPOGRAPHY.subhead,
                  {
                    color: isSelected ? colors.white : colors.textPrimary,
                    fontWeight: '600',
                    marginVertical: 2,
                  },
                ]}
              >
                {item.dayNum}
              </Text>
              <View style={styles.dotsRow}>
                {item.hasActivity ? (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#2E7D4B' }]} />
                ) : null}
                {item.hasSleepOrWater ? (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#4A90A4' }]} />
                ) : null}
                {item.hasMeals ? (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#C59A4B' }]} />
                ) : null}
                {item.hasGoalStep ? (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#7A6BB0' }]} />
                ) : null}
                {item.hasStar ? (
                  <Text style={{ fontSize: 8, color: isSelected ? colors.white : '#D4A843', lineHeight: 8 }}>
                    ★
                  </Text>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  calBtn: {
    minWidth: MIN_TAP_SIZE,
    minHeight: MIN_TAP_SIZE,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  strip: {
    flexDirection: 'row',
    gap: 6,
  },
  dayCell: {
    flex: 1,
    minHeight: MIN_TAP_SIZE + 16,
    borderRadius: RADII.input,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
    alignItems: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
