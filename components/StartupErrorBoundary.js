// components/StartupErrorBoundary.js
// Startup safety net: React error boundary connected to startup/installHandler.js.
// Always hides the native splash screen and shows a simple white recovery screen.

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Share, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

function formatErrorReport(error) {
  const message = error?.message || String(error || 'Unknown error');
  const stackLines = String(error?.stack || '')
    .split('\n')
    .slice(0, 15)
    .join('\n');
  return { message, stackLines, fullText: `Salus couldn't start\n\n${message}\n\n${stackLines}` };
}

export function StartupErrorScreen({ error }) {
  React.useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const { message, stackLines, fullText } = formatErrorReport(error);

  const handleCopy = async () => {
    try {
      await Share.share({ message: fullText });
    } catch {
      // Ignore share cancellation/errors
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Salus couldn&apos;t start</Text>
      <Text style={styles.message} selectable>
        {message}
      </Text>
      <ScrollView style={styles.stackBox}>
        <Text style={styles.stackText} selectable>
          {stackLines || 'No stack trace available.'}
        </Text>
      </ScrollView>
      <TouchableOpacity
        style={styles.button}
        onPress={handleCopy}
        accessibilityRole="button"
        accessibilityLabel="Copy error text"
      >
        <Text style={styles.buttonText}>Copy error text</Text>
      </TouchableOpacity>
    </View>
  );
}

export default class StartupErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    const earlyError = typeof global !== 'undefined' ? global.__salusEarlyError : null;
    this.state = { error: earlyError || null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidMount() {
    if (typeof global !== 'undefined') {
      global.__salusOnGlobalError = (err) => {
        SplashScreen.hideAsync().catch(() => {});
        this.setState({ error: err });
      };
      if (global.__salusEarlyError && !this.state.error) {
        this.setState({ error: global.__salusEarlyError });
      }
    }
  }

  componentWillUnmount() {
    if (typeof global !== 'undefined') {
      global.__salusOnGlobalError = null;
    }
  }

  componentDidCatch() {
    SplashScreen.hideAsync().catch(() => {});
  }

  render() {
    if (this.state.error) {
      return <StartupErrorScreen error={this.state.error} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#161F19',
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8F5B14',
    marginBottom: 16,
  },
  stackBox: {
    flex: 1,
    backgroundColor: '#F7F9F7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#D6E3DA',
  },
  stackText: {
    fontSize: 12,
    color: '#161F19',
    fontFamily: 'monospace',
  },
  button: {
    minHeight: 48,
    backgroundColor: '#2E7D4B',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
