import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../components/Emo';
import { useApp } from '../store';
import { forYouTags } from '../logic';
import { Card, H, P, Small, Btn, Chip, Input, Seg, Screen } from '../components/UI';
import { SafetyCard } from '../components/Safety';
import { TOPICS, screenText } from '../forum';

const TAGS = ['Feelings', 'Feeding', 'Recovery', 'Sleep', 'Bleeding', 'Mood'];

// One reply bubble. Replies can be liked and replied to, and nest one level under what they answer.
function ReplyBubble({ r, postId, onReplyTo, nested }: any) {
  const { c, likeReply } = useApp();
  const isCl = r.role === 'clinician';
  return (
    <View style={{ marginLeft: nested ? 22 : 0, marginBottom: 6 }}>
      <View style={{ backgroundColor: isCl ? c.greenSoft : r.mine ? c.rooSoft : c.primarySoft, borderRadius: 12, padding: 10, borderLeftWidth: nested ? 3 : 0, borderLeftColor: c.primary }}>
        <P style={{ fontWeight: '700' }}>{isCl ? '✔ ' : ''}{r.author}</P>
        <P>{r.text}</P>
        <View style={{ flexDirection: 'row', marginTop: 4 }}>
          <Text onPress={() => likeReply(postId, r.id)} style={{ color: r.liked ? c.red : c.muted, fontWeight: '700', marginRight: 16 }}>{r.liked ? '❤️' : '🤍'} {r.likes || 0}</Text>
          <Text onPress={() => onReplyTo(r)} style={{ color: c.primary, fontWeight: '700' }}>↩ Reply</Text>
        </View>
      </View>
    </View>
  );
}

function Post({ p }: any) {
  const { c, react, addReply } = useApp();
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState('');
  const [target, setTarget] = useState<any>(null); // reply we are answering (null = the post itself)

  const top = p.replies.filter((r: any) => !r.parent);
  const kids = (id: string) => p.replies.filter((r: any) => r.parent === id);
  const startReply = (r: any) => setTarget(r.parent ? p.replies.find((x: any) => x.id === r.parent) : r);
  const [blocked, setBlocked] = useState<any>(null);
  const send = () => {
    const hit = screenText(reply);
    if (hit) { setBlocked(hit); return; }
    setBlocked(null);
    addReply(p.id, target ? `↪ ${target.author}: ${reply.trim()}` : reply.trim(), target?.id);
    setReply(''); setTarget(null);
  };

  return (
    <Card style={p.mine ? { borderColor: c.primary, borderWidth: 2 } : undefined}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <P style={{ fontWeight: '700' }}>{p.author}</P>
        <Small>{p.when ? `${p.when} · ` : ''}#{TOPICS.find((t) => t.id === p.tag)?.title || p.tag}</Small>
      </View>
      <P style={{ marginVertical: 6 }}>{p.text}</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Object.keys(p.reactions).map((e) => (
          <Chip key={e} label={`${e} ${p.reactions[e]}`} selected={(p.reacted || []).includes(e)} onPress={() => react(p.id, e)} />
        ))}
        <Chip label={`💬 ${p.replies.length} ${p.replies.length === 1 ? 'reply' : 'replies'}`} selected={open} onPress={() => setOpen(!open)} />
      </View>

      {!open && top.length > 0 && (
        <Small onPress={() => setOpen(true)} style={{ color: c.primary }}>
          Latest: {top[top.length - 1].author}: {top[top.length - 1].text.slice(0, 70)}{top[top.length - 1].text.length > 70 ? '...' : ''}
        </Small>
      )}

      {open && (
        <View style={{ marginTop: 6 }}>
          {top.length === 0 && <Small style={{ marginBottom: 6 }}>No replies yet. Be the first to say something kind.</Small>}
          {top.map((r: any) => (
            <View key={r.id}>
              <ReplyBubble r={r} postId={p.id} onReplyTo={startReply} />
              {kids(r.id).map((k: any) => <ReplyBubble key={k.id} r={k} postId={p.id} onReplyTo={startReply} nested />)}
            </View>
          ))}
          {target && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Small>Replying to {target.author}</Small>
              <Small onPress={() => setTarget(null)} style={{ color: c.primary }}>Cancel</Small>
            </View>
          )}
          {blocked && <SafetyCard kind={blocked} onEdit={() => setBlocked(null)} />}
          <Input value={reply} onChangeText={(t: string) => { setReply(t); setBlocked(null); }} placeholder={target ? 'Write your reply...' : 'Write a kind reply...'} multiline />
          <Btn kind="ghost" label="Reply anonymously" disabled={!reply.trim()} onPress={send} />
        </View>
      )}
    </Card>
  );
}

