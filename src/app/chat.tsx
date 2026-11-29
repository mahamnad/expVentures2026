import React, { useRef, useState } from 'react';
import { View, Linking } from 'react-native';
import { Text } from '../components/Emo';
import { useApp } from '../store';
import { botReply } from '../logic';
import { CLINICIANS } from '../content';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Chip, Input, Seg, Screen } from '../components/UI';
import { AskAnon } from '../components/AskAnon';

const SUGGEST = ['Is my bleeding normal?', 'Why am I so tired?', 'Did I miss a pill?', 'I feel really low', 'What should I expect this week?'];

function Bot() {
  const app = useApp();
  const { c, user } = app;
  const [msgs, setMsgs] = useState<any[]>([
    { from: 'bot', level: 'green', text: `Hi ${user.name}, I'm your care bot. I use what you've logged, like your bleeding, mood and medications, to answer. I'm not a doctor, and for emergencies call 911.` },
  ]);
  const [text, setText] = useState('');
  const send = (t: string) => {
    if (!t.trim()) return;
    const ctx = { user, day: app.day, week: app.week, bleeding: app.bleeding, medLog: app.medLog, checkIns: app.checkIns, insights: app.insights };
    const r = botReply(t, ctx);
    setMsgs((m) => [...m, { from: 'me', text: t }, { from: 'bot', ...r }]);
    setText('');
  };
  return (
    <>
      {msgs.map((m, i) => {
        const L = m.from === 'bot' ? levelStyle(c, m.level) : null;
        return (
          <View key={i} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '88%', marginBottom: 10 }}>
            <View style={{ backgroundColor: m.from === 'me' ? c.primary : L!.bg, borderRadius: 16, padding: 12, borderWidth: m.from === 'bot' ? 1 : 0, borderColor: L?.fg }}>
              {m.from === 'bot' && m.level !== 'green' && <Text style={{ color: L!.fg, fontWeight: '800', marginBottom: 4 }}>{L!.mark} {L!.label}</Text>}
              <P style={{ color: m.from === 'me' ? c.onPrimary : c.text }}>{m.text}</P>
              {m.from === 'bot' && m.level === 'red' && <Btn kind="danger" label="■ Call 911" onPress={() => Linking.openURL('tel:911')} />}
            </View>
          </View>
        );
      })}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 }}>
        {SUGGEST.map((s) => <Chip key={s} label={s} onPress={() => send(s)} />)}
      </View>
      <Input value={text} onChangeText={setText} placeholder="Ask about symptoms, meds, feeding..." onSubmitEditing={() => send(text)} />
      <Btn label="Send" onPress={() => send(text)} disabled={!text.trim()} />
    </>
  );
}

function Doctors() {
  const app = useApp();
  const { c, user } = app;
  const [active, setActive] = useState<any>(null);
  const [share, setShare] = useState(true);
  const [text, setText] = useState('');
  const [threads, setThreads] = useState<Record<string, any[]>>({});
  const [booked, setBooked] = useState<string[]>([]);

  const send = () => {
    if (!text.trim()) return;
    const id = active.id;
    const mine = { from: 'me', text };
    setThreads((t) => ({ ...t, [id]: [...(t[id] || []), mine] }));
    setText('');
    app.logLedger(`${user.name} messaged ${active.name}${share ? ' (trackers shared)' : ''}`);
    setTimeout(() => {
      const reply = {
        from: 'doc',
        text: `Thanks ${user.name}. I've read your message${share ? ' and your shared trackers' : ''}. ${active.id === 'd3' ? 'Please know you are not alone. ' : ''}A member of the team will follow up within 30 minutes. If this becomes urgent, call 911.`,
      };
      setThreads((t) => ({ ...t, [id]: [...(t[id] || []), reply] }));
    }, 1200);
  };

  if (active) {
    return (
      <>
        <Btn kind="ghost" label="← All clinicians" onPress={() => setActive(null)} />
        <H style={{ marginTop: 10 }}>{active.name}</H>
        <Small style={{ marginBottom: 8 }}>{active.role} · {active.status}</Small>
        <Chip label="Share my trackers and insights with this clinician" selected={share} onPress={() => setShare(!share)} />
        {(threads[active.id] || []).map((m, i) => (
          <View key={i} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '88%', marginBottom: 8, backgroundColor: m.from === 'me' ? c.primary : c.primarySoft, borderRadius: 16, padding: 12 }}>
            <P style={{ color: m.from === 'me' ? c.onPrimary : c.text }}>{m.text}</P>
          </View>
        ))}
        <Input value={text} onChangeText={setText} placeholder="Write a message..." multiline />
        <Btn label="Send" onPress={send} disabled={!text.trim()} />
      </>
    );
  }

  return (
    <>
      <Card><P>Message or book a virtual visit with a clinician. Your shared trackers help them see what you have been through without you having to remember it all.</P></Card>
      {CLINICIANS.map((d) => (
        <Card key={d.id}>
          <H>{d.name}</H>
          <Small>{d.role}</Small>
          <P style={{ color: d.status.startsWith('Online') ? c.green : c.text, marginTop: 4 }}>● {d.status}</P>
          <View style={{ flexDirection: 'row' }}>
            <Btn style={{ flex: 1, marginRight: 8 }} label="💬 Message" onPress={() => setActive(d)} />
            <Btn kind="ghost" style={{ flex: 1 }} label={booked.includes(d.id) ? '✔ Booked' : `📅 ${d.slot}`} onPress={() => { if (!booked.includes(d.id)) { setBooked((b) => [...b, d.id]); app.logLedger(`${user.name} booked a virtual visit with ${d.name} (${d.slot})`); } }} />
          </View>
        </Card>
      ))}
      <Small>Fictional clinicians for the prototype. Real clinicians would be connected through your hospital or clinic.</Small>
    </>
  );
}

export default function Chat() {
  const [tab, setTab] = useState('bot');
  return (
    <Screen title="Get support" sub="Ask the care bot, message a clinician, or ask anonymously.">
      <Seg value={tab} onChange={setTab} options={[{ k: 'bot', t: '🤖 Bot' }, { k: 'doc', t: '👩‍⚕️ Clinicians' }, { k: 'anon', t: '🔒 Anonymous' }]} />
      <View style={{ display: tab === 'bot' ? 'flex' : 'none' }}><Bot /></View>
      <View style={{ display: tab === 'doc' ? 'flex' : 'none' }}><Doctors /></View>
      <View style={{ display: tab === 'anon' ? 'flex' : 'none' }}><AskAnon /></View>
    </Screen>
  );
}
