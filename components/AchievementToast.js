// components/AchievementToast.js
// Quiet in-app toast when an achievement is earned. No red, no sound, no timers.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, CARD_SHADOW } from '../theme/theme';

export default function AchievementToast({ achievement, onDismiss }) {
  const colors = useThemeColors();
  if (!achievement) return null;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onDismiss}
      style={[
        styles.toast,
        {
          backgroundColor: colors.surface,
          borderColor: colors.primarySoft,
          ...CARD_SHADOW,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceTint }]}>
        <Ionicons name={achievement.icon || 'sparkles-outline'} size={20} color={colors.primary} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>Moment unlocked</Text>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>
          {achievement.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: 52,
    left: SPACING.screenPadding,
    right: SPACING.screenPadding,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RADII.card,
    padding: SPACING.md,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  textWrap: {
    flex: 1,
  },
});
