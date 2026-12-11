// App.js
// Main entry point for Salus: loads Inter fonts, initializes expo-sqlite,
// evaluates achievements idempotently on every open/save/goal tap, shows quiet toast,
// and wires Domi, Progress, Goal, You, CharacterBuilder, and LogTodayScreen.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Animated,
  AccessibilityInfo,
  InteractionManager,
  useColorScheme,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';

import OnboardingScreen from './screens/OnboardingScreen';
import CharacterBuilderScreen from './screens/CharacterBuilderScreen';
import DomiScreen from './screens/DomiScreen';
import ProgressScreen from './screens/ProgressScreen';
import GoalScreen from './screens/GoalScreen';
import YouScreen from './screens/YouScreen';
import LogTodayScreen from './screens/LogTodayScreen';
import PixelTabBar from './components/PixelTabBar';
import TabTransition from './components/TabTransition';
import QuoteLoadingScreen from './components/QuoteLoadingScreen';
import AchievementToast from './components/AchievementToast';
import StartupErrorBoundary, { StartupErrorScreen } from './components/StartupErrorBoundary';
import { verifyStartupData } from './utils/dataCheck';
import { LOADING_BG } from './theme/theme';

import messagesData from './data/messages.json';
import quotesData from './data/quotes.json';
import achievementsCatalog from './data/achievements.json';
import { evaluate } from './engine/evaluator';
import { computeAppearanceTags, NEUTRAL_TAGS } from './engine/appearance';
import { evaluateAchievements } from './engine/achievements';
import { pickWelcomeQuote } from './engine/quotesEngine';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getTodayDateKey,
  loadProfile,
  updateProfile,
  loadAllEntries,
  getRecentEntries,
  saveDailyEntry,
  loadSchedule,
  loadGoalDrafts,
  loadGoals,
  loadGoalLogs,
  loadEarnedAchievements,
  saveEarnedAchievements,
  recordAppEvent,
  loadAppEvents,
  loadSeenUnlocks,
  markUnlocksSeen,
} from './storage/sqliteDb';
import { APPEARANCE_DEBUG_PRESETS } from './characters/characterState';

function pickRandomGreeting() {
  const list = messagesData.greetings || ['Nice to meet you again.'];
  return list[Math.floor(Math.random() * list.length)];
}