export default function Community() {
  const { c, user, forum, addPost } = useApp();
  const [board, setBoard] = useState('topics');
  const [topic, setTopic] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('Feelings');
  const [filter, setFilter] = useState('All');
  const [blocked, setBlocked] = useState<any>(null);
  const mine = forYouTags(user);
  const topicInfo = TOPICS.find((t) => t.id === topic);

  const post = () => {
    const hit = screenText(text);
    if (hit) { setBlocked(hit); return; } // never published, so nothing harmful or unsafe reaches other moms
    setBlocked(null);
    addPost(board, text.trim(), board === 'topics' ? topic! : tag);
    setText('');
  };
  const switchBoard = (b: string) => { setBoard(b); setBlocked(null); setText(''); };

  // ----- "Hard to say" topic list -----
  if (board === 'topics' && !topic) {
    return (
      <Screen title="Community" sub="You are not alone. Post anonymously, react, reply and cheer each other on.">
        <Seg value={board} onChange={switchBoard} options={[{ k: 'topics', t: '🤫 Hard to say' }, { k: 'moms', t: '🫂 Everyday' }]} />
        <Small style={{ marginBottom: 10 }}>Topics many of us are too embarrassed to bring up. Every post uses a random anonymous name, and a clinician-style note is pinned on each topic. Sample content for the prototype.</Small>
        {TOPICS.map((t) => {
          const n = forum.filter((p: any) => p.board === 'topics' && p.tag === t.id).length;
          return (
            <Card key={t.id}>
              <Text onPress={() => setTopic(t.id)}>
                <H>{t.emoji} {t.title}</H>
              </Text>
              <P style={{ color: c.muted }}>{t.blurb}</P>
              <Btn kind="ghost" label={`Open (${n} ${n === 1 ? 'post' : 'posts'})`} onPress={() => setTopic(t.id)} />
            </Card>
          );
        })}
      </Screen>
    );
  }

  // ----- one topic -----
  if (board === 'topics' && topicInfo) {
    const shown = forum.filter((p: any) => p.board === 'topics' && p.tag === topic);
    return (
      <Screen title={`${topicInfo.emoji} ${topicInfo.title}`} sub={topicInfo.blurb}>
        <Btn kind="ghost" label="← All topics" onPress={() => { setTopic(null); setBlocked(null); }} />
        <Card style={{ backgroundColor: c.greenSoft, borderColor: c.green, marginTop: 10 }}>
          <H>📌 A note from the care team (sample)</H>
          <P>{topicInfo.note}</P>
          <Small style={{ marginTop: 6 }}>Example text for the demo. A real clinician must review it before launch.</Small>
        </Card>
        <Card>
          <Input value={text} onChangeText={(t: string) => { setText(t); setBlocked(null); }} placeholder="Say it here. Nobody will know it's you." multiline style={{ minHeight: 70, textAlignVertical: 'top' }} />
          <Btn label="Post anonymously" onPress={post} disabled={!text.trim()} />
          <Small style={{ marginTop: 6 }}>Peer support is not medical advice. Please don't share doses, and don't post emergencies here. Call 911.</Small>
        </Card>
        {blocked && <SafetyCard kind={blocked} onEdit={() => setBlocked(null)} />}
        {shown.map((p: any) => <Post key={p.id} p={p} />)}
      </Screen>
    );
  }

  // ----- everyday board (original peer board) -----
  const shown = forum.filter((p: any) => p.board === 'moms' && (filter === 'All' || (filter === 'For you' ? mine.includes(p.tag) : p.tag === filter)));
  return (
    <Screen title="Community" sub="You are not alone. Post anonymously, react, reply and cheer each other on.">
      <Seg value={board} onChange={switchBoard} options={[{ k: 'topics', t: '🤫 Hard to say' }, { k: 'moms', t: '🫂 Everyday' }]} />
      <Card>
        <Input value={text} onChangeText={(t: string) => { setText(t); setBlocked(null); }} placeholder="Share how you feel or ask for advice..." multiline style={{ minHeight: 70, textAlignVertical: 'top' }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {TAGS.map((t) => <Chip key={t} label={t} selected={tag === t} onPress={() => setTag(t)} />)}
        </View>
        <Btn label="Post anonymously" onPress={post} disabled={!text.trim()} />
        <Small style={{ marginTop: 6 }}>Peer support is not medical advice. Be kind. Have a medical question? Use the Ask tab to reach a clinician anonymously.</Small>
      </Card>
      {blocked && <SafetyCard kind={blocked} onEdit={() => setBlocked(null)} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['All', ...(mine.length ? ['For you'] : []), ...TAGS].map((t) => (
          <Chip key={t} label={t === 'For you' ? '✨ For you' : t} selected={filter === t} onPress={() => setFilter(t)} />
        ))}
      </View>
      {filter === 'For you' && <Small style={{ marginBottom: 8 }}>Topics picked from your setup: {mine.join(', ')}.</Small>}
      {shown.length === 0 && <P style={{ color: c.muted }}>Nothing here yet. Start the conversation!</P>}
      {shown.map((p: any) => <Post key={p.id} p={p} />)}
    </Screen>
  );
}
