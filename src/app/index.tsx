import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#EEF2F6',
  ink: '#14213D',
  muted: '#5B6678',
  surface: '#FFFFFF',
  accent: '#6C4DFF',
  accentSoft: '#E4DEFF',
};

const SECTIONS = [
  { id: 'a', title: 'Feature one', body: 'Describe what your first feature does.' },
  { id: 'b', title: 'Feature two', body: 'Describe what your second feature does.' },
  { id: 'c', title: 'Feature three', body: 'Describe what your third feature does.' },
];

export default function HomeScreen() {
  const [taps, setTaps] = useState(0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your App Name</Text>
        <Text style={styles.subtitle}>
          A short line about what this app helps people do.
        </Text>

        <View style={styles.testCard}>
          <Text style={styles.testLabel}>Connection test</Text>
          <Text style={styles.testCount}>{taps}</Text>
          <Pressable
            onPress={() => setTaps(taps + 1)}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Tap me</Text>
          </Pressable>
          <Text style={styles.testHint}>
            Change any text in this file and save. The app on your phone should update
            on its own.
          </Text>
        </View>

        {SECTIONS.map((section) => (
          <View key={section.id} style={styles.card}>
            <Text style={styles.cardTitle}>{section.title}</Text>
            <Text style={styles.cardBody}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 24,
    paddingBottom: 48,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: COLORS.ink,
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.muted,
    marginTop: 8,
    marginBottom: 24,
  },
  testCard: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
  },
  testLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.accent,
  },
  testCount: {
    fontSize: 64,
    fontWeight: '800',
    color: COLORS.ink,
    marginVertical: 8,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 999,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  testHint: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 18,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    marginTop: 4,
  },
});