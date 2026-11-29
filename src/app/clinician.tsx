import React from 'react';
import { View, Text } from 'react-native';
import { useApp } from '../store';
import { RANK } from '../data';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Screen } from '../components/UI';

export default function Clinician() {
  const { c, queue, acknowledge, ledger } = useApp();
  const sorted = [...queue].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'new' ? -1 : 1;
    return RANK[b.level as 'green'] - RANK[a.level as 'green'];
  });
  return (
    <Screen backTo="/more" title="Care team view" sub="Only patients who reported a concern appear here, sorted by urgency. Fictional data.">
      {sorted.length === 0 && <P>No flagged patients.</P>}
      {sorted.map((q) => {
        const L = levelStyle(c, q.level);
        return (
          <Card key={q.id} style={{ borderColor: L.fg, borderWidth: 2, opacity: q.status === 'acknowledged' ? 0.7 : 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: L.fg, fontWeight: '800' }}>{L.mark} {q.level === 'red' ? 'URGENT' : 'Needs review'}</Text>
              <Small>{q.time}</Small>
            </View>
            <H style={{ marginTop: 4 }}>{q.patientName}</H>
            <Small>Day {q.day} · {q.deliveryLabel}</Small>
            <P style={{ marginTop: 6 }}>{q.reasons.join(' · ')}</P>
            {q.changes?.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Small style={{ fontWeight: '800' }}>WHAT CHANGED</Small>
                {q.changes.map((ch: any, i: number) => (
                  <P key={i} style={{ color: ch.tone === 'worse' ? c.red : ch.tone === 'better' ? c.green : c.text }}>{ch.arrow} {ch.text}</P>
                ))}
              </View>
            )}
            {q.status === 'new' ? <Btn kind="good" label="Acknowledge and reply" onPress={() => acknowledge(q.id)} /> : <P style={{ color: c.green, marginTop: 8 }}>✔ Acknowledged at {q.ackTime}</P>}
          </Card>
        );
      })}
      <Card>
        <H>🔐 Trust Ledger</H>
        <Small style={{ marginBottom: 6 }}>Every action is logged so the patient sees that someone responded.</Small>
        {ledger.length === 0 ? <P>No actions yet.</P> : ledger.map((l: any) => <P key={l.id}>• {l.text}</P>)}
      </Card>
    </Screen>
  );
}
