// screens/YouScreen.js
// Tab 4 (You): Instagram Accounts Center feel with circular character head avatar,
// 3-stat row (Days logged, Goal steps done, Time with Salus), 2 pill buttons,
// grouped ListRows, and a hidden DEVELOPER section revealed by tapping version 7 times.

import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import PixelCharacterHead from '../components/PixelCharacterHead';
import Card from '../components/Card';
import Button from '../components/Button';
import ListRow from '../components/ListRow';
import SourcesScreen from './SourcesScreen';
import AchievementsScreen from './AchievementsScreen';
import {
  PersonalDetailsScreen,
  RoutineLifestyleScreen,
} from './YouAccountScreens';
import {
  HabitSettingsScreen,
  SafetySupportScreen,
} from './YouSafetyHabitScreens';
import {
  PrivacyDataScreen,
  ParentalConsentScreen,
  NotificationsScreen,
  AboutScreen,
} from './YouPrivacyAppScreens';
import { canShowHabitSettings } from '../engine/profileModes';
import {
  updateProfile,
  seedDemoEntries,
  clearAllEntries,
} from '../storage/sqliteDb';
import { useThemeColors, SPACING, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

function YouScreen({
  profile,
  appearance,
  characterState,
  allLogs,
  goalLogs = [],
  earnedMap = {},
  schedule,
  onOpenCharacterBuilder,
  onOpenedSources,
  onProfileUpdated,
  onEntriesChanged,
  onAllDataDeleted,
}) {
  const colors = useThemeColors();
  const [subScreen, setSubScreen] = useState(null);
  const [devTaps, setDevTaps] = useState(0);
  const [devUnlocked, setDevUnlocked] = useState(false);

  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const habitVis = canShowHabitSettings(profile);
  const demoOn = Boolean(profile.settings?.demoMode);
  const debugOn = Boolean(profile.settings?.showDebugPanel);

  if (subScreen === 'personal') {
    return <PersonalDetailsScreen profile={profile} onProfileUpdated={onProfileUpdated} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'routine') {
    return <RoutineLifestyleScreen profile={profile} schedule={schedule} onProfileUpdated={onProfileUpdated} onScheduleUpdated={onEntriesChanged} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'achievements') {
    return (
      <AchievementsScreen
        earnedMap={earnedMap}
        profile={profile}
        appearance={appearance}
        onBack={() => setSubScreen(null)}
      />
    );
  }
  if (subScreen === 'habits') {
    return <HabitSettingsScreen profile={profile} onProfileUpdated={onProfileUpdated} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'safety') {
    return <SafetySupportScreen profile={profile} onProfileUpdated={onProfileUpdated} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'privacy') {
    return <PrivacyDataScreen onAllDataDeleted={onAllDataDeleted} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'parental') {
    return <ParentalConsentScreen profile={profile} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'notifications') {
    return <NotificationsScreen profile={profile} onProfileUpdated={onProfileUpdated} onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'sources') {
    return <SourcesScreen onBack={() => setSubScreen(null)} />;
  }
  if (subScreen === 'about') {
    return <AboutScreen onBack={() => setSubScreen(null)} />;
  }

  const daysLogged = Object.keys(allLogs || {}).length;
  const goalStepsDone = (goalLogs || []).filter(
    (l) => l.outcome === 'completed' || l.outcome === 'half'
  ).length;
  const createdMs = profile.createdAt ? new Date(profile.createdAt).getTime() : Date.now();
  const timeWithSalus = Math.max(
    1,
    Math.floor((Date.now() - createdMs) / (1000 * 60 * 60 * 24)) + 1
  );

  const handleToggleDemo = async () => {
    triggerLightHaptic();
    const nextDemo = !demoOn;
    if (nextDemo) await seedDemoEntries();
    else await clearAllEntries();
    const updated = await updateProfile({
      settings: { ...(profile.settings || {}), demoMode: nextDemo },
    });
    onProfileUpdated(updated);
    await onEntriesChanged();
  };

  const handleToggleDebug = async () => {
    triggerLightHaptic();
    const nextDebug = !debugOn;
    const updated = await updateProfile({
      settings: { ...(profile.settings || {}), showDebugPanel: nextDebug },
    });
    onProfileUpdated(updated);
  };

  const handleVersionTap = () => {
    const next = devTaps + 1;
    if (next >= 7) {
      setDevUnlocked((v) => !v);
      setDevTaps(0);
      Alert.alert('Developer menu', !devUnlocked ? 'Developer section unlocked below.' : 'Developer section hidden.');
    } else {
      setDevTaps(next);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}
    >
      {/* Header */}
      <View style={styles.header}>
        <PixelCharacterHead
          appearance={appearance}
          characterState={characterState}
          customization={profile.customization}
        />
        <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary, marginTop: SPACING.md }]}>
          {profile.name}
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
          Age {profile.age}
        </Text>

        {/* Three-stat row (no streak wording) */}
        <Card style={styles.statsCard}>
          <View style={styles.statBox}>
            <Text style={[TYPOGRAPHY.title, { color: colors.primary }]}>{daysLogged}</Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>Days logged</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[TYPOGRAPHY.title, { color: colors.primary }]}>{goalStepsDone}</Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>Goal steps done</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[TYPOGRAPHY.title, { color: colors.primary }]}>{timeWithSalus}d</Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>Time with Salus</Text>
          </View>
        </Card>

        {/* Two pill buttons */}
        <View style={styles.actionRow}>
          <View style={styles.half}>
            <Button title="Edit profile" variant="secondary" pill onPress={() => setSubScreen('personal')} />
          </View>
          <View style={styles.half}>
            <Button title="Edit character" pill onPress={onOpenCharacterBuilder} />
          </View>
        </View>
      </View>

      {/* ACCOUNT */}
      <Text style={[TYPOGRAPHY.caption, styles.sectionLbl, { color: colors.textTertiary }]}>ACCOUNT</Text>
      <Card noPadding style={styles.groupCard}>
        <ListRow iconName="person-outline" title="Personal details" onPress={() => setSubScreen('personal')} />
        <ListRow iconName="calendar-outline" title="Routine and lifestyle" onPress={() => setSubScreen('routine')} />
        <ListRow iconName="color-palette-outline" title="Character" onPress={onOpenCharacterBuilder} showDivider={false} />
      </Card>

      {/* PROGRESS */}
      <Text style={[TYPOGRAPHY.caption, styles.sectionLbl, { color: colors.textTertiary }]}>PROGRESS</Text>
      <Card noPadding style={styles.groupCard}>
        <ListRow
          iconName="ribbon-outline"
          title="Achievements and rewards"
          subtitle={`${Object.keys(earnedMap || {}).length} moments`}
          onPress={() => setSubScreen('achievements')}
          showDivider={habitVis.visible}
        />
        {habitVis.visible ? (
          <ListRow
            iconName="leaf-outline"
            title={habitVis.isTeenInfoOnly ? 'Habit support' : 'Habit settings'}
            onPress={() => setSubScreen('habits')}
            showDivider={false}
          />
        ) : null}
      </Card>

      {/* SAFETY AND PRIVACY */}
      <Text style={[TYPOGRAPHY.caption, styles.sectionLbl, { color: colors.textTertiary }]}>SAFETY AND PRIVACY</Text>
      <Card noPadding style={styles.groupCard}>
        <ListRow iconName="medkit-outline" title="Safety and support" onPress={() => setSubScreen('safety')} />
        <ListRow
          iconName="shield-checkmark-outline"
          title="Privacy and your data"
          onPress={() => setSubScreen('privacy')}
          showDivider={isTeen}
        />
        {isTeen ? (
          <ListRow
            iconName="people-outline"
            title="Parental consent"
            subtitle="Prototype placeholder"
            onPress={() => setSubScreen('parental')}
            showDivider={false}
          />
        ) : null}
      </Card>

      {/* APP */}
      <Text style={[TYPOGRAPHY.caption, styles.sectionLbl, { color: colors.textTertiary }]}>APP</Text>
      <Card noPadding style={styles.groupCard}>
        <ListRow iconName="notifications-outline" title="Notifications" onPress={() => setSubScreen('notifications')} />
        <ListRow
          iconName="book-outline"
          title="Sources and status"
          onPress={() => {
            onOpenedSources?.();
            setSubScreen('sources');
          }}
        />
        <ListRow iconName="information-circle-outline" title="About and wellness disclaimer" onPress={() => setSubScreen('about')} showDivider={false} />
      </Card>

      {/* DEVELOPER (hidden until version tapped 7 times) */}
      {devUnlocked ? (
        <>
          <Text style={[TYPOGRAPHY.caption, styles.sectionLbl, { color: colors.textTertiary }]}>DEVELOPER</Text>
          <Card noPadding style={styles.groupCard}>
            <ListRow
              iconName="flask-outline"
              title={`Demo mode: ${demoOn ? 'ON' : 'OFF'}`}
              onPress={handleToggleDemo}
            />
            <ListRow
              iconName="bug-outline"
              title={`Character debug: ${debugOn ? 'ON' : 'OFF'}`}
              onPress={handleToggleDebug}
              showDivider={false}
            />
          </Card>
        </>
      ) : null}

      <TouchableOpacity onPress={handleVersionTap} style={styles.versionBtn}>
        <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
          Salus v1.0 (SQLite Local)
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 56,
    paddingBottom: SPACING.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  statsCard: {
    width: '100%',
    flexDirection: 'row',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    width: '100%',
    gap: SPACING.md,
  },
  half: { flex: 1 },
  sectionLbl: {
    marginBottom: SPACING.xs,
    marginLeft: 4,
    letterSpacing: 0.6,
  },
  groupCard: {
    marginBottom: SPACING.lg,
    overflow: 'hidden',
  },
  versionBtn: {
    minHeight: MIN_TAP_SIZE,
    justifyContent: 'center',
  },
});

export default React.memo(YouScreen);
