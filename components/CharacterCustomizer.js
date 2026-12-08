// components/CharacterCustomizer.js
// Layer picker with soft lock hints (achievement name only) and "New" dots.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  HAIR_STYLES,
  HAIR_COLORS,
  SKIN_TONES,
  OUTFITS,
  ACCESSORIES,
  SCENES,
  EFFECTS,
  PALETTES,
  isItemUnlocked,
} from '../characters/characterCustomization';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

function CustomizerRow({ title, items, selectedId, unlockedIds, seenIds, onSelect }) {
  const colors = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600', marginBottom: 6 }]}>
        {title}
      </Text>
      <View style={styles.row}>
        {items.map((item) => {
          const unlocked = isItemUnlocked(item, unlockedIds);
          const isNew = !item.unlocked && unlocked && !seenIds.includes(item.id);
          const isSelected = selectedId === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : unlocked
                    ? colors.background
                    : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                  opacity: unlocked ? 1 : 0.6,
                },
              ]}
              disabled={!unlocked}
              onPress={() => {
                triggerLightHaptic();
                onSelect(item.id);
              }}
              activeOpacity={0.75}
            >
              {!unlocked ? (
                <Ionicons name="lock-closed-outline" size={12} color={colors.textTertiary} style={{ marginRight: 4 }} />
              ) : null}
              <Text
                style={[
                  TYPOGRAPHY.footnote,
                  {
                    color: isSelected ? colors.white : unlocked ? colors.textPrimary : colors.textTertiary,
                    fontWeight: '600',
                  },
                ]}
              >
                {unlocked ? item.label : `${item.label} (${item.unlockHint})`}
              </Text>
              {isNew ? (
                <View style={[styles.newDot, { backgroundColor: colors.primary }]} />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function CharacterCustomizer({
  customization,
  unlockedIds = [],
  seenIds = [],
  onChange,
}) {
  const updateField = (key, value) => {
    onChange({ ...customization, [key]: value });
  };

  return (
    <View>
      <CustomizerRow title="Hair Style" items={HAIR_STYLES} selectedId={customization.hairStyle} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('hairStyle', v)} />
      <CustomizerRow title="Hair Color" items={HAIR_COLORS} selectedId={customization.hairColor} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('hairColor', v)} />
      <CustomizerRow title="Skin Tone" items={SKIN_TONES} selectedId={customization.skinTone} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('skinTone', v)} />
      <CustomizerRow title="Outfit" items={OUTFITS} selectedId={customization.outfit} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('outfit', v)} />
      <CustomizerRow title="Accessory" items={ACCESSORIES} selectedId={customization.accessory} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('accessory', v)} />
      <CustomizerRow title="Hero Scene" items={SCENES} selectedId={customization.scene || 'scene_default'} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('scene', v)} />
      <CustomizerRow title="Idle Effect" items={EFFECTS} selectedId={customization.effect || 'effect_none'} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('effect', v)} />
      <CustomizerRow title="Palette" items={PALETTES} selectedId={customization.palette || 'calm_green'} unlockedIds={unlockedIds} seenIds={seenIds} onSelect={(v) => updateField('palette', v)} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: SPACING.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginLeft: 6,
  },
});
