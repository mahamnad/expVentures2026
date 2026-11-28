import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, ChangesList, Chip, LevelPill, PrimaryButton } from '../components/kit';
import { useApp } from '../lib/store';
import { COLORS } from '../lib/theme';
import { Level, symptomLabel, whatChanged } from '../lib/triage';

const RANK: Record<Level, number> = { emergency: 0, urgent: 1, monitor: 2 };

const REPLIES = [
  "Please come in today. We'll call to arrange a time.",
  "We'd like to speak with you by phone within the hour.",
  'Thank you for telling us. A nurse will call you tomorrow morning.',
  'Thanks for the update. Nothing here worries us. Keep checking in.',
];

const ANSWER_STARTERS = [
  "Thank you for asking. This is very common, and you're not alone. Please book a visit with your care team so we can take a look.",
  'Thank you for asking. Based on what you shared, please call your care team today so we can look at this more closely.',
  "Thank you for trusting us with this. It can be treated, and help is available. If you ever feel unsafe, call or text 9-8-8 or call 911.",
];

const ANSWERED_BY = 'Postpartum nurse (demo)';

export default function ClinicianScreen() {
  const { checkIns, persona, respond, questions, answerQuestion } = useApp();
  const [tab, setTab] = useState<'checkins' | 'questions'>('checkins');
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const openQuestions = questions.filter((q) => q.status === 'sent').length;

  // Open items first, then by urgency.
  const queue = [...checkIns].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'sent' ? -1 : 1;
    if (RANK[a.level] !== RANK[b.level]) return RANK[a.level] - RANK[b.level];
    return 0;
  });

  const sortedQuestions = [...questions].sort((a, b) => (a.status === b.status ? 0 : a.status === 'sent' ? -1 : 1));

  return (
    <ScrollView style={{ backgroundColor: COLORS.bg }} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={s.row}>
        <Chip label="Check-ins" selected={tab === 'checkins'} onPress={() => setTab('checkins')} />
        <Chip
          label={`Anonymous questions${openQuestions ? ` (${openQuestions})` : ''}`}
          selected={tab === 'questions'}
          onPress={() => setTab('questions')}
        />
      </View>

      {tab === 'checkins' && (
        <>
          <Text style={s.fine}>
            One patient's recent check-ins, sorted by urgency, with what changed since the last one. Fictional data.
          </Text>

          {queue.length === 0 && <Text style={s.fine}>No check-ins yet. Send one from the Check-in tab and it will appear here.</Text>}

          {queue.map((c) => {
            const prev = checkIns[checkIns.findIndex((x) => x.id === c.id) + 1];
            const open = c.status === 'sent';
            return (
              <Card key={c.id} style={{ gap: 10 }}>
                <View style={s.head}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.name}>
                      {c.patientName} · Day {c.day}
                    </Text>
                    <Text style={s.fine}>
                      {persona.birthLabel} · {c.when}
                    </Text>
                  </View>
                  <LevelPill level={c.level} />
                </View>

                {persona.conditions.length > 0 && <Text style={s.fine}>History: {persona.conditions.join(', ')}</Text>}

                {c.flags.length > 0 && (
                  <View style={s.flagRow}>
                    {c.flags.map((f) => (
                      <View key={f} style={s.flag}>
                        <Text style={s.flagText}>{f}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {c.symptoms.length > 0 && <Text style={s.body}>Reported: {c.symptoms.map(symptomLabel).join(' · ')}</Text>}
                {c.note ? <Text style={s.body}>"{c.note}"</Text> : null}

                <Text style={s.h2}>What's changed</Text>
                <ChangesList changes={whatChanged(prev, c)} />

                {open ? (
                  <View style={{ gap: 8 }}>
                    <Text style={s.h2}>Reply to patient</Text>
                    {REPLIES.map((r) => (
                      <Chip key={r} label={r} selected={picked[c.id] === r} onPress={() => setPicked((p) => ({ ...p, [c.id]: r }))} />
                    ))}
                    <PrimaryButton
                      label="Send reply and mark reviewed"
                      disabled={!picked[c.id]}
                      onPress={() => respond(c.id, picked[c.id])}
                    />
                  </View>
                ) : (
                  <View style={s.done}>
                    <Text style={s.doneLabel}>✓ Reviewed</Text>
                    {c.response ? <Text style={s.body}>{c.response}</Text> : null}
                  </View>
                )}
              </Card>
            );
          })}
        </>
      )}

      {tab === 'questions' && (
        <>
          <Text style={s.fine}>
            No names. Context appears only if the patient chose to share it. Anonymous questions can't be urgent
            escalations, so patients are told to use Check-in or call 911 for anything urgent.
          </Text>

          {questions.length === 0 && (
            <Text style={s.fine}>No questions yet. Send one from the Ask tab and it will appear here.</Text>
          )}

          {sortedQuestions.map((q) => {
            const open = q.status === 'sent';
            const draft = answers[q.id] ?? '';
            return (
              <Card key={q.id} style={{ gap: 10 }}>
                <View style={s.head}>
                  <View style={s.catTag}>
                    <Text style={s.catText}>{q.category}</Text>
                  </View>
                  <Text style={s.fine}>{q.when}</Text>
                </View>
                <Text style={s.body}>{q.text}</Text>
                <Text style={s.fine}>{q.context ? `Context: ${q.context}` : 'No context shared'}</Text>
                {q.publish && <Text style={s.fine}>The patient agreed to share this answer with other moms.</Text>}

                {open ? (
                  <View style={{ gap: 8 }}>
                    <Text style={s.h2}>Your answer</Text>
                    {ANSWER_STARTERS.map((a) => (
                      <Chip key={a} label={a} onPress={() => setAnswers((x) => ({ ...x, [q.id]: a }))} />
                    ))}
                    <TextInput
                      value={draft}
                      onChangeText={(t) => setAnswers((x) => ({ ...x, [q.id]: t }))}
                      multiline
                      placeholder="Write an answer, or tap a starter above"
                      placeholderTextColor={COLORS.muted}
                      style={s.input}
                    />
                    <PrimaryButton
                      label="Send answer"
                      disabled={!draft.trim()}
                      onPress={() => answerQuestion(q.id, draft.trim(), ANSWERED_BY)}
                    />
                  </View>
                ) : (
                  <View style={s.done}>
                    <Text style={s.doneLabel}>✓ Answered</Text>
                    <Text style={s.body}>{q.answer?.text}</Text>
                  </View>
                )}
              </Card>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  content: { padding: 20, paddingBottom: 48, gap: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fine: { fontSize: 13, lineHeight: 19, color: COLORS.muted },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  h2: { fontSize: 14, fontWeight: '800', color: COLORS.ink, marginTop: 4 },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.ink },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  flag: { backgroundColor: COLORS.amberSoft, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  flagText: { fontSize: 12, fontWeight: '700', color: COLORS.amber },
  catTag: { backgroundColor: COLORS.primarySoft, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  catText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  input: {
    minHeight: 90,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    padding: 12,
    fontSize: 15,
    color: COLORS.ink,
    textAlignVertical: 'top',
    backgroundColor: COLORS.surface,
  },
  done: { backgroundColor: COLORS.sageSoft, borderRadius: 14, padding: 12, gap: 4 },
  doneLabel: { fontSize: 13, fontWeight: '800', color: COLORS.sage },
});
