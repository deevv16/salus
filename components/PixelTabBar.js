// components/PixelTabBar.js
// 4-tab bottom bar: Domi, Progress, Goal, You using Ionicons and Inter/SF typography.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const TABS = [
  { key: 'domi', label: 'Domi', icon: 'home-outline', activeIcon: 'home' },
  { key: 'progress', label: 'Progress', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'goal', label: 'Goal', icon: 'flag-outline', activeIcon: 'flag' },
  { key: 'you', label: 'You', icon: 'person-circle-outline', activeIcon: 'person-circle' },
];

export default function PixelTabBar({ activeTab, onSelectTab }) {
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.surface, borderTopColor: colors.divider },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        const tint = isActive ? colors.primary : colors.textTertiary;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => {
              triggerLightHaptic();
              onSelectTab(tab.key);
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isActive ? tab.activeIcon : tab.icon}
              size={22}
              color={tint}
            />
            <Text style={[TYPOGRAPHY.caption, { color: tint, marginTop: 3 }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  tab: {
    flex: 1,
    minHeight: MIN_TAP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
