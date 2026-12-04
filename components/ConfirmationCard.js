// components/ConfirmationCard.js
// Shown after parsing free-text input: lets the user confirm ("Yes") or "Edit"
// before saving to SQLite. Also asks serving size & ABV% if alcohol was mentioned.

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Card from './Card';
import Button from './Button';
import { buildConfirmationSummary, calcStandardDrinks } from '../engine/parser';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const ALCOHOL_PRESETS = [
  { label: 'Beer (330ml, 5%)', volumeMl: 330, abv: 5 },
  { label: 'Wine (150ml, 12%)', volumeMl: 150, abv: 12 },
  { label: 'Spirits (45ml, 40%)', volumeMl: 45, abv: 40 },
];

export default function ConfirmationCard({
  parsed,
  isTeen,
  onConfirm,
  onEdit,
  onCancel,
}) {
  const colors = useThemeColors();
  const [selectedPreset, setSelectedPreset] = useState(null);

  const summary = buildConfirmationSummary(parsed);
  const needsAlcohol = !isTeen && parsed.needsAlcoholDetails;

  const handleConfirm = () => {
    let finalParsed = { ...parsed };
    if (needsAlcohol && selectedPreset) {
      const count = parsed.standardDrinks || 1;
      finalParsed.standardDrinks = calcStandardDrinks(
        selectedPreset.volumeMl,
        selectedPreset.abv,
        count
      );
      finalParsed.needsAlcoholDetails = false;
    }
    onConfirm(finalParsed);
  };

  return (
    <Card tinted style={styles.card}>
      <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 4 }]}>
        CONFIRM BEFORE SAVING
      </Text>
      <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary, marginBottom: SPACING.md }]}>
        {summary}
      </Text>

      {needsAlcohol ? (
        <View style={styles.alcBox}>
          <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
            Which serving size and strength? (1 standard drink = 10 g pure alcohol)
          </Text>
          <View style={styles.presetCol}>
            {ALCOHOL_PRESETS.map((p) => {
              const active = selectedPreset?.label === p.label;
              return (
                <TouchableOpacity
                  key={p.label}
                  style={[
                    styles.presetBtn,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    triggerLightHaptic();
                    setSelectedPreset(p);
                  }}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.footnote,
                      { color: active ? colors.white : colors.textPrimary, fontWeight: '600' },
                    ]}
                  >
                    {p.label} → {calcStandardDrinks(p.volumeMl, p.abv, parsed.standardDrinks || 1)} std
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.btnRow}>
        <View style={styles.half}>
          <Button title="Yes, Save" onPress={handleConfirm} />
        </View>
        <View style={styles.half}>
          <Button title="Edit" variant="secondary" onPress={onEdit} />
        </View>
      </View>

      <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary }]}>
          Cancel
        </Text>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
  },
  alcBox: {
    marginBottom: SPACING.md,
  },
  presetCol: {
    gap: SPACING.xs,
  },
  presetBtn: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  half: {
    flex: 1,
  },
  cancelBtn: {
    minHeight: MIN_TAP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
});
