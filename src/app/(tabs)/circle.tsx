import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Chip, PrimaryButton, ReactionBar, SafetyCard } from '../../components/kit';
import { CIRCLES, Post } from '../../lib/data';
import { ForumPost, Intent, Screen, TOPICS, Topic, screenText } from '../../lib/forum';
import { useApp } from '../../lib/store';
import { COLORS } from '../../lib/theme';

type Segment = 'topics' | 'circle';

const INTENTS: { id: Intent; label: string }[] = [
  { id: 'heard', label: '💜 I just want to be heard' },
  { id: 'tips', label: '💡 I would love tips' },
];

// ---------- main screen ----------
export default function CommunityScreen() {
  const { handle, shuffleHandle, posts } = useApp();
  const [segment, setSegment] = useState<Segment>('topics');
  const [topicId, setTopicId] = useState<string | null>(null);

  const topic = TOPICS.find((t) => t.id === topicId) ?? null;
  if (topic) return <TopicView topic={topic} onBack={() => setTopicId(null)} />;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>Community</Text>
        <Text style={s.fine}>Anonymous by default. Peer support, not medical advice.</Text>

        <Card style={s.handleCard}>
          <View style={{ flex: 1 }}>
            <Text style={s.kicker}>YOU APPEAR AS</Text>
            <Text style={s.handle}>{handle}</Text>
          </View>
          <Pressable onPress={shuffleHandle} accessibilityRole="button" accessibilityLabel="Get a new anonymous name">
            <Text style={s.link}>Shuffle name</Text>
          </Pressable>
        </Card>

        <View style={s.row}>
          <Chip label="Topics" selected={segment === 'topics'} onPress={() => setSegment('topics')} />
          <Chip label="My circle" selected={segment === 'circle'} onPress={() => setSegment('circle')} />
        </View>

        {segment === 'topics' ? (
          <>
            <Text style={s.h2}>Things we don't say out loud</Text>
            <Text style={s.fine}>
              Real topics, shared anonymously. Every topic has a note from the care team pinned at the top.
            </Text>

            {TOPICS.map((t) => {
              const count = posts.filter((p) => p.topicId === t.id).length;
              return (
                <Pressable key={t.id} onPress={() => setTopicId(t.id)} accessibilityRole="button">
                  <Card style={s.topicCard}>
                    <Text style={s.topicEmoji}>{t.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={s.topicTitle}>{t.title}</Text>
                      <Text style={s.fine}>{t.blurb}</Text>
                      <Text style={s.count}>
                        {count} {count === 1 ? 'post' : 'posts'}
                      </Text>
                    </View>
                    <Text style={s.chev}>›</Text>
                  </Card>
                </Pressable>
              );
            })}

            <Card style={{ gap: 10, backgroundColor: COLORS.sageSoft }}>
              <Text style={s.h3}>Don't see your topic, or want a professional answer?</Text>
              <Text style={s.fine}>You can ask a nurse or doctor privately. Your name is never shown.</Text>
              <PrimaryButton label="Ask a clinician" tone="ghost" onPress={() => router.navigate('/ask')} />
            </Card>
            <Text style={s.sample}>Sample posts and care team notes for the demo.</Text>
          </>
        ) : (
          <CircleView />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------- one topic ----------
function TopicView({ topic, onBack }: { topic: Topic; onBack: () => void }) {
  const { posts, addPost, addReply, react, flagItem, myReacts, handle } = useApp();
  const [draft, setDraft] = useState('');
  const [intent, setIntent] = useState<Intent>('heard');
  const [notice, setNotice] = useState<Screen>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [replyNotice, setReplyNotice] = useState<Record<string, Screen>>({});

  const list = posts.filter((p) => p.topicId === topic.id);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    const sc = screenText(text);
    setNotice(sc);
    if (sc) return;
    addPost(topic.id, text, intent);
    setDraft('');
  };

  const submitReply = (postId: string) => {
    const text = (replyDraft[postId] ?? '').trim();
    if (!text) return;
    const sc = screenText(text);
    setReplyNotice((n) => ({ ...n, [postId]: sc }));
    if (sc) return;
    addReply(postId, text);
    setReplyDraft((d) => ({ ...d, [postId]: '' }));
  };

  const renderPost = (p: ForumPost) => {
    const isOpen = !!open[p.id];
    const rn = replyNotice[p.id] ?? null;
    return (
      <Card key={p.id} style={{ gap: 10 }}>
        <View style={s.postHead}>
          <Text style={s.author}>{p.mine ? `${p.author} (you)` : p.author}</Text>
          <Text style={s.when}>{p.when}</Text>
        </View>
        <View style={s.intentTag}>
          <Text style={s.intentText}>{INTENTS.find((i) => i.id === p.intent)?.label}</Text>
        </View>
        <Text style={s.postText}>{p.text}</Text>
        <ReactionBar counts={p.reactions} mine={myReacts[p.id] ?? null} onReact={(k) => react(p.id, k)} />
        <View style={s.postFoot}>
          <Pressable onPress={() => setOpen((o) => ({ ...o, [p.id]: !o[p.id] }))} accessibilityRole="button">
            <Text style={s.link}>
              💬 {p.replies.length} {p.replies.length === 1 ? 'reply' : 'replies'} {isOpen ? '(hide)' : ''}
            </Text>
          </Pressable>
          <Pressable onPress={() => flagItem(p.id)} disabled={p.flagged} accessibilityRole="button">
            <Text style={s.report}>{p.flagged ? 'Reported' : '⚑ Report'}</Text>
          </Pressable>
        </View>
        {p.flagged && <Text style={s.flagNote}>Reported. A moderator will take a look.</Text>}

        {isOpen && (
          <View style={s.replies}>
            {p.replies.map((r) => (
              <View key={r.id} style={s.reply}>
                <View style={s.postHead}>
                  <Text style={s.author}>{r.mine ? `${r.author} (you)` : r.author}</Text>
                  <Pressable onPress={() => flagItem(r.id)} disabled={r.flagged} accessibilityRole="button">
                    <Text style={s.report}>{r.flagged ? 'Reported' : '⚑ Report'}</Text>
                  </Pressable>
                </View>
                <Text style={s.postText}>{r.text}</Text>
                <ReactionBar counts={r.reactions} mine={myReacts[r.id] ?? null} onReact={(k) => react(r.id, k)} />
              </View>
            ))}

            <TextInput
              value={replyDraft[p.id] ?? ''}
              onChangeText={(t) => setReplyDraft((d) => ({ ...d, [p.id]: t }))}
              multiline
              placeholder="Reply kindly, from your own experience"
              placeholderTextColor={COLORS.muted}
              style={s.input}
            />
            {rn && <SafetyCard kind={rn} />}
            <PrimaryButton
              label="Reply anonymously"
              tone="ghost"
              onPress={() => submitReply(p.id)}
              disabled={!(replyDraft[p.id] ?? '').trim()}
            />
          </View>
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack} accessibilityRole="button" hitSlop={10}>
          <Text style={s.link}>‹ All topics</Text>
        </Pressable>
        <Text style={s.title}>
          {topic.emoji} {topic.title}
        </Text>
        <Text style={s.fine}>{topic.blurb}</Text>

        <Card style={s.pinned}>
          <Text style={s.pinnedKicker}>📌 FROM THE CARE TEAM</Text>
          <Text style={s.pinnedBody}>{topic.note}</Text>
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={s.h3}>Share anonymously as {handle}</Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            placeholder="You can say it here. Nobody will know it's you."
            placeholderTextColor={COLORS.muted}
            style={[s.input, { minHeight: 90 }]}
          />
          <View style={s.row}>
            {INTENTS.map((i) => (
              <Chip key={i.id} label={i.label} selected={intent === i.id} onPress={() => setIntent(i.id)} />
            ))}
          </View>
          <Text style={s.fine}>
            Share what you've lived through. Please don't give medical advice or suggest medicines, and leave the answers
            to clinicians.
          </Text>
          {notice && <SafetyCard kind={notice} />}
          <PrimaryButton label="Post anonymously" onPress={submit} disabled={!draft.trim()} />
        </Card>

        {list.length === 0 && (
          <Card>
            <Text style={s.postText}>No posts here yet. Yours could be the first. Someone is probably wishing to read it.</Text>
          </Card>
        )}
        {list.map(renderPost)}
        <Text style={s.sample}>Sample posts and care team notes for the demo.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------- the small circle (matched by birth type and experience) ----------
function CircleView() {
  const { persona } = useApp();
  const circle = CIRCLES[persona.id];
  const [posts, setPosts] = useState<Post[]>(circle.posts);
  const [mine, setMine] = useState<Record<string, 'love' | 'metoo' | 'helped' | null>>({});
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState<Screen>(null);

  useEffect(() => {
    setPosts(CIRCLES[persona.id].posts);
    setMine({});
    setDraft('');
    setNotice(null);
  }, [persona.id]);

  const react = (postId: string, key: 'love' | 'metoo' | 'helped') => {
    const prevKey = mine[postId] ?? null;
    setPosts((ps) =>
      ps.map((p) => {
        if (p.id !== postId) return p;
        const r = { ...p.reactions };
        if (prevKey) r[prevKey] -= 1;
        if (prevKey !== key) r[key] += 1;
        return { ...p, reactions: r };
      })
    );
    setMine((m) => ({ ...m, [postId]: prevKey === key ? null : key }));
  };

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    const sc = screenText(text);
    setNotice(sc);
    if (sc) return;
    setPosts((ps) => [
      { id: `me-${Date.now()}`, author: 'You (anonymous)', text, reactions: { love: 0, metoo: 0, helped: 0 } },
      ...ps,
    ]);
    setDraft('');
  };

  return (
    <>
      <Text style={s.h2}>{circle.name}</Text>
      <Text style={s.fine}>{circle.members} moms · matched to your birth and experience</Text>

      <Card style={s.notAlone}>
        <Text style={s.notAloneText}>🌙 {circle.notAlone}</Text>
        <Text style={s.sample}>Sample data for the demo.</Text>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={s.kicker}>TODAY'S PROMPT</Text>
        <Text style={s.h3}>{circle.prompt}</Text>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          multiline
          placeholder="Share if you'd like"
          placeholderTextColor={COLORS.muted}
          style={s.input}
        />
        {notice && <SafetyCard kind={notice} />}
        <PrimaryButton label="Post anonymously" onPress={submit} disabled={!draft.trim()} />
      </Card>

      {posts.map((p) => (
        <Card key={p.id} style={{ gap: 10 }}>
          <Text style={s.author}>{p.author}</Text>
          <Text style={s.postText}>{p.text}</Text>
          <ReactionBar counts={p.reactions} mine={mine[p.id] ?? null} onReact={(k) => react(p.id, k)} />
        </Card>
      ))}
    </>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 48, gap: 14 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  h3: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  fine: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
  sample: { fontSize: 12, color: COLORS.muted, fontStyle: 'italic', textAlign: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  link: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  kicker: { fontSize: 12, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },
  handleCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.primarySoft },
  handle: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  topicCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  topicEmoji: { fontSize: 30 },
  topicTitle: { fontSize: 17, fontWeight: '800', color: COLORS.ink },
  count: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  chev: { fontSize: 26, color: COLORS.muted },
  pinned: { backgroundColor: COLORS.sageSoft, gap: 8 },
  pinnedKicker: { fontSize: 12, fontWeight: '800', color: COLORS.sage, letterSpacing: 1 },
  pinnedBody: { fontSize: 15, lineHeight: 23, color: COLORS.ink },
  input: {
    minHeight: 70,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    padding: 12,
    fontSize: 15,
    color: COLORS.ink,
    textAlignVertical: 'top',
    backgroundColor: COLORS.surface,
  },
  postHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  author: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  when: { fontSize: 12, color: COLORS.muted },
  intentTag: { alignSelf: 'flex-start', backgroundColor: COLORS.bg, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  intentText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  postText: { fontSize: 16, lineHeight: 23, color: COLORS.ink },
  postFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  report: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  flagNote: { fontSize: 12, color: COLORS.muted, fontStyle: 'italic' },
  replies: { gap: 10, borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 12 },
  reply: { backgroundColor: COLORS.bg, borderRadius: 14, padding: 12, gap: 8 },
  notAlone: { backgroundColor: COLORS.sageSoft, gap: 4 },
  notAloneText: { fontSize: 16, fontWeight: '700', color: COLORS.ink, lineHeight: 23 },
});
