import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, ChangesList, Chip, PrimaryButton } from '../../components/kit';
import { useApp } from '../../lib/store';
import { COLORS, LEVELS } from '../../lib/theme';
import { Bleeding, CheckIn, SYMPTOMS, TriageResult, whatChanged } from '../../lib/triage';

const MOODS = ['😔', '😕', '😐', '🙂', '😊'];
const BLEEDING: { id: Bleeding; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'heavy', label: 'Heavy' },
];

export default function CheckInScreen() {
  const { persona, checkIns, submitCheckIn } = useApp();
  const [mood, setMood] = useState(3);
  const [pain, setPain] = useState(0);
  const [bleeding, setBleeding] = useState<Bleeding>('light');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState<{ entry: CheckIn; result: TriageResult } | null>(null);

  const reset = () => {
    setMood(3);
    setPain(0);
    setBleeding('light');
    setSymptoms([]);
    setNote('');
    setSent(null);
  };
  useEffect(reset, [persona.id]);

  const toggle = (id: string) =>
    setSymptoms((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const visible = SYMPTOMS.filter((x) => !x.csectionOnly || persona.birthType === 'csection');
  const groups = Array.from(new Set(visible.map((x) => x.group)));

  if (sent) {
    const { entry, result } = sent;
    const tone = LEVELS[result.level];
    const prev = checkIns.find((c) => c.id !== entry.id);
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView contentContainerStyle={s.content}>
          <View style={[s.result, { backgroundColor: tone.bg, borderColor: tone.fg }]}>
            <Text style={[s.resultHead, { color: tone.fg }]}>{result.headline}</Text>
            <Text style={s.resultBody}>{result.body}</Text>
            {result.level === 'emergency' && (
              <View style={{ gap: 10, marginTop: 12 }}>
                <PrimaryButton label="Call 911" tone="danger" onPress={() => Linking.openURL('tel:911')} />
                {result.crisis && (
                  <PrimaryButton label="Call or text 9-8-8" tone="danger" onPress={() => Linking.openURL('tel:988')} />
                )}
              </View>
            )}
          </View>

          {result.reasons.length > 0 && (
            <Card>
              <Text style={s.h2}>What we noticed</Text>
              {result.reasons.map((r) => (
                <Text key={r} style={s.body}>
                  • {r}
                </Text>
              ))}
            </Card>
          )}

          <Card>
            <Text style={s.h2}>What's changed since last time</Text>
            <ChangesList changes={whatChanged(prev, entry)} />
          </Card>

          <Text style={s.fine}>
            {result.level === 'monitor'
              ? 'Saved so your care team can see it.'
              : 'Your care team can see this check-in now. Open the Care team tab to see their reply.'}
          </Text>
          <PrimaryButton label="Done" tone="ghost" onPress={reset} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>How are you feeling today?</Text>
        <Text style={s.fine}>
          This goes to you and your care team only. There are no right or wrong answers, and nothing here is scored.
        </Text>

        <Card style={{ gap: 12 }}>
          <Text style={s.h2}>Mood</Text>
          <View style={s.row}>
            {MOODS.map((m, i) => (
              <Chip key={m} label={m} selected={mood === i + 1} onPress={() => setMood(i + 1)} />
            ))}
          </View>
        </Card>

        <Card style={{ gap: 12 }}>
          <Text style={s.h2}>Pain (0 is none, 10 is the worst)</Text>
          <View style={s.row}>
            {Array.from({ length: 11 }, (_, n) => (
              <Chip key={n} label={String(n)} selected={pain === n} onPress={() => setPain(n)} />
            ))}
          </View>
        </Card>

        <Card style={{ gap: 12 }}>
          <Text style={s.h2}>Bleeding</Text>
          <View style={s.row}>
            {BLEEDING.map((b) => (
              <Chip key={b.id} label={b.label} selected={bleeding === b.id} onPress={() => setBleeding(b.id)} />
            ))}
          </View>
        </Card>

        <Card style={{ gap: 14 }}>
          <Text style={s.h2}>Anything else going on? (tap any that apply)</Text>
          {groups.map((g) => (
            <View key={g} style={{ gap: 8 }}>
              <Text style={s.group}>{g}</Text>
              <View style={s.row}>
                {visible
                  .filter((x) => x.group === g)
                  .map((x) => (
                    <Chip key={x.id} label={x.label} selected={symptoms.includes(x.id)} onPress={() => toggle(x.id)} />
                  ))}
              </View>
            </View>
          ))}
        </Card>

        <Card style={{ gap: 8 }}>
          <Text style={s.h2}>Anything you want your care team to know?</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            multiline
            placeholder="Optional"
            placeholderTextColor={COLORS.muted}
            style={s.input}
          />
        </Card>

        <PrimaryButton
          label="Send to my care team"
          onPress={() => setSent(submitCheckIn({ mood, pain, bleeding, symptoms, note }))}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 48, gap: 14 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.5 },
  fine: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
  h2: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.ink },
  group: { fontSize: 12, fontWeight: '800', color: COLORS.primary, letterSpacing: 0.5, textTransform: 'uppercase' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: {
    minHeight: 80,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    padding: 12,
    fontSize: 15,
    color: COLORS.ink,
    textAlignVertical: 'top',
  },
  result: { borderRadius: 20, borderWidth: 2, padding: 20 },
  resultHead: { fontSize: 24, fontWeight: '800' },
  resultBody: { fontSize: 16, lineHeight: 23, color: COLORS.ink, marginTop: 8 },
});
