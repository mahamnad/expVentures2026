import React, { useState } from 'react';
import { View, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from './Emo';
import { useApp } from '../store';
import { askBot, AI_ENABLED, KB_INFO } from '../ai';
import { levelStyle } from '../theme';
import { Roo } from './Roo';
import { Card, H, P, Small, Btn, Chip, Input } from './UI';

const SUGGEST = ['What are the urgent warning signs?', 'How long does bleeding last?', 'Baby blues vs postpartum depression', 'When are postpartum checkups?', 'C-section recovery'];

// Roo-bot: a guarded, source-only search (with optional AI summaries). `compact` is the small version on the dashboard.
export function RooBot({ compact = false }: { compact?: boolean }) {
  const { c, user, botMsgs: msgs, setBotMsgs, setChatTab } = useApp();
  const router = useRouter();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const rooName = user?.rooName || 'Roo';

  const send = async (t: string) => {
    if (!t.trim() || busy) return;
    setBotMsgs((m: any[]) => [...m, { from: 'me', text: t }]);
    setText(''); setBusy(true);
    const r = await askBot(t);
    setBotMsgs((m: any[]) => [...m, { from: 'bot', r }]);
    setBusy(false);
  };

  const act = (a: string) => {
    if (a === 'call988') Linking.openURL('tel:988');
    else if (a === 'call911') Linking.openURL('tel:911');
    else if (a === 'call811') Linking.openURL('tel:811');
    else if (a === 'community') router.navigate('/community' as any);
    else if (a === 'clinician') { setChatTab('anon'); router.navigate('/chat' as any); }
  };
  const ACTION: Record<string, { label: string; kind: string }> = {
    call988: { label: 'Call or text 9-8-8', kind: 'primary' }, call911: { label: 'Call 911', kind: 'danger' }, call811: { label: 'Call 811 (nurse advice)', kind: 'ghost' },
    community: { label: 'Go to Community', kind: 'ghost' }, clinician: { label: 'Ask a clinician anonymously', kind: 'ghost' },
  };

  // on the dashboard only the latest question and answer are shown
  const shown = compact ? msgs.slice(-2) : msgs;

  return (
    <>
      {compact ? (
        <Card style={{ backgroundColor: c.primarySoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Roo size={44} bg={false} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <H style={{ marginBottom: 0 }}>Ask Roo-bot</H>
              <Small>{rooName}'s AI-powered search of trusted health sources</Small>
            </View>
          </View>
        </Card>
      ) : (
        <Card style={{ backgroundColor: c.primarySoft }}>
          <H>🤖 Roo-bot: AI-powered search, not a person</H>
          <P>Roo-bot searches a short list of trusted health sources{AI_ENABLED ? ' and uses AI to summarize them' : ''}. It shares general facts only. It can make mistakes, and it is not medical advice.</P>
          <Small style={{ marginTop: 6 }}>It can't diagnose, advise on medicines, or give personal or relationship advice. For those, use the Community tab or talk to a professional. In an emergency, call 911.</Small>
          {!KB_INFO.reviewed && <Small style={{ marginTop: 6, color: c.yellow }}>Prototype: source summaries are awaiting clinician review.</Small>}
        </Card>
      )}

      {shown.map((m: any, i: number) => {
        if (m.from === 'me') {
          return (
            <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '88%', marginBottom: 10, backgroundColor: c.primary, borderRadius: 18, padding: 12 }}>
              <P style={{ color: c.onPrimary }}>{m.text}</P>
            </View>
          );
        }
        const r = m.r;
        const L = r.result === 'crisis' ? levelStyle(c, 'yellow') : r.result === 'urgent' ? levelStyle(c, 'red') : null;
        return (
          <View key={i} style={{ maxWidth: '96%', marginBottom: 12, backgroundColor: L ? L.bg : c.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: L ? L.fg : c.border }}>
            {!!r.title && <H style={{ color: L?.fg }}>{r.title}</H>}
            <P>{r.text}</P>
            {r.result === 'answer' && <Small style={{ marginTop: 6 }}>🤖 Summary written by AI from the sources below. It may contain errors, so please check the source.</Small>}
            {r.result === 'search' && <Small style={{ marginTop: 6 }}>Shown as written in the source.</Small>}
            {r.sources.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Small style={{ fontWeight: '800' }}>{r.result === 'redirect' || r.result === 'crisis' || r.result === 'urgent' ? 'General information' : 'Sources'}</Small>
                {r.sources.map((s: any) => (
                  <Text key={s.id} onPress={() => Linking.openURL(s.url)} style={{ color: c.primary, fontWeight: '700', marginTop: 4, textDecorationLine: 'underline' }}>
                    🔗 {s.title} · {s.source}
                  </Text>
                ))}
              </View>
            )}
            {r.actions.map((a: string) => <Btn key={a} kind={ACTION[a].kind} label={ACTION[a].label} onPress={() => act(a)} />)}
          </View>
        );
      })}
      {busy && <Small style={{ marginBottom: 10 }}>Searching trusted sources...</Small>}

      {(!compact || msgs.length === 0) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 }}>
          {(compact ? SUGGEST.slice(0, 3) : SUGGEST).map((s) => <Chip key={s} label={s} onPress={() => send(s)} />)}
        </View>
      )}
      <Input value={text} onChangeText={setText} placeholder="Ask for facts, e.g. how long does bleeding last" maxLength={300} onSubmitEditing={() => send(text)} />
      <Btn label="Ask Roo-bot" onPress={() => send(text)} disabled={!text.trim() || busy} />
      {compact && (
        <>
          <Small style={{ marginTop: 8 }}>AI-powered search, not a person or a doctor. General facts only, not medical advice. In an emergency, call 911.</Small>
          {msgs.length > 0 && <Btn kind="ghost" label="Open full chat" onPress={() => { setChatTab('bot'); router.navigate('/chat' as any); }} />}
        </>
      )}
    </>
  );
}
