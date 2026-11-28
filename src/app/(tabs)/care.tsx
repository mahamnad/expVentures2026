import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, LevelPill, PrimaryButton } from '../../components/kit';
import { useApp } from '../../lib/store';
import { COLORS } from '../../lib/theme';
import { symptomLabel } from '../../lib/triage';

export default function CareScreen() {
  const { checkIns } = useApp();
  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.title}>Your care team</Text>
        <Text style={s.fine}>
          Here's what you've shared and how your care team has responded. This app supports your care team and never
          replaces them.
        </Text>

        {checkIns.length === 0 && (
          <Card>
            <Text style={s.body}>No check-ins yet. When you send one from the Check-in tab, your care team's reply will show up here.</Text>
          </Card>
        )}

        {checkIns.map((c) => (
          <Card key={c.id} style={{ gap: 8 }}>
            <View style={s.head}>
              <Text style={s.when}>
                Day {c.day} · {c.when}
              </Text>
              <LevelPill level={c.level} />
            </View>
            {c.symptoms.length > 0 && (
              <Text style={s.body}>{c.symptoms.map(symptomLabel).join(' · ')}</Text>
            )}
            {c.status === 'sent' ? (
              <Text style={s.waiting}>⏳ Sent. Waiting for your care team to review.</Text>
            ) : (
              <View style={s.reply}>
                <Text style={s.replyLabel}>✓ Reviewed by your care team</Text>
                {c.response ? <Text style={s.body}>{c.response}</Text> : null}
              </View>
            )}
          </Card>
        ))}

        <Text style={s.fine}>For the demo: see what your care team sees and reply to a check-in.</Text>
        <PrimaryButton label="Open care team demo view" tone="ghost" onPress={() => router.push('/clinician')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 48, gap: 14 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.5 },
  fine: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  when: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.ink },
  waiting: { fontSize: 14, color: COLORS.muted },
  reply: { backgroundColor: COLORS.sageSoft, borderRadius: 14, padding: 12, gap: 4 },
  replyLabel: { fontSize: 13, fontWeight: '800', color: COLORS.sage },
});
