// utils/haptics.js
// Safe light haptic feedback helper (no-ops gracefully on unsupported devices).

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export async function triggerLightHaptic() {
  if (Platform.OS === 'web') return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (e) {
    // Ignore on devices without haptic hardware
  }
}
