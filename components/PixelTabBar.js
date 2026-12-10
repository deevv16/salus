// components/PixelTabBar.js
// Fixed-height 4-tab bottom bar: Domi, Progress, Goal, You.
// Selected state changes only color, an absolute-positioned pill, and a 1.0->1.08 native scale.

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  AccessibilityInfo,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, TYPOGRAPHY } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const TABS = [
  { key: 'domi', label: 'Domi', icon: 'home-outline', activeIcon: 'home' },
  { key: 'progress', label: 'Progress', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'goal', label: 'Goal', icon: 'flag-outline', activeIcon: 'flag' },
  { key: 'you', label: 'You', icon: 'person-circle-outline', activeIcon: 'person-circle' },
];

const TabItem = React.memo(function TabItem({ tab, isActive, colors, onPress }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        reduceMotionRef.current = Boolean(reduced);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isActive && !reduceMotionRef.current) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.08,
          duration: 75,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1.0,
          duration: 75,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [isActive, scaleAnim]);

  const tint = isActive ? colors.primary : colors.textTertiary;

  return (
    <TouchableOpacity
      style={styles.tab}
      onPress={() => {
        try {
          triggerLightHaptic();
        } catch {
          // Ignore haptic failures silently
        }
        onPress(tab.key);
      }}
      activeOpacity={0.75}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={tab.label}
    >
      <View style={styles.iconBox}>
        {isActive ? (
          <View style={[styles.activePill, { backgroundColor: colors.surfaceTint }]} />
        ) : null}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons
            name={isActive ? tab.activeIcon : tab.icon}
            size={22}
            color={tint}
          />
        </Animated.View>
      </View>
      <Text style={[TYPOGRAPHY.caption, styles.label, { color: tint }]} numberOfLines={1}>
        {tab.label}
      </Text>
    </TouchableOpacity>
  );
});

export default React.memo(function PixelTabBar({ activeTab, onSelectTab }) {
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.surface, borderTopColor: colors.divider },
      ]}
    >
      {TABS.map((tab) => (
        <TabItem
          key={tab.key}
          tab={tab}
          isActive={activeTab === tab.key}
          colors={colors}
          onPress={onSelectTab}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    height: 68,
    paddingBottom: 12,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    width: 44,
    height: 28,
    borderRadius: 14,
  },
  label: {
    lineHeight: 16,
    marginTop: 2,
    textAlign: 'center',
  },
});
