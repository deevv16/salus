// debug/BootCheck.js
// Standalone diagnostic screen that tests each native module one by one.
// Imports nothing from the app.

import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

const LAST_ATTEMPT_KEY = 'bootcheck_last_attempt';

const MODULES_TO_TEST = [
  { name: 'expo-font', load: () => require('expo-font') },
  { name: 'expo-splash-screen', load: () => require('expo-splash-screen') },
  {
    name: '@react-native-async-storage/async-storage',
    load: () => require('@react-native-async-storage/async-storage'),
  },
  {
    name: 'expo-sqlite',
    load: async () => {
      const SQLite = require('expo-sqlite');
      const db = await SQLite.openDatabaseAsync('bootcheck_test.db');
      await db.execAsync('SELECT 1;');
      return SQLite;
    },
  },
  { name: 'expo-file-system', load: () => require('expo-file-system') },
  { name: 'expo-sharing', load: () => require('expo-sharing') },
  { name: 'expo-notifications', load: () => require('expo-notifications') },
  { name: 'expo-haptics', load: () => require('expo-haptics') },
  { name: 'react-native-svg', load: () => require('react-native-svg') },
  { name: 'react-native-view-shot', load: () => require('react-native-view-shot') },
];

export default function BootCheck() {
  const [lastAttempt, setLastAttempt] = useState('Checking...');
  const [results, setResults] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function runChecks() {
      let AsyncStorage = null;
      try {
        const mod = require('@react-native-async-storage/async-storage');
        AsyncStorage = mod.default || mod;
        const prev = await AsyncStorage.getItem(LAST_ATTEMPT_KEY);
        if (!cancelled) {
          setLastAttempt(prev || '(none)');
        }
      } catch (err) {
        if (!cancelled) {
          setLastAttempt(`Could not read AsyncStorage: ${err?.message || String(err)}`);
        }
      }

      // Hide splash screen if possible so results are visible immediately
      try {
        const SplashScreen = require('expo-splash-screen');
        await SplashScreen.hideAsync();
      } catch {
        // Ignore if expo-splash-screen itself fails
      }

      const nextResults = [];
      for (const item of MODULES_TO_TEST) {
        if (AsyncStorage) {
          try {
            await AsyncStorage.setItem(LAST_ATTEMPT_KEY, item.name);
          } catch {
            // Continue testing even if AsyncStorage write fails
          }
        }

        try {
          await item.load();
          nextResults.push({ name: item.name, ok: true, detail: 'OK' });
        } catch (err) {
          nextResults.push({
            name: item.name,
            ok: false,
            detail: `FAILED: ${err?.message || String(err)}`,
          });
        }

        if (!cancelled) {
          setResults([...nextResults]);
        }
      }

      if (AsyncStorage) {
        try {
          await AsyncStorage.setItem(LAST_ATTEMPT_KEY, 'completed');
        } catch {
          // Ignore
        }
      }
    }

    runChecks();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Salus Boot Check</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>Last attempt before a crash</Text>
        <Text style={styles.lastAttempt}>{lastAttempt}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Module checks</Text>
        {results.map((r) => (
          <View key={r.name} style={styles.row}>
            <Text style={styles.modName}>{r.name}</Text>
            <Text style={[styles.status, r.ok ? styles.ok : styles.fail]}>{r.detail}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '700', color: '#161F19', marginBottom: 16 },
  card: {
    backgroundColor: '#F7F9F7',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D6E3DA',
  },
  heading: { fontSize: 13, fontWeight: '700', color: '#4F5E54', marginBottom: 6 },
  lastAttempt: { fontSize: 15, fontWeight: '600', color: '#161F19' },
  row: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5ECE7',
  },
  modName: { fontSize: 14, fontWeight: '600', color: '#161F19', marginBottom: 2 },
  status: { fontSize: 13 },
  ok: { color: '#2E7D4B', fontWeight: '600' },
  fail: { color: '#B85C5C', fontWeight: '600' },
});
