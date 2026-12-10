// components/TabTransition.js
// Smooth incoming-tab transition (opacity 0->1, translateY 8->0 over 220ms ease-out).
// Uses native driver only; cancels prior animations on rapid taps; keeps children mounted.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, AccessibilityInfo, StyleSheet } from 'react-native';

export default function TabTransition({ active, onFirstFrame, children }) {
  const opacity = useRef(new Animated.Value(active ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const animRef = useRef(null);
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        reduceMotionRef.current = Boolean(reduced);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (animRef.current) {
      animRef.current.stop();
      animRef.current = null;
    }

    if (!active) {
      opacity.setValue(0);
      translateY.setValue(0);
      return undefined;
    }

    if (onFirstFrame) {
      requestAnimationFrame(() => {
        onFirstFrame();
      });
    }

    const reduced = reduceMotionRef.current;
    opacity.setValue(0);
    translateY.setValue(reduced ? 0 : 8);

    const anim = reduced
      ? Animated.timing(opacity, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        })
      : Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 180,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 180,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]);

    animRef.current = anim;
    anim.start(({ finished }) => {
      if (finished) {
        animRef.current = null;
      }
    });

    return () => {
      if (animRef.current) {
        animRef.current.stop();
        animRef.current = null;
      }
    };
  }, [active, opacity, translateY]);

  return (
    <Animated.View
      pointerEvents={active ? 'auto' : 'none'}
      importantForAccessibility={active ? 'yes' : 'no-hide-descendants'}
      accessibilityElementsHidden={!active}
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
