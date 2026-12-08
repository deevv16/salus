// components/SectionHeader.js
// Consistent section title with an optional info icon button (44x44 tap target).

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function SectionHeader({ title, onPressInfo, style }) {
  const colors = useThemeColors();

  return (
    <View style={[styles.row, style]}>
      <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>{title}</Text>
      {onPressInfo ? (
        <TouchableOpacity
          style={styles.infoBtn}
          onPress={() => {
            triggerLightHaptic();
            onPressInfo();
          }}
          accessibilityLabel={`More info about ${title}`}
        >
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={colors.textTertiary}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  infoBtn: {
    minWidth: MIN_TAP_SIZE,
    minHeight: MIN_TAP_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
});
