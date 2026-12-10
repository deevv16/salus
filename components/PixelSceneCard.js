// components/PixelSceneCard.js
// Domi hero card: soft gradient sky, floating pixel clouds, crisp 32x48 character
// driven by appearance tags, tap-to-react with 15+ kind lines, and temporary "Edit character" button.

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  Animated,
  AccessibilityInfo,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PixelCharacter from './PixelCharacter';
import messagesData from '../data/messages.json';
import { SCENES } from '../characters/characterCustomization';
import { useThemeColors, RADII, SPACING, CARD_SHADOW, TYPOGRAPHY } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function PixelSceneCard({
  appearance,
  characterState,
  customization,
  activeAnimation,
  characterLine,
  onEditCharacter,
  paused = false,
}) {
  const colors = useThemeColors();
  const [tapAnim, setTapAnim] = useState(null);
  const [tapLine, setTapLine] = useState(null);
  const cloudDrift = useRef(new Animated.Value(0)).current;
  const charScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (paused) return undefined;
    let loopAnim = null;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced || paused) return;
      loopAnim = Animated.loop(
        Animated.sequence([
          Animated.timing(cloudDrift, { toValue: 10, duration: 3800, useNativeDriver: true }),
          Animated.timing(cloudDrift, { toValue: 0, duration: 3800, useNativeDriver: true }),
        ])
      );
      loopAnim.start();
    });
    return () => {
      if (loopAnim) loopAnim.stop();
    };
  }, [cloudDrift, paused]);

  const handlePress = () => {
    triggerLightHaptic();
    const tapLines = messagesData.characterTapLines || [];
    if (tapLines.length > 0) {
      const picked = tapLines[Math.floor(Math.random() * tapLines.length)];
      setTapLine(picked.text);
    }
    setTapAnim('energetic');
    setTimeout(() => {
      setTapAnim(null);
      setTapLine(null);
    }, 2400);
  };

  const handlePressIn = () => {
    Animated.spring(charScale, { toValue: 0.96, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(charScale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  };

  const shownAnim = tapAnim || activeAnimation || 'idle';
  const sceneObj = SCENES.find((s) => s.id === customization?.scene);
  const skyColors =
    sceneObj?.top && sceneObj?.bottom
      ? [sceneObj.top, sceneObj.bottom]
      : [colors.skyTop, colors.skyBottom];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: RADII.card,
          ...CARD_SHADOW,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <LinearGradient colors={skyColors} style={styles.sky}>
        {onEditCharacter ? (
          <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: colors.surface }]}
            onPress={() => {
              triggerLightHaptic();
              onEditCharacter();
            }}
          >
            <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>Edit character</Text>
          </TouchableOpacity>
        ) : null}

        <Animated.View style={[styles.cloud, styles.cloudLeft, { transform: [{ translateX: cloudDrift }] }]}>
          <View style={[styles.cloudTop, { backgroundColor: colors.surface }]} />
          <View style={[styles.cloudBase, { backgroundColor: colors.surface }]} />
        </Animated.View>

        <Animated.View
          style={[
            styles.cloud,
            styles.cloudRight,
            {
              transform: [
                {
                  translateX: cloudDrift.interpolate({
                    inputRange: [0, 10],
                    outputRange: [0, -8],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={[styles.cloudTop, { backgroundColor: colors.surface }]} />
          <View style={[styles.cloudBase, { backgroundColor: colors.surface }]} />
        </Animated.View>

        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          accessibilityLabel="Tap character for a reaction"
        >
          <Animated.View style={{ transform: [{ scale: charScale }] }}>
            <PixelCharacter
              appearance={appearance}
              characterState={characterState}
              customization={customization}
              animation={shownAnim}
              pixelSize={4.2}
              paused={paused}
            />
          </Animated.View>
        </Pressable>
      </LinearGradient>

      <View style={[styles.groundTop, { backgroundColor: colors.ground }]} />
      <View style={[styles.footer, { backgroundColor: colors.surface }]}>
        <Text style={[TYPOGRAPHY.body, { color: colors.textPrimary, textAlign: 'center' }]}>
          {tapLine || characterLine || 'Here with you today.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    overflow: 'hidden',
    marginBottom: SPACING.xl,
  },
  sky: {
    height: 232,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
    position: 'relative',
  },
  editBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 5,
    borderRadius: RADII.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cloud: {
    position: 'absolute',
    alignItems: 'center',
    opacity: 0.9,
  },
  cloudLeft: { top: 26, left: 28 },
  cloudRight: { top: 44, right: 30 },
  cloudTop: { width: 24, height: 8 },
  cloudBase: { width: 44, height: 10 },
  groundTop: { height: 6 },
  footer: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
});
