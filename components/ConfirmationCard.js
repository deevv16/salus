// components/ConfirmationCard.js
// Shown after parsing free-text input: lets the user review & adjust meal tags,
// food groups, and alcohol serving details before saving to SQLite.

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

const MEAL_TAGS = ['healthy', 'average', 'junk', 'skipped'];

const GROUP_LABELS = {
  cereals_millets: 'Cereals',
  pulses: 'Pulses',
  vegetables: 'Vegetables',
  fruits: 'Fruits',
  milk_curd: 'Dairy',
  eggs_fish_meat: 'Protein',
  nuts_seeds: 'Nuts/Seeds',
  oils_fats: 'Fats',
};

export default function ConfirmationCard({
  parsed,
  isTeen,
  onConfirm,
  onEdit,
  onCancel,
}) {
  const colors = useThemeColors();
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [mealTagOverrides, setMealTagOverrides] = useState({});

  const summary = buildConfirmationSummary(parsed);
  const needsAlcohol = !isTeen && parsed.needsAlcoholDetails;
  const mealEntries = Object.entries(parsed.mealDetails || {});
  const foodGroups = (parsed.foodGroupsCovered || []).map((g) => GROUP_LABELS[g] || g);

  const handleConfirm = () => {
    const mergedMeals = { ...(parsed.meals || {}), ...mealTagOverrides };
    const mergedDetails = { ...(parsed.mealDetails || {}) };
    for (const [slot, tag] of Object.entries(mealTagOverrides)) {
      if (mergedDetails[slot]) {
        mergedDetails[slot] = { ...mergedDetails[slot], tag };
      }
    }

    let finalParsed = {
      ...parsed,
      meals: mergedMeals,
      mealDetails: mergedDetails,
    };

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
      <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
        {summary}
      </Text>

      {foodGroups.length > 0 ? (
        <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, marginBottom: SPACING.sm }]}>
          Food groups: {foodGroups.join(', ')}
        </Text>
      ) : null}

      {mealEntries.length > 0 ? (
        <View style={styles.mealsBox}>
          {mealEntries.map(([slot, detail]) => {
            const currentTag = mealTagOverrides[slot] || detail.tag;
            return (
              <View key={slot} style={[styles.mealRow, { borderTopColor: colors.divider }]}>
                <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary, fontWeight: '600', marginBottom: 4 }]}>
                  {slot.charAt(0).toUpperCase() + slot.slice(1)}: {(detail.items || []).join(', ')}
                </Text>
                <View style={styles.tagRow}>
                  {MEAL_TAGS.map((tag) => {
                    const active = currentTag === tag;
                    return (
                      <TouchableOpacity
                        key={tag}
                        style={[
                          styles.tagChip,
                          {
                            backgroundColor: active ? colors.primary : colors.surface,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}
                        onPress={() => {
                          triggerLightHaptic();
                          setMealTagOverrides((prev) => ({ ...prev, [slot]: tag }));
                        }}
                      >
                        <Text
                          style={[
                            TYPOGRAPHY.caption,
                            { color: active ? colors.white : colors.textSecondary, fontSize: 11 },
                          ]}
                        >
                          {tag.charAt(0).toUpperCase() + tag.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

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
  mealsBox: {
    marginBottom: SPACING.md,
  },
  mealRow: {
    paddingTop: 6,
    marginTop: 6,
    borderTopWidth: 1,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    borderRadius: RADII.chip,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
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