function MainApp() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [startupError, setStartupError] = useState(null);
  const [profile, setProfile] = useState(null);
  const [storageChecked, setStorageChecked] = useState(false);
  const [activeTab, setActiveTab] = useState('domi');
  const [visitedTabs, setVisitedTabs] = useState({ domi: true });
  const [isEditingLog, setIsEditingLog] = useState(false);
  const [isBuildingCharacter, setIsBuildingCharacter] = useState(false);
  const [showQuoteLoading, setShowQuoteLoading] = useState(true);
  const [welcomeQuote, setWelcomeQuote] = useState(() => pickWelcomeQuote());

  const [selectedDate, setSelectedDate] = useState(getTodayDateKey());
  const [allLogs, setAllLogs] = useState({});
  const [recentEntries, setRecentEntries] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [goals, setGoals] = useState([]);
  const [goalLogs, setGoalLogs] = useState([]);
  const [earnedMap, setEarnedMap] = useState({});
  const [seenUnlocks, setSeenUnlocks] = useState([]);
  const [toastAch, setToastAch] = useState(null);

  const [evalResult, setEvalResult] = useState(() =>
    evaluate({}, [], getTodayDateKey())
  );
  const [appearance, setAppearance] = useState(NEUTRAL_TAGS);
  const [heroLine, setHeroLine] = useState(() => pickRandomGreeting());
  const [activeAnimation, setActiveAnimation] = useState('greeting');

  const fadeOpacity = useRef(new Animated.Value(0)).current;
  const dirtyRef = useRef(false);
  const tabPressStartRef = useRef(null);

  const refreshFromSqlite = useCallback(async (userProfile, useInsightAsHero = false, triggerCelebrate = true) => {
    const [all, recent28, sched, draftRows, goalRows, goalLogRows, earned, events, seen] =
      await Promise.all([
        loadAllEntries(),
        getRecentEntries(28),
        loadSchedule(),
        loadGoalDrafts(),
        loadGoals(),
        loadGoalLogs(),
        loadEarnedAchievements(),
        loadAppEvents(),
        loadSeenUnlocks(),
      ]);

    setAllLogs(all);
    setRecentEntries(recent28.slice(0, 7));
    setSchedule(sched);
    setDrafts(draftRows);
    setGoals(goalRows);
    setGoalLogs(goalLogRows);
    setSeenUnlocks(seen);

    // Evaluate achievements idempotently
    const achCheck = evaluateAchievements(
      userProfile || {},
      all,
      goalLogRows,
      events,
      earned,
      goalRows
    );
    let finalEarned = earned;
    if (achCheck.newlyEarnedIds.length > 0) {
      await saveEarnedAchievements(achCheck.newlyEarnedIds);
      finalEarned = await loadEarnedAchievements();
      if (triggerCelebrate) {
        setToastAch(achCheck.newlyEarnedCatalog[0]);
        setActiveAnimation('celebrate');
        setHeroLine(messagesData.achievementToasts?.[0]?.text || 'A quiet milestone unlocked.');
        setTimeout(() => setToastAch(null), 4000);
        setTimeout(() => setActiveAnimation('idle'), 2600);
      }
    }
    setEarnedMap(finalEarned);

    const result = evaluate(userProfile || {}, recent28.slice(0, 7), getTodayDateKey());
    setEvalResult(result);

    setAppearance((prev) =>
      computeAppearanceTags(result.characterState, recent28, userProfile || {}, prev)
    );

    if (useInsightAsHero && achCheck.newlyEarnedIds.length === 0) {
      setHeroLine(result.insightLine);
    }
  }, []);

  const handleSelectTab = useCallback((nextTab) => {
    if (__DEV__) {
      tabPressStartRef.current = {
        from: activeTab,
        to: nextTab,
        t0: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      };
    }
    setActiveTab(nextTab);
    setVisitedTabs((prev) => (prev[nextTab] ? prev : { ...prev, [nextTab]: true }));
    if (dirtyRef.current && profile) {
      InteractionManager.runAfterInteractions(() => {
        if (dirtyRef.current && profile) {
          dirtyRef.current = false;
          refreshFromSqlite(profile, false, true);
        }
      });
    }
  }, [activeTab, profile, refreshFromSqlite]);

  const handleTabFirstFrame = useCallback(() => {
    if (__DEV__ && tabPressStartRef.current) {
      const { from, to, t0 } = tabPressStartRef.current;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      console.log(`[TabTiming] ${from} -> ${to}: ${(now - t0).toFixed(1)} ms`);
      tabPressStartRef.current = null;
    }
  }, []);

  const handleOpenFullEditor = useCallback(() => setIsEditingLog(true), []);
  const handleDraftSaved = useCallback(() => {
    dirtyRef.current = true;
    if (profile) refreshFromSqlite(profile, false, false);
  }, [profile, refreshFromSqlite]);

  const handleGoalsChanged = useCallback(async () => {
    dirtyRef.current = true;
    await recordAppEvent('goal_started');
    if (profile) await refreshFromSqlite(profile, false, true);
  }, [profile, refreshFromSqlite]);

  const handleOpenedSources = useCallback(async () => {
    await recordAppEvent('opened_sources');
    if (profile) await refreshFromSqlite(profile, false, true);
  }, [profile, refreshFromSqlite]);

  const handleProfileUpdated = useCallback((updated) => {
    setProfile(updated);
    refreshFromSqlite(updated, false, false);
  }, [refreshFromSqlite]);

  const handleEntriesChanged = useCallback(() => {
    dirtyRef.current = true;
    if (profile) refreshFromSqlite(profile, true, true);
  }, [profile, refreshFromSqlite]);

  const handleAllDataDeleted = useCallback(() => {
    setProfile(null);
    setAllLogs({});
    setGoals([]);
    setGoalLogs([]);
    setDrafts([]);
    setEarnedMap({});
    setAppearance(NEUTRAL_TAGS);
    setHeroLine(pickRandomGreeting());
    setActiveTab('domi');
    setVisitedTabs({ domi: true });
  }, []);

  const handleDebugOverride = useCallback((variantKey) => {
    const preset = APPEARANCE_DEBUG_PRESETS[variantKey];
    if (preset) setAppearance(preset);
  }, []);

  const handleOpenCharacterBuilder = useCallback(async () => {
    setIsBuildingCharacter(true);
    const unlockedIds = achievementsCatalog
      .filter((a) => Boolean(earnedMap[a.id]))
      .flatMap((a) => a.unlocks || []);
    if (unlockedIds.length > 0) {
      const nextSeen = await markUnlocksSeen(unlockedIds);
      setSeenUnlocks(nextSeen);
    }
  }, [earnedMap]);

  const handleConfirmParsedEntry = useCallback(async (parsed) => {
    const existing = allLogs[selectedDate] || {};
    const mergedFoodGroups = Array.from(
      new Set([...(existing.foodGroupsCovered || []), ...(parsed.foodGroupsCovered || [])])
    );
    const merged = {
      ...existing,
      sleepHours: parsed.sleepHours ?? existing.sleepHours ?? 7,
      waterGlasses: parsed.waterGlasses ?? existing.waterGlasses ?? 6,
      meals: { ...(existing.meals || {}), ...(parsed.meals || {}) },
      mealDetails: { ...(existing.mealDetails || {}), ...(parsed.mealDetails || {}) },
      foodGroupsCovered: mergedFoodGroups,
      activityLevel: parsed.activityLevel ?? existing.activityLevel ?? 'none',
      activityMinutes: parsed.activityMinutes ?? existing.activityMinutes ?? 0,
      strengthTraining: parsed.strengthTraining || existing.strengthTraining || false,
      steps: parsed.steps ?? existing.steps ?? null,
      mood: parsed.mood ?? existing.mood ?? 'okay',
      standardDrinks: parsed.standardDrinks ?? existing.standardDrinks ?? 0,
      cigarettes: parsed.cigarettes ?? existing.cigarettes ?? 0,
    };

    dirtyRef.current = true;
    await saveDailyEntry(selectedDate, merged);
    await refreshFromSqlite(profile, true, true);

    let reactAnim = 'eat';
    if (parsed.activityLevel && parsed.activityLevel !== 'none') reactAnim = 'workout';
    else if (parsed.sleepHours !== null && parsed.sleepHours !== undefined) reactAnim = 'sleep';
    else if (parsed.waterGlasses) reactAnim = 'drink';

    setActiveAnimation(reactAnim);
    setTimeout(() => setActiveAnimation('idle'), 2600);
  }, [allLogs, selectedDate, profile, refreshFromSqlite]);

  const stableCharacterState = useMemo(() => evalResult.characterState, [evalResult]);
  const stableOneTip = useMemo(() => evalResult.oneTip, [evalResult]);
  const stableSafetyNotes = useMemo(() => evalResult.safetyNotes, [evalResult]);

  useEffect(() => {
    async function init() {
      try {
        await SplashScreen.preventAutoHideAsync().catch(() => {});
        try {
          verifyStartupData();
        } catch (dataErr) {
          setStartupError(dataErr instanceof Error ? dataErr : new Error(String(dataErr)));
          return;
        }

        try {
          const prevQuoteId = await AsyncStorage.getItem('last_welcome_quote_id');
          const nextQuote = pickWelcomeQuote(quotesData?.quotes, prevQuoteId);
          setWelcomeQuote(nextQuote);
          if (nextQuote?.id) {
            await AsyncStorage.setItem('last_welcome_quote_id', nextQuote.id);
          }
        } catch {
          // Non-fatal: keep initial welcome quote
        }

        let savedProfile = null;
        try {
          savedProfile = await loadProfile();
        } catch (dbErr) {
          setStartupError(new Error(`Database failed: ${dbErr?.message || String(dbErr)}`));
          return;
        }

        setProfile(savedProfile);
        if (savedProfile) {
          try {
            await recordAppEvent('onboarding_done');
            await refreshFromSqlite(savedProfile, false, false);
            setTimeout(() => setActiveAnimation('idle'), 2200);
          } catch (dbErr) {
            setStartupError(new Error(`Database failed: ${dbErr?.message || String(dbErr)}`));
          }
        }
      } finally {
        setStorageChecked(true);
      }
    }
    init();
  }, [refreshFromSqlite]);

  useEffect(() => {
    if ((fontsLoaded || fontError) && (storageChecked || startupError)) {
      SplashScreen.hideAsync().catch(() => {});
      AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
        if (reduced) {
          fadeOpacity.setValue(1);
        } else {
          Animated.timing(fadeOpacity, {
            toValue: 1,
            duration: 220,
            useNativeDriver: true,
          }).start();
        }
      });
    }
  }, [fontsLoaded, fontError, storageChecked, startupError, fadeOpacity]);

  if (fontError) {
    return <StartupErrorScreen error={new Error(`Fonts failed: ${fontError?.message || String(fontError)}`)} />;
  }

  if (startupError) {
    return <StartupErrorScreen error={startupError} />;
  }

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colorScheme === 'dark' ? LOADING_BG.dark : LOADING_BG.light,
        }}
      />
    );
  }

  if (showQuoteLoading) {
    return (
      <QuoteLoadingScreen
        quote={welcomeQuote}
        isReady={fontsLoaded && storageChecked}
        onFinish={() => setShowQuoteLoading(false)}
      />
    );
  }

  if (!storageChecked) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colorScheme === 'dark' ? LOADING_BG.dark : LOADING_BG.light,
        }}
      />
    );
  }

  const statusBarStyle = colorScheme === 'dark' ? 'light' : 'dark';

  const unlockedItemIds = achievementsCatalog
    .filter((a) => Boolean(earnedMap[a.id]))
    .flatMap((a) => a.unlocks || []);

  if (!profile) {
    return (
      <Animated.View style={[styles.container, { opacity: fadeOpacity }]}>
        <StatusBar style={statusBarStyle} />
        <OnboardingScreen
          onComplete={async (savedProfile) => {
            await recordAppEvent('onboarding_done');
            setProfile(savedProfile);
            await refreshFromSqlite(savedProfile, false, true);
          }}
        />
      </Animated.View>
    );
  }

  if (!profile.characterPicked || isBuildingCharacter) {
    return (
      <View style={styles.container}>
        <StatusBar style={statusBarStyle} />
        <CharacterBuilderScreen
          initialCustomization={profile.customization}
          unlockedIds={unlockedItemIds}
          seenIds={seenUnlocks}
          isFirstLaunch={!profile.characterPicked}
          onSave={async (customization) => {
            await recordAppEvent('character_saved');
            const updated = await updateProfile({
              customization,
              characterPicked: true,
            });
            setProfile(updated);
            setIsBuildingCharacter(false);
            await refreshFromSqlite(updated, false, true);
          }}
          onCancel={() => setIsBuildingCharacter(false)}
        />
      </View>
    );
  }

  if (isEditingLog) {
    return (
      <View style={styles.container}>
        <StatusBar style={statusBarStyle} />
        <LogTodayScreen
          profile={profile}
          onSaved={async (actionAnim = 'idle') => {
            setIsEditingLog(false);
            await refreshFromSqlite(profile, true, true);
            setActiveTab('domi');
            if (actionAnim && actionAnim !== 'idle') {
              setActiveAnimation(actionAnim);
              setTimeout(() => setActiveAnimation('idle'), 2600);
            }
          }}
          onCancel={() => setIsEditingLog(false)}
        />
      </View>
    );
  }

  const renderTabSlot = (key, node) => {
    if (!visitedTabs[key]) return null;
    const isActive = activeTab === key;
    return (
      <View
        key={key}
        pointerEvents={isActive ? 'auto' : 'none'}
        style={[
          StyleSheet.absoluteFill,
          !isActive && styles.inactiveTab,
        ]}
      >
        <TabTransition active={isActive} onFirstFrame={isActive ? handleTabFirstFrame : undefined}>
          {node}
        </TabTransition>
      </View>
    );
  };

  const renderTabs = () => (
    <>
      {renderTabSlot(
        'domi',
        <DomiScreen
          profile={profile}
          allLogs={allLogs}
          goalLogs={goalLogs}
          earnedMap={earnedMap}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          appearance={appearance}
          characterState={stableCharacterState}
          activeAnimation={activeAnimation}
          heroLine={heroLine}
          oneTip={stableOneTip}
          safetyNotes={stableSafetyNotes}
          onConfirmParsedEntry={handleConfirmParsedEntry}
          onOpenFullEditor={handleOpenFullEditor}
          onOpenCharacterBuilder={handleOpenCharacterBuilder}
          onChangeDebugAppearance={setAppearance}
          onDebugOverride={handleDebugOverride}
          paused={activeTab !== 'domi'}
        />
      )}

      {renderTabSlot(
        'progress',
        <ProgressScreen
          profile={profile}
          allLogs={allLogs}
          onDraftSaved={handleDraftSaved}
        />
      )}

      {renderTabSlot(
        'goal',
        <GoalScreen
          profile={profile}
          characterState={stableCharacterState}
          recentEntries={recentEntries}
          schedule={schedule}
          drafts={drafts}
          goals={goals}
          goalLogs={goalLogs}
          onGoalsChanged={handleGoalsChanged}
        />
      )}

      {renderTabSlot(
        'you',
        <YouScreen
          profile={profile}
          appearance={appearance}
          characterState={stableCharacterState}
          allLogs={allLogs}
          goalLogs={goalLogs}
          earnedMap={earnedMap}
          schedule={schedule}
          onOpenCharacterBuilder={handleOpenCharacterBuilder}
          onOpenedSources={handleOpenedSources}
          onProfileUpdated={handleProfileUpdated}
          onEntriesChanged={handleEntriesChanged}
          onAllDataDeleted={handleAllDataDeleted}
        />
      )}
    </>
  );

  return (
    <Animated.View style={[styles.container, { opacity: fadeOpacity }]}>
      <StatusBar style={statusBarStyle} />
      <View style={styles.content}>{renderTabs()}</View>
      <PixelTabBar activeTab={activeTab} onSelectTab={handleSelectTab} />
      <AchievementToast achievement={toastAch} onDismiss={() => setToastAch(null)} />
    </Animated.View>
  );
}

export default function App() {
  return (
    <StartupErrorBoundary>
      <MainApp />
    </StartupErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, overflow: 'hidden' },
  inactiveTab: { opacity: 0, display: 'none' },
});
