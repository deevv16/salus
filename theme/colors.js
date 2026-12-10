// theme/colors.js
// Calm white-and-green color palette with light and dark variants.
// All colors in the app come from here so dark mode is ready to follow the system setting.

import { useColorScheme } from 'react-native';

export const LIGHT_COLORS = {
  background: '#F7F9F7',       // Soft off-white page background
  surface: '#FFFFFF',          // Pure white cards and sheets
  surfaceTint: '#EAF4EE',      // Soft green tint for suggestion & highlight cards
  primary: '#2E7D4B',          // Calm forest green
  primarySoft: '#DCEFE3',      // Gentle green chip / pill background
  textPrimary: '#161F19',      // High-contrast primary text
  textSecondary: '#4F5E54',    // Secondary body & label text
  textTertiary: '#5E6D63',     // Muted captions & inactive icons (WCAG AA >= 4.5:1 on white)
  divider: '#E5ECE7',          // Thin, subtle list dividers
  border: '#D6E3DA',           // Soft border for inputs & controls
  amberBg: '#FDF5E6',          // Soft amber for dipped stats & safety notes (never red)
  amberText: '#8F5B14',        // Readable warm amber text
  amberBorder: '#E8CFA0',      // Subtle amber border
  error: '#B85C5C',            // Gentle validation message color
  white: '#FFFFFF',
  skyTop: '#DFF1E5',           // Hero scene gradient top
  skyBottom: '#F2F9F4',        // Hero scene gradient bottom
  ground: '#95C6A1',           // Pixel ground strip
  shadow: '#0D2615',           // Soft shadow tint
};

export const DARK_COLORS = {
  background: '#111713',
  surface: '#1A231D',
  surfaceTint: '#1F3125',
  primary: '#5CB87B',
  primarySoft: '#243C2C',
  textPrimary: '#F0F5F1',
  textSecondary: '#B2C0B6',
  textTertiary: '#7E8D82',
  divider: '#27332B',
  border: '#2F3E34',
  amberBg: '#2F2617',
  amberText: '#F0C070',
  amberBorder: '#5B4624',
  error: '#E08282',
  white: '#FFFFFF',
  skyTop: '#1D3024',
  skyBottom: '#263B2D',
  ground: '#3E6B4B',
  shadow: '#000000',
};

// Single constant for QuoteLoadingScreen & pre-load background (light/dark match app.json splash)
export const LOADING_BG = {
  light: '#FFFFFF',
  dark: DARK_COLORS.background,
};

export function useThemeColors() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}
