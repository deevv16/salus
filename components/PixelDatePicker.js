// components/PixelDatePicker.js
// Clean, modern Day / Month / Year selector with leap-year day adjustment.

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import Button from './Button';
import { triggerLightHaptic } from '../utils/haptics';

const MONTHS = [
  { value: 1, label: 'Jan' },
  { value: 2, label: 'Feb' },
  { value: 3, label: 'Mar' },
  { value: 4, label: 'Apr' },
  { value: 5, label: 'May' },
  { value: 6, label: 'Jun' },
  { value: 7, label: 'Jul' },
  { value: 8, label: 'Aug' },
  { value: 9, label: 'Sep' },
  { value: 10, label: 'Oct' },
  { value: 11, label: 'Nov' },
  { value: 12, label: 'Dec' },
];

function getDaysInMonth(year, month) {
  if (!month) return 31;
  return new Date(year || 2000, month, 0).getDate();
}

function padTwo(num) {
  return String(num).padStart(2, '0');
}

export default function PixelDatePicker({ label, onChange, helperText, error }) {
  const colors = useThemeColors();
  const [day, setDay] = useState(null);
  const [month, setMonth] = useState(null);
  const [year, setYear] = useState(null);
  const [activeModal, setActiveModal] = useState(null);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const list = [];
    for (let y = currentYear; y >= currentYear - 100; y -= 1) {
      list.push({ value: y, label: String(y) });
    }
    return list;
  }, []);

  const days = useMemo(() => {
    const maxDays = getDaysInMonth(year, month);
    const list = [];
    for (let d = 1; d <= maxDays; d += 1) {
      list.push({ value: d, label: padTwo(d) });
    }
    return list;
  }, [year, month]);

  const emitIfComplete = (nextDay, nextMonth, nextYear) => {
    if (nextDay && nextMonth && nextYear) {
      onChange(`${nextYear}-${padTwo(nextMonth)}-${padTwo(nextDay)}`);
    } else {
      onChange('');
    }
  };

  const handleSelectOption = (selectedValue) => {
    triggerLightHaptic();
    let nextDay = day;
    let nextMonth = month;
    let nextYear = year;

    if (activeModal === 'day') {
      nextDay = selectedValue;
      setDay(nextDay);
    } else if (activeModal === 'month') {
      nextMonth = selectedValue;
      setMonth(nextMonth);
    } else if (activeModal === 'year') {
      nextYear = selectedValue;
      setYear(nextYear);
    }

    const maxDays = getDaysInMonth(nextYear, nextMonth);
    if (nextDay && nextDay > maxDays) {
      nextDay = maxDays;
      setDay(nextDay);
    }

    emitIfComplete(nextDay, nextMonth, nextYear);
    setActiveModal(null);
  };

  const selectedMonthLabel = month
    ? MONTHS.find((m) => m.value === month)?.label
    : 'Month';

  const modalData =
    activeModal === 'day' ? days : activeModal === 'month' ? MONTHS : years;

  const modalTitle =
    activeModal === 'day'
      ? 'Select Day'
      : activeModal === 'month'
      ? 'Select Month'
      : 'Select Year';

  return (
    <View style={styles.container}>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600', marginBottom: 6 }]}>
        {label}
      </Text>

      <View style={styles.row}>
        {[
          { key: 'day', text: day ? padTwo(day) : 'Day', filled: Boolean(day), flex: 1 },
          { key: 'month', text: selectedMonthLabel, filled: Boolean(month), flex: 1 },
          { key: 'year', text: year ? String(year) : 'Year', filled: Boolean(year), flex: 1.2 },
        ].map((box) => (
          <TouchableOpacity
            key={box.key}
            style={[
              styles.box,
              {
                flex: box.flex,
                backgroundColor: colors.background,
                borderColor: error ? colors.error : colors.border,
              },
            ]}
            onPress={() => {
              triggerLightHaptic();
              setActiveModal(box.key);
            }}
            activeOpacity={0.75}
          >
            <Text
              style={[
                TYPOGRAPHY.callout,
                { color: box.filled ? colors.textPrimary : colors.textTertiary },
              ]}
            >
              {box.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {helperText ? (
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginTop: 6 }]}>
          {helperText}
        </Text>
      ) : null}
      {error ? (
        <Text style={[TYPOGRAPHY.footnote, { color: colors.error, marginTop: 6 }]}>
          {error}
        </Text>
      ) : null}

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, ...CARD_SHADOW },
            ]}
          >
            <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, textAlign: 'center', marginBottom: SPACING.md }]}>
              {modalTitle}
            </Text>

            <FlatList
              data={modalData}
              keyExtractor={(item) => String(item.value)}
              style={styles.list}
              renderItem={({ item }) => {
                const isSelected =
                  (activeModal === 'day' && item.value === day) ||
                  (activeModal === 'month' && item.value === month) ||
                  (activeModal === 'year' && item.value === year);

                return (
                  <TouchableOpacity
                    style={[
                      styles.optionItem,
                      {
                        borderBottomColor: colors.divider,
                        backgroundColor: isSelected ? colors.surfaceTint : 'transparent',
                      },
                    ]}
                    onPress={() => handleSelectOption(item.value)}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.callout,
                        {
                          color: isSelected ? colors.primary : colors.textPrimary,
                          fontWeight: isSelected ? '600' : '400',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            <Button title="Cancel" variant="secondary" onPress={() => setActiveModal(null)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  box: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(22, 31, 25, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    maxHeight: '70%',
    borderRadius: RADII.card,
    padding: SPACING.lg,
  },
  list: {
    marginBottom: SPACING.md,
  },
  optionItem: {
    minHeight: MIN_TAP_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
