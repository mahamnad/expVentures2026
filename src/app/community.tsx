import React, { useState } from 'react';
import { View, Text, Linking } from 'react-native';
import { useApp } from '../store';
import { forYouTags } from '../logic';
import { Card, H, P, Small, Btn, Chip, Input, Seg, Screen } from '../components/UI';

const CRISIS = /(suicid|kill myself|end my life|want to die|hurt myself|harm myself|hurt my baby|harm my baby)/i;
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
  const send = () => {
    addReply(p.id, target ? `↪ ${target.author}: ${reply.trim()}` : reply.trim(), target?.id);
    setReply(''); setTarget(null);
  };

  return (
    <Card style={p.mine ? { borderColor: c.primary, borderWidth: 2 } : undefined}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <P style={{ fontWeight: '700' }}>{p.author}</P>
        <Small>#{p.tag}</Small>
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
          <Input value={reply} onChangeText={setReply} placeholder={target ? 'Write your reply...' : 'Write a kind reply...'} multiline />
          <Btn kind="ghost" label="Reply anonymously" disabled={!reply.trim()} onPress={send} />
        </View>
      )}
    </Card>
  );
}

export default function Community() {
  const { c, user, forum, addPost } = useApp();
  const [board, setBoard] = useState('moms');
  const [text, setText] = useState('');
  const [tag, setTag] = useState('Feelings');
  const [filter, setFilter] = useState('All');
  const [crisis, setCrisis] = useState(false);
  const mine = forYouTags(user);

  const post = () => {
    const isCrisis = CRISIS.test(text);
    if (isCrisis) setCrisis(true);
    addPost(board, text.trim(), tag, isCrisis);
    setText('');
  };

  const shown = forum.filter((p: any) => p.board === board && (filter === 'All' || (filter === 'For you' ? mine.includes(p.tag) : p.tag === filter)));

  return (
    <Screen title="Community" sub="You are not alone. Post anonymously, react, reply and cheer each other on.">
      <Seg value={board} onChange={setBoard} options={[{ k: 'moms', t: '🫂 Moms' }, { k: 'clinicians', t: '👩‍⚕️ Ask a clinician' }]} />
      <Card>
        <Input value={text} onChangeText={setText} placeholder={board === 'moms' ? 'Share how you feel or ask for advice...' : 'Ask a nurse or doctor a question...'} multiline style={{ minHeight: 70, textAlignVertical: 'top' }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {TAGS.map((t) => <Chip key={t} label={t} selected={tag === t} onPress={() => setTag(t)} />)}
        </View>
        <Btn label="Post anonymously" onPress={post} disabled={!text.trim()} />
        <Small style={{ marginTop: 6 }}>{board === 'moms' ? 'Peer support is not medical advice. Be kind.' : 'Clinician answers are general guidance and are marked ✔. Do not post emergencies here. Call 911.'}</Small>
      </Card>

      {crisis && (
        <Card style={{ backgroundColor: c.yellowSoft, borderColor: c.yellow }}>
          <H>💛 We are here for you</H>
          <P>If you are thinking about harming yourself or your baby, please reach out right now.</P>
          <Btn label="Call or text 9-8-8" onPress={() => Linking.openURL('tel:988')} />
          <Btn kind="danger" label="Call 911" onPress={() => Linking.openURL('tel:911')} />
        </Card>
      )}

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
