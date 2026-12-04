// components/HabitHistoryCalendar.js
// Calm 14-day history strip inside a modern rounded Card.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Card from './Card';
import { formatDateKey } from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HabitHistoryCalendar({ allLogs = {}, selectedDate, onSelectDate }) {
  const colors = useThemeColors();
  const today = new Date();
  const days = [];

  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    days.push({
      key,
      dayNum: d.getDate(),
      weekday: SHORT_DAYS[d.getDay()],
      hasLog: Boolean(allLogs[key]),
    });
  }

  return (
    <Card style={styles.card}>
      <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.md }]}>
        Recent days
      </Text>
      <View style={styles.grid}>
        {days.map((item) => {
          const isSelected = item.key === selectedDate;
          return (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.cell,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : item.hasLog
                    ? colors.surfaceTint
                    : colors.background,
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
                  },
                ]}
              >
                {item.dayNum}
              </Text>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: item.hasLog
                      ? isSelected
                        ? colors.white
                        : colors.primary
                      : 'transparent',
                  },
                ]}
              />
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cell: {
    width: '12.8%',
    minWidth: 38,
    minHeight: MIN_TAP_SIZE + 6,
    borderRadius: RADII.input,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 2,
  },
});
