import React, { useState } from 'react';
import { View, Linking } from 'react-native';
import { Text } from '../components/Emo';
import { useApp } from '../store';
import { SYMPTOMS, MOODS, label } from '../data';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Chip, Input, Screen } from '../components/UI';
import { Emergency } from '../components/Emergency';

const TREND = [{ k: 'better', t: '↓ Better' }, { k: 'same', t: '→ Same' }, { k: 'worse', t: '↑ Worse' }];
const GROUPS = [['Body', '🩺 Body'], ['Bleeding', '🩸 Bleeding'], ['Sick', '🤧 Sickness'], ['Mind', '💚 Mind']];

export default function CheckIn() {
  const app = useApp();
  const { c, user, day, checkIns, ackForMe } = app;
  const prev = checkIns[checkIns.length - 1];

  const [selected, setSelected] = useState<string[]>([]);
  const [mood, setMood] = useState<number | null>(null);
  const [sys, setSys] = useState('');
  const [dia, setDia] = useState('');
  const [trends, setTrends] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [showRed, setShowRed] = useState(false);

  const list = SYMPTOMS.filter((x) => !x.csOnly || user.birthType === 'csection');
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = () => {
    const bp = sys && dia ? { sys: parseInt(sys, 10), dia: parseInt(dia, 10) } : null;
    const r = app.submitCheckIn({ symptoms: selected, mood, bp, trends });
    setResult(r);
    if (r.level === 'red') setShowRed(true);
  };
  const reset = () => { setSelected([]); setMood(null); setSys(''); setDia(''); setTrends({}); setResult(null); };

  const handoff = result
    ? `Hello, I gave birth ${day} days ago (${user.birthLabel}). Right now I have: ${result.reasons.join('; ')}. ${user.pregnancyIssues?.length ? 'My history: ' + user.pregnancyIssues.join(', ') + '.' : ''}`
    : '';

  if (result) {
    const L = levelStyle(c, result.level);
    return (
      <Screen backTo="/" title="Check-in done">
        {result.pts > 0 && (
          <Card style={{ backgroundColor: c.primarySoft }}>
            <H>🔥 {result.streak}-day streak! +{result.pts} points</H>
            <P>{result.streak % 7 === 0 ? 'A full week! Bonus points earned.' : 'Come back tomorrow to keep it going.'}</P>
          </Card>
        )}
        <Card style={{ backgroundColor: L.bg, borderColor: L.fg }}>
          <H style={{ color: L.fg }}>{L.mark} {L.label}</H>
          {result.level === 'green' && <P>Everything you reported is common during recovery. Keep resting, drinking water and checking in.</P>}
          {result.level === 'yellow' && (
            <>
              <P>Let's get you some help. Please contact your provider today. We also sent this to your care team.</P>
              <Btn label="📞 Call Health811 (811)" onPress={() => Linking.openURL('tel:811')} />
            </>
          )}
          {result.level === 'red' && (
            <>
              <P>This needs emergency care now. Do not wait.</P>
              <Btn kind="danger" label="■ Call 911" onPress={() => Linking.openURL('tel:911')} />
              <Btn kind="ghost" label="Show what to say" onPress={() => setShowRed(true)} />
            </>
          )}
        </Card>
        {result.queueEntry && (
          <Card>
            <P>{ackForMe ? `✔ Care team viewed your report at ${ackForMe.ackTime}.` : '⏳ Sent to your care team. You will see a confirmation here and on your home screen once they have viewed it.'}</P>
          </Card>
        )}
        {result.changes.length > 0 && (
          <Card>
            <H>🔁 What changed since last time</H>
            {result.changes.map((ch: any, i: number) => (
              <P key={i} style={{ color: ch.tone === 'worse' ? c.red : ch.tone === 'better' ? c.green : c.text }}>{ch.arrow} {ch.text}</P>
            ))}
          </Card>
        )}
        <Btn kind="ghost" label="Start a new check-in" onPress={reset} />
        <Emergency visible={showRed} onClose={() => setShowRed(false)} handoff={handoff} crisis={selected.includes('selfharm')} />
      </Screen>
    );
  }

  return (
    <Screen backTo="/" title="How are you feeling today?" sub={`Day ${day} · ${user.birthLabel}. Tap anything that applies.`}>
      <Card>
        <H>💚 Mood</H>
        <View style={{ flexDirection: 'row' }}>
          {MOODS.map((m, i) => (
            <Text key={i} onPress={() => setMood(i + 1)} style={{ fontSize: 34, marginRight: 10, opacity: mood === null || mood === i + 1 ? 1 : 0.35 }}>{m}</Text>
          ))}
        </View>
      </Card>

      {GROUPS.map(([g, title]) => (
        <Card key={g}>
          <H>{title}</H>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {list.filter((x) => x.group === g).map((x) => (
              <Chip key={x.id} label={`${x.level === 'red' ? '■ ' : x.level === 'yellow' ? '▲ ' : ''}${x.label}`} selected={selected.includes(x.id)} onPress={() => toggle(x.id)}
                color={x.level === 'red' ? c.red : x.level === 'yellow' ? c.yellow : c.green} />
            ))}
          </View>
        </Card>
      ))}

      <Card>
        <H>❤️ Blood pressure (optional)</H>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Input value={sys} onChangeText={setSys} placeholder="Top" keyboardType="number-pad" style={{ width: 90, marginBottom: 0 }} />
          <Text style={{ fontSize: 22, marginHorizontal: 8, color: c.text }}>/</Text>
          <Input value={dia} onChangeText={setDia} placeholder="Bottom" keyboardType="number-pad" style={{ width: 90, marginBottom: 0 }} />
        </View>
      </Card>

      {prev && prev.symptoms.length > 0 && (
        <Card>
          <H>🔁 Since last time</H>
          {prev.symptoms.map((id: string) => (
            <View key={id} style={{ marginBottom: 8 }}>
              <P>{label(id)}</P>
              <View style={{ flexDirection: 'row', marginTop: 4 }}>
                {TREND.map((t) => <Chip key={t.k} label={t.t} selected={trends[id] === t.k} onPress={() => setTrends((x) => ({ ...x, [id]: t.k }))} />)}
              </View>
            </View>
          ))}
        </Card>
      )}

      <Btn label="Submit check-in" onPress={submit} disabled={mood === null} />
      <Small style={{ marginTop: 10, textAlign: 'center' }}>■ red = emergency · ▲ yellow = call a provider · green = common. This guides you to care. It does not diagnose. In an emergency always call 911.</Small>
    </Screen>
  );
}
