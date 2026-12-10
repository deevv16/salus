// components/QuoteLoadingScreen.js
// Unified cold-start loading screen: "Salus" centered at 30% height, welcome quote at 55% height.
// Staggered native-driver animation (~2.1-2.4s), holds if startup work is still finishing,
// supports reduce-motion (~1.5s, no movement), tap-to-skip, and single-phrase TalkBack.

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  Easing,
  Pressable,
  AccessibilityInfo,
  useWindowDimensions,
  useColorScheme,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useThemeColors, LOADING_BG } from '../theme/theme';
import OutlinedText from './OutlinedText';

const NAME_STYLE = 'plain'; // 'plain' | 'outlined'

export default function QuoteLoadingScreen({ quote, isReady = true, onFinish }) {
  const colors = useThemeColors();
  const colorScheme = useColorScheme();
  const loadingBg = colorScheme === 'dark' ? LOADING_BG.dark : LOADING_BG.light;
  const { width, height } = useWindowDimensions();

  const [salusHeight, setSalusHeight] = useState(44);
  const [quoteHeight, setQuoteHeight] = useState(80);
  const [introDone, setIntroDone] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const salusOpacity = useRef(new Animated.Value(0)).current;
  const salusTranslateY = useRef(new Animated.Value(8)).current;
  const quoteOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  const finishedRef = useRef(false);
  const splashHiddenRef = useRef(false);

  const finishOnce = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish?.();
  };

  const handleFirstFrame = () => {
    if (!splashHiddenRef.current) {
      splashHiddenRef.current = true;
      SplashScreen.hideAsync().catch(() => {});
    }
  };

  // Phase 1: staggered entrance + ~700ms hold
  useEffect(() => {
    let cancelled = false;
    let introAnim = null;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (cancelled) return;
        setReduceMotion(reduced);

        if (reduced) {
          salusTranslateY.setValue(0);
          introAnim = Animated.sequence([
            Animated.parallel([
              Animated.timing(salusOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
              Animated.timing(quoteOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
            ]),
            Animated.delay(1100),
          ]);
        } else {
          introAnim = Animated.sequence([
            Animated.parallel([
              Animated.timing(salusOpacity, {
                toValue: 1,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
              Animated.timing(salusTranslateY, {
                toValue: 0,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
              Animated.sequence([
                Animated.delay(400),
                Animated.timing(quoteOpacity, {
                  toValue: 1,
                  duration: 500,
                  easing: Easing.out(Easing.cubic),
                  useNativeDriver: true,
                }),
              ]),
            ]),
            Animated.delay(700),
          ]);
        }

        introAnim.start(({ finished }) => {
          if (finished && !cancelled) {
            setIntroDone(true);
          }
        });
      })
      .catch(() => {
        if (!cancelled) {
          salusOpacity.setValue(1);
          salusTranslateY.setValue(0);
          quoteOpacity.setValue(1);
          setIntroDone(true);
        }
      });

    return () => {
      cancelled = true;
      if (introAnim) introAnim.stop();
    };
  }, [salusOpacity, salusTranslateY, quoteOpacity]);

  // Phase 2: fade out once BOTH the intro hold AND startup work (isReady) have completed
  useEffect(() => {
    if (!introDone || !isReady) return;
    let cancelled = false;

    const fadeOutDuration = reduceMotion ? 200 : 500;
    const outAnim = Animated.timing(screenOpacity, {
      toValue: 0,
      duration: fadeOutDuration,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });

    outAnim.start(({ finished }) => {
      if (finished && !cancelled) {
        finishOnce();
      }
    });

    return () => {
      cancelled = true;
      outAnim.stop();
    };
  }, [introDone, isReady, reduceMotion, screenOpacity]);

  const salusTop = Math.max(24, height * 0.3 - salusHeight / 2);
  const quoteTop = Math.max(salusTop + salusHeight + 20, height * 0.55 - quoteHeight / 2);
  const isLongQuote = Boolean(quote?.text && quote.text.length > 130);

  const spokenPhrase = quote
    ? `Salus. ${quote.text}. ${quote.author}.`
    : 'Salus.';

  return (
    <Pressable
      onPress={finishOnce}
      onLayout={handleFirstFrame}
      style={[styles.screen, { backgroundColor: loadingBg }]}
      accessible
      accessibilityRole="button"
      accessibilityLabel={spokenPhrase}
    >
      <StatusBar style="auto" translucent backgroundColor="transparent" />
      <Animated.View style={[styles.fill, { opacity: screenOpacity }]}>
        <Animated.View
          onLayout={(e) => setSalusHeight(e.nativeEvent.layout.height)}
          style={[
            styles.salusWrap,
            {
              top: salusTop,
              opacity: salusOpacity,
              transform: [{ translateY: salusTranslateY }],
            },
          ]}
        >
          {NAME_STYLE === 'outlined' ? (
            <OutlinedText
              text="Salus"
              fontSize={36}
              strokeWidth={2}
              fillColor="#FFFFFF"
              strokeColor="#000000"
              style={styles.brand}
            />
          ) : (
            <Text style={[styles.brand, styles.plainBrand]}>Salus</Text>
          )}
        </Animated.View>

        {quote ? (
          <Animated.View
            onLayout={(e) => setQuoteHeight(e.nativeEvent.layout.height)}
            style={[
              styles.quoteWrap,
              {
                top: quoteTop,
                width: width * 0.8,
                opacity: quoteOpacity,
              },
            ]}
          >
            <Text
              style={[
                styles.quoteText,
                {
                  color: colors.textPrimary,
                  fontSize: isLongQuote ? 18 : 21,
                  lineHeight: isLongQuote ? 26 : 29,
                },
              ]}
            >
              “{quote.text}”
            </Text>
            <Text style={[styles.authorText, { color: colors.textSecondary }]}>
              — {quote.author}
            </Text>
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  fill: {
    flex: 1,
    alignItems: 'center',
  },
  salusWrap: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
  },
  brand: {
    fontFamily: 'Inter_700Bold',
    fontSize: 36,
    letterSpacing: 1.4,
  },
  plainBrand: {
    color: '#111111',
  },
  quoteWrap: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: 420,
    alignItems: 'center',
  },
  quoteText: {
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 14,
  },
  authorText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
