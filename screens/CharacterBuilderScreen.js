// screens/CharacterBuilderScreen.js
// "Create your own" character builder + first-launch archetype picker.
// Choose one of 8 original archetypes or blank, customize all layers,
// preview live & animated, and save to SQLite (no photo uploads).

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import Button from '../components/Button';
import PixelCharacter from '../components/PixelCharacter';
import CharacterCustomizer from '../components/CharacterCustomizer';
import archetypesData from '../characters/archetypes.json';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const BLANK_CUSTOMIZATION = {
  hairStyle: 'short',
  hairColor: 'charcoal',
  skinTone: 'warm',
  outfit: 'tee',
  accessory: 'none',
  palette: 'calm_green',
};

export default function CharacterBuilderScreen({
  initialCustomization,
  unlockedIds = [],
  seenIds = [],
  isFirstLaunch = false,
  onSave,
  onCancel,
}) {
  const colors = useThemeColors();
  const [selectedArchetype, setSelectedArchetype] = useState(null);
  const [customization, setCustomization] = useState(
    initialCustomization || BLANK_CUSTOMIZATION
  );

  const handleSelectArchetype = (arch) => {
    triggerLightHaptic();
    if (!arch) {
      setSelectedArchetype(null);
      setCustomization(BLANK_CUSTOMIZATION);
      return;
    }
    setSelectedArchetype(arch);
    setCustomization({
      hairStyle: arch.layers.hairFront,
      hairColor: arch.layers.hairColor,
      skinTone: arch.layers.skinTone,
      outfit: arch.layers.outfit,
      accessory: arch.layers.accessory,
      palette: arch.palette,
    });
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}
    >
      {!isFirstLaunch && onCancel ? (
        <TouchableOpacity onPress={onCancel} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.primary} />
          <Text style={[TYPOGRAPHY.callout, { color: colors.primary, marginLeft: 2 }]}>
            Back
          </Text>
        </TouchableOpacity>
      ) : null}

      <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary, marginBottom: 4 }]}>
        {isFirstLaunch ? 'Choose your character' : 'Create your own'}
      </Text>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
        Pick a starting archetype or customize every detail. You can change this anytime.
      </Text>

      {/* Live large animated preview */}
      <Card tinted style={styles.previewCard}>
        <PixelCharacter
          customization={customization}
          animation="greeting"
          pixelSize={4.2}
        />
        {selectedArchetype ? (
          <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginTop: SPACING.sm, textAlign: 'center' }]}>
            {selectedArchetype.name}: {selectedArchetype.personality}
          </Text>
        ) : null}
      </Card>

      {/* 8 Archetypes + Blank */}
      <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
        Starting archetypes
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.archRow}
      >
        <TouchableOpacity
          style={[
            styles.archChip,
            {
              backgroundColor: !selectedArchetype ? colors.primary : colors.surface,
              borderColor: !selectedArchetype ? colors.primary : colors.border,
            },
          ]}
          onPress={() => handleSelectArchetype(null)}
        >
          <Text
            style={[
              TYPOGRAPHY.footnote,
              { color: !selectedArchetype ? colors.white : colors.textPrimary, fontWeight: '600' },
            ]}
          >
            Blank / Custom
          </Text>
        </TouchableOpacity>

        {archetypesData.map((arch) => {
          const active = selectedArchetype?.id === arch.id;
          return (
            <TouchableOpacity
              key={arch.id}
              style={[
                styles.archChip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
              onPress={() => handleSelectArchetype(arch)}
            >
              <Text
                style={[
                  TYPOGRAPHY.footnote,
                  { color: active ? colors.white : colors.textPrimary, fontWeight: '600' },
                ]}
              >
                {arch.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Layer customization */}
      <Card style={styles.customCard}>
        <CharacterCustomizer
          customization={customization}
          unlockedIds={unlockedIds}
          seenIds={seenIds}
          onChange={(next) => {
            setSelectedArchetype(null);
            setCustomization(next);
          }}
        />
        <View style={{ marginTop: SPACING.md }}>
          <Button
            title={isFirstLaunch ? 'Start with this character' : 'Save Character'}
            onPress={() => onSave(customization)}
          />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 52,
    paddingBottom: SPACING.xxl,
  },
  backBtn: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  previewCard: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  archRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  archChip: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customCard: {
    marginBottom: SPACING.lg,
  },
});
