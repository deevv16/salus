// App.js
// Main entry point for Salus: loads Inter fonts, initializes expo-sqlite,
// evaluates achievements idempotently on every open/save/goal tap, shows quiet toast,
// and wires Domi, Progress, Goal, You, CharacterBuilder, and LogTodayScreen.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  AccessibilityInfo,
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
import QuoteSplashOverlay from './components/QuoteSplashOverlay';
import AchievementToast from './components/AchievementToast';
import StartupErrorBoundary, { StartupErrorScreen } from './components/StartupErrorBoundary';
import { verifyStartupData } from './utils/dataCheck';

import messagesData from './data/messages.json';
import achievementsCatalog from './data/achievements.json';
import { evaluate } from './engine/evaluator';
import { computeAppearanceTags, NEUTRAL_TAGS } from './engine/appearance';
import { evaluateAchievements } from './engine/achievements';
import { pickQuote } from './engine/quotesEngine';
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
  const [isEditingLog, setIsEditingLog] = useState(false);
  const [isBuildingCharacter, setIsBuildingCharacter] = useState(false);
  const [welcomeQuote, setWelcomeQuote] = useState(() => pickQuote('welcome'));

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

  if (!fontsLoaded || !storageChecked) {
    const splashQuote = pickQuote('welcome');
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#F7F9F7',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 32,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: '700', color: '#2E7D4B', marginBottom: 12 }}>
          Salus
        </Text>
        {splashQuote ? (
          <Text style={{ fontSize: 15, color: '#4F5E54', textAlign: 'center', lineHeight: 22 }}>
            “{splashQuote.text}” — {splashQuote.author}
          </Text>
        ) : null}
      </View>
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

  const openCharacterBuilder = async () => {
    setIsBuildingCharacter(true);
    if (unlockedItemIds.length > 0) {
      const nextSeen = await markUnlocksSeen(unlockedItemIds);
      setSeenUnlocks(nextSeen);
    }
  };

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

  const handleConfirmParsedEntry = async (parsed) => {
    const existing = allLogs[selectedDate] || {};
    const merged = {
      ...existing,
      sleepHours: parsed.sleepHours ?? existing.sleepHours ?? 7,
      waterGlasses: parsed.waterGlasses ?? existing.waterGlasses ?? 6,
      meals: { ...(existing.meals || {}), ...(parsed.meals || {}) },
      activityLevel: parsed.activityLevel ?? existing.activityLevel ?? 'none',
      activityMinutes: parsed.activityMinutes ?? existing.activityMinutes ?? 0,
      strengthTraining: parsed.strengthTraining || existing.strengthTraining || false,
      steps: parsed.steps ?? existing.steps ?? null,
      mood: parsed.mood ?? existing.mood ?? 'okay',
      standardDrinks: parsed.standardDrinks ?? existing.standardDrinks ?? 0,
      cigarettes: parsed.cigarettes ?? existing.cigarettes ?? 0,
    };

    await saveDailyEntry(selectedDate, merged);
    await refreshFromSqlite(profile, true, true);

    let reactAnim = 'eat';
    if (parsed.activityLevel && parsed.activityLevel !== 'none') reactAnim = 'workout';
    else if (parsed.sleepHours !== null && parsed.sleepHours !== undefined) reactAnim = 'sleep';
    else if (parsed.waterGlasses) reactAnim = 'drink';

    setActiveAnimation(reactAnim);
    setTimeout(() => setActiveAnimation('idle'), 2600);
  };

  const handleDebugOverride = (variantKey) => {
    const preset = APPEARANCE_DEBUG_PRESETS[variantKey];
    if (preset) setAppearance(preset);
  };

  const renderTab = () => {
    if (activeTab === 'progress') {
      return (
        <ProgressScreen
          profile={profile}
          allLogs={allLogs}
          onDraftSaved={() => refreshFromSqlite(profile, false, false)}
        />
      );
    }
    if (activeTab === 'goal') {
      return (
        <GoalScreen
          profile={profile}
          characterState={evalResult.characterState}
          recentEntries={recentEntries}
          schedule={schedule}
          drafts={drafts}
          goals={goals}
          goalLogs={goalLogs}
          onGoalsChanged={async () => {
            await recordAppEvent('goal_started');
            await refreshFromSqlite(profile, false, true);
          }}
        />
      );
    }
    if (activeTab === 'you') {
      return (
        <YouScreen
          profile={profile}
          appearance={appearance}
          characterState={evalResult.characterState}
          allLogs={allLogs}
          goalLogs={goalLogs}
          earnedMap={earnedMap}
          schedule={schedule}
          onOpenCharacterBuilder={openCharacterBuilder}
          onOpenedSources={async () => {
            await recordAppEvent('opened_sources');
            await refreshFromSqlite(profile, false, true);
          }}
          onProfileUpdated={(updated) => {
            setProfile(updated);
            refreshFromSqlite(updated, false, false);
          }}
          onEntriesChanged={() => refreshFromSqlite(profile, true, true)}
          onAllDataDeleted={() => {
            setProfile(null);
            setAllLogs({});
            setGoals([]);
            setGoalLogs([]);
            setDrafts([]);
            setEarnedMap({});
            setAppearance(NEUTRAL_TAGS);
            setHeroLine(pickRandomGreeting());
            setActiveTab('domi');
          }}
        />
      );
    }

    return (
      <DomiScreen
        profile={profile}
        allLogs={allLogs}
        goalLogs={goalLogs}
        earnedMap={earnedMap}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        appearance={appearance}
        characterState={evalResult.characterState}
        activeAnimation={activeAnimation}
        heroLine={heroLine}
        oneTip={evalResult.oneTip}
        safetyNotes={evalResult.safetyNotes}
        onConfirmParsedEntry={handleConfirmParsedEntry}
        onOpenFullEditor={() => setIsEditingLog(true)}
        onOpenCharacterBuilder={openCharacterBuilder}
        onChangeDebugAppearance={setAppearance}
        onDebugOverride={handleDebugOverride}
      />
    );
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeOpacity }]}>
      <StatusBar style={statusBarStyle} />
      <View style={styles.content}>{renderTab()}</View>
      <PixelTabBar activeTab={activeTab} onSelectTab={setActiveTab} />
      <AchievementToast achievement={toastAch} onDismiss={() => setToastAch(null)} />
      {welcomeQuote ? (
        <QuoteSplashOverlay
          quote={welcomeQuote}
          onDismiss={() => setWelcomeQuote(null)}
        />
      ) : null}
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
  content: { flex: 1 },
});
