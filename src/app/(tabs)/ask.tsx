import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Chip, PrimaryButton, SafetyCard } from '../../components/kit';
import { ASK_CATEGORIES, Screen, screenText } from '../../lib/forum';
import { useApp } from '../../lib/store';
import { COLORS } from '../../lib/theme';

type View_ = 'ask' | 'mine' | 'common';

export default function AskScreen() {
  const { persona, questions, askQuestion, qaLibrary } = useApp();
  const [view, setView] = useState<View_>('ask');

  // ask form
  const [category, setCategory] = useState(ASK_CATEGORIES[0]);
  const [text, setText] = useState('');
  const [withContext, setWithContext] = useState(true);
  const [publish, setPublish] = useState(false);
  const [notice, setNotice] = useState<Screen>(null);

  // common questions
  const [filter, setFilter] = useState('All');
  const [openQA, setOpenQA] = useState<string | null>(null);

  const contextText =
    `${persona.birthLabel}, day ${persona.day}` +
    (persona.conditions.length ? `. History: ${persona.conditions.join(', ')}` : '');

  const send = () => {
    const q = text.trim();
    if (!q) return;
    // Medicine questions are fine here, because clinicians are the right people to answer them.
    const sc = screenText(q, { medicine: false });
    setNotice(sc);
    if (sc) return;
    askQuestion({ category, text: q, context: withContext ? contextText : null, publish });
    setText('');
    setPublish(false);
    setView('mine');
  };

  const open = questions.filter((q) => q.status === 'sent').length;
  const shownQA = qaLibrary.filter((x) => filter === 'All' || x.category === filter);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>Ask a care professional</Text>

        <Card style={s.trust}>
          <Text style={s.trustLine}>🔒 Your name is never shown to the clinician</Text>
          <Text style={s.trustLine}>🩺 Answered by a nurse, midwife or doctor</Text>
          <Text style={s.trustLine}>⏳ Replies usually come within a day (demo)</Text>
        </Card>

        <View style={s.row}>
          <Chip label="Ask" selected={view === 'ask'} onPress={() => setView('ask')} />
          <Chip
            label={`My questions${questions.length ? ` (${questions.length})` : ''}`}
            selected={view === 'mine'}
            onPress={() => setView('mine')}
          />
          <Chip label="Common questions" selected={view === 'common'} onPress={() => setView('common')} />
        </View>

        {view === 'ask' && (
          <>
            <Text style={s.h2}>What would you like to ask?</Text>
            <View style={s.row}>
              {ASK_CATEGORIES.map((c) => (
                <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
              ))}
            </View>

            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              placeholder="Ask anything, including the things that feel embarrassing. They've heard it before."
              placeholderTextColor={COLORS.muted}
              style={s.input}
            />

            <Card style={{ gap: 14 }}>
              <View style={s.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.h3}>Include my context</Text>
                  <Text style={s.fine}>Helps the clinician answer better, without your name: {contextText}.</Text>
                </View>
                <Switch value={withContext} onValueChange={setWithContext} trackColor={{ true: COLORS.primary }} />
              </View>
              <View style={s.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.h3}>Share the answer with other moms</Text>
                  <Text style={s.fine}>Your question and the answer would join Common questions, still anonymous.</Text>
                </View>
                <Switch value={publish} onValueChange={setPublish} trackColor={{ true: COLORS.primary }} />
              </View>
            </Card>

            {notice && <SafetyCard kind={notice} anonymous />}

            <Text style={s.fine}>
              Because this is anonymous, a clinician can't contact you. Check back here for the answer. For anything urgent,
              use Check-in or call 911.
            </Text>
            <PrimaryButton label="Send anonymously" onPress={send} disabled={!text.trim()} />
          </>
        )}

        {view === 'mine' && (
          <>
            {questions.length === 0 && (
              <Card>
                <Text style={s.body}>You haven't asked anything yet. Questions you send show up here with the answer.</Text>
              </Card>
            )}

            {questions.map((q) => (
              <Card key={q.id} style={{ gap: 10 }}>
                <View style={s.head}>
                  <View style={s.catTag}>
                    <Text style={s.catText}>{q.category}</Text>
                  </View>
                  <Text style={s.when}>{q.when}</Text>
                </View>
                <Text style={s.body}>{q.text}</Text>
                <Text style={s.fine}>
                  {q.context ? `Shared with the clinician: ${q.context}` : 'No context shared'}
                  {q.publish ? ' · Will be shared with other moms' : ''}
                </Text>
                {q.status === 'sent' ? (
                  <Text style={s.waiting}>⏳ Sent anonymously. Waiting for a reply.</Text>
                ) : (
                  <View style={s.answer}>
                    <Text style={s.answerLabel}>✓ Answered by {q.answer?.by}</Text>
                    <Text style={s.body}>{q.answer?.text}</Text>
                    <Text style={s.fine}>
                      This is general guidance and not a diagnosis. If you're worried, use Check-in or call your care team.
                    </Text>
                  </View>
                )}
              </Card>
            ))}

            {open > 0 && (
              <>
                <Text style={s.fine}>For the demo: switch to the care team view to answer your question.</Text>
                <PrimaryButton label="Open care team demo view" tone="ghost" onPress={() => router.push('/clinician')} />
              </>
            )}
          </>
        )}

        {view === 'common' && (
          <>
            <Text style={s.fine}>
              Answers from the care team to questions other moms were too shy to ask out loud. Sample answers for the demo.
            </Text>
            <View style={s.row}>
              {['All', ...ASK_CATEGORIES].map((c) => (
                <Chip key={c} label={c} selected={filter === c} onPress={() => setFilter(c)} />
              ))}
            </View>
            {shownQA.length === 0 && (
              <Card>
                <Text style={s.body}>Nothing here yet for this topic. You can ask the first question.</Text>
              </Card>
            )}
            {shownQA.map((x) => {
              const isOpen = openQA === x.id;
              return (
                <Pressable key={x.id} onPress={() => setOpenQA(isOpen ? null : x.id)} accessibilityRole="button">
                  <Card style={{ gap: 8 }}>
                    <View style={s.head}>
                      <View style={s.catTag}>
                        <Text style={s.catText}>{x.category}</Text>
                      </View>
                      <Text style={s.chev}>{isOpen ? '⌃' : '⌄'}</Text>
                    </View>
                    <Text style={s.q}>{x.q}</Text>
                    {isOpen && (
                      <>
                        <Text style={s.body}>{x.a}</Text>
                        <Text style={s.fine}>Answered by {x.by}</Text>
                      </>
                    )}
                  </Card>
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 48, gap: 14 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  h3: { fontSize: 15, fontWeight: '800', color: COLORS.ink },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.ink },
  q: { fontSize: 16, fontWeight: '700', lineHeight: 22, color: COLORS.ink },
  fine: { fontSize: 13, lineHeight: 19, color: COLORS.muted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trust: { backgroundColor: COLORS.sageSoft, gap: 6 },
  trustLine: { fontSize: 14, color: COLORS.ink, fontWeight: '600' },
  input: {
    minHeight: 120,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    padding: 14,
    fontSize: 16,
    color: COLORS.ink,
    textAlignVertical: 'top',
    backgroundColor: COLORS.surface,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catTag: { backgroundColor: COLORS.primarySoft, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  catText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  when: { fontSize: 12, color: COLORS.muted },
  waiting: { fontSize: 14, color: COLORS.muted },
  answer: { backgroundColor: COLORS.sageSoft, borderRadius: 14, padding: 12, gap: 6 },
  answerLabel: { fontSize: 13, fontWeight: '800', color: COLORS.sage },
  chev: { fontSize: 18, color: COLORS.muted },
});
