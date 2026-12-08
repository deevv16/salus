// components/MonthlyCalendarModal.js
// Strava-style monthly calendar modal: soft colored dots per day for logged habits.
// No red markers, no "missed" warnings—missing days stay silent and neutral.

import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Button from './Button';
import { formatDateKey } from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function MonthlyCalendarModal({
  visible,
  allLogs = {},
  goalLogs = [],
  earnedMap = {},
  selectedDate,
  onSelectDate,
  onClose,
}) {
  const colors = useThemeColors();
  const [viewDate, setViewDate] = useState(() => new Date());

  const goalDoneDates = new Set(
    (goalLogs || [])
      .filter((g) => g.outcome === 'completed' || g.outcome === 'half')
      .map((g) => g.date_key)
  );
  const starDates = new Set(
    Object.values(earnedMap || {}).map((iso) => String(iso).slice(0, 10))
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const key = formatDateKey(new Date(year, month, d));
    const entry = allLogs[key] || null;
    cells.push({
      key,
      dayNum: d,
      hasActivity: Boolean(entry && entry.activityLevel && entry.activityLevel !== 'none'),
      hasSleepOrWater: Boolean(entry && (entry.sleepHours !== null || entry.waterGlasses !== null)),
      hasMeals: Boolean(entry && entry.meals && Object.keys(entry.meals).length > 0),
      hasGoalStep: goalDoneDates.has(key),
      hasStar: starDates.has(key),
    });
  }

  const changeMonth = (delta) => {
    triggerLightHaptic();
    const next = new Date(year, month + delta, 1);
    setViewDate(next);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.surface, ...CARD_SHADOW }]}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.navBtn} onPress={() => changeMonth(-1)}>
              <Ionicons name="chevron-back" size={22} color={colors.primary} />
            </TouchableOpacity>
            <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>
              {monthLabel}
            </Text>
            <TouchableOpacity style={styles.navBtn} onPress={() => changeMonth(1)}>
              <Ionicons name="chevron-forward" size={22} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekdaysRow}>
            {WEEKDAYS.map((w, idx) => (
              <Text
                key={idx}
                style={[TYPOGRAPHY.caption, styles.weekdayLabel, { color: colors.textTertiary }]}
              >
                {w}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((cell, idx) => {
              if (!cell) {
                return <View key={`empty-${idx}`} style={styles.cell} />;
              }
              const isSelected = cell.key === selectedDate;
              return (
                <TouchableOpacity
                  key={cell.key}
                  style={[
                    styles.cell,
                    { backgroundColor: isSelected ? colors.primary : colors.background },
                  ]}
                  onPress={() => {
                    triggerLightHaptic();
                    onSelectDate(cell.key);
                    onClose();
                  }}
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
                    {cell.dayNum}
                  </Text>
                  <View style={styles.dotsRow}>
                    {cell.hasActivity ? (
                      <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#2E7D4B' }]} />
                    ) : null}
                    {cell.hasSleepOrWater ? (
                      <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#4A90A4' }]} />
                    ) : null}
                    {cell.hasMeals ? (
                      <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#C59A4B' }]} />
                    ) : null}
                    {cell.hasGoalStep ? (
                      <View style={[styles.dot, { backgroundColor: isSelected ? colors.white : '#7A6BB0' }]} />
                    ) : null}
                    {cell.hasStar ? (
                      <Text style={{ fontSize: 7, color: isSelected ? colors.white : '#D4A843', lineHeight: 7 }}>
                        ★
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#2E7D4B', marginRight: 4 }]} />
              <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>Activity</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#4A90A4', marginRight: 4 }]} />
              <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>Sleep/Water</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#C59A4B', marginRight: 4 }]} />
              <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>Meals</Text>
            </View>
          </View>

          <Button title="Close" variant="secondary" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(22, 31, 25, 0.45)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    borderRadius: RADII.card,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  navBtn: {
    minWidth: MIN_TAP_SIZE,
    minHeight: MIN_TAP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: SPACING.md,
  },
  cell: {
    width: '13.2%',
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 2,
    height: 5,
    marginTop: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
