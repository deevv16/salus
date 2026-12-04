// theme/typography.js
// Single source of truth for all text styles in the app.
// Uses San Francisco (system font) on iOS and Inter on Android.

import { Platform } from 'react-native';

const FONT_FAMILY = Platform.select({
  ios: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  default: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
});

export const TYPOGRAPHY = {
  largeTitle: {
    fontFamily: FONT_FAMILY.bold,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: -0.4,
  },
  title: {
    fontFamily: FONT_FAMILY.bold,
    fontWeight: Platform.OS === 'ios' ? '700' : undefined,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  headline: {
    fontFamily: FONT_FAMILY.semibold,
    fontWeight: Platform.OS === 'ios' ? '600' : undefined,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: FONT_FAMILY.regular,
    fontWeight: Platform.OS === 'ios' ? '400' : undefined,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.1,
  },
  callout: {
    fontFamily: FONT_FAMILY.medium,
    fontWeight: Platform.OS === 'ios' ? '500' : undefined,
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: -0.1,
  },
  subhead: {
    fontFamily: FONT_FAMILY.regular,
    fontWeight: Platform.OS === 'ios' ? '400' : undefined,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
  },
  footnote: {
    fontFamily: FONT_FAMILY.regular,
    fontWeight: Platform.OS === 'ios' ? '400' : undefined,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: FONT_FAMILY.medium,
    fontWeight: Platform.OS === 'ios' ? '500' : undefined,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
};
