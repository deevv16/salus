// components/FormField.js
// Clean, modern labeled input field using TYPOGRAPHY and useThemeColors().

import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';

export default function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  helperText,
  error,
  maxLength,
}) {
  const colors = useThemeColors();

  return (
    <View style={styles.container}>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600', marginBottom: 6 }]}>
        {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          TYPOGRAPHY.body,
          {
            backgroundColor: colors.background,
            borderColor: error ? colors.error : colors.border,
            color: colors.textPrimary,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={keyboardType === 'default' ? 'words' : 'none'}
      />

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  input: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
});
