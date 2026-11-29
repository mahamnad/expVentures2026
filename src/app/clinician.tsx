import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../components/Emo';
import { useApp } from '../store';
import { RANK } from '../data';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Chip, Input, Seg, Screen } from '../components/UI';

const REPLIES = [
  "Please come in today. We'll call to arrange a time.",
  'We would like to speak with you by phone within the hour.',
  'Thank you for telling us. A nurse will call you tomorrow morning.',
  'Thanks for the update. Nothing here worries us. Keep checking in.',
];
const ANSWER_STARTERS = [
  "Thank you for asking. This is very common, and you're not alone. Please book a visit with your care team so we can take a look.",
  'Thank you for asking. Based on what you shared, please call your care team today so we can look at this more closely.',
  'Thank you for trusting us with this. It can be treated, and help is available. If you ever feel unsafe, call or text 9-8-8 or call 911.',
];
const ANSWERED_BY = 'Postpartum nurse (demo)';

export default function Clinician() {
  const { c, queue, acknowledge, ledger, questions, answerQuestion } = useApp();
  const [tab, setTab] = useState('checkins');
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const open = questions.filter((q: any) => q.status === 'sent').length;
  const sorted = [...queue].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'new' ? -1 : 1;
    return RANK[b.level as 'green'] - RANK[a.level as 'green'];
  });
  return (
    <Screen backTo="/more" title="Care team view" sub="Only patients who reported a concern appear here, sorted by urgency. Fictional data.">
      <Seg value={tab} onChange={setTab} options={[{ k: 'checkins', t: '🚩 Flagged' }, { k: 'questions', t: `🔒 Anonymous (${open})` }]} />
      {tab === 'questions' && (
        <>
          <Small style={{ marginBottom: 8 }}>These moms are anonymous: you only see the question and any background she chose to share.</Small>
          {questions.length === 0 && <P>No anonymous questions yet. Send one from the Ask tab, then come back here to answer it.</P>}
          {questions.map((q: any) => (
            <Card key={q.id}>
              <Small>{q.category} · {q.when} · {q.publish ? 'OK to share answer' : 'Private answer'}</Small>
              <P style={{ marginVertical: 4 }}>{q.text}</P>
              {q.context && <Small>Background shared: {q.context}</Small>}
              {q.status === 'sent' ? (
                <View style={{ marginTop: 6 }}>
                  {ANSWER_STARTERS.map((a) => <Chip key={a} label={a} onPress={() => setAnswers((x) => ({ ...x, [q.id]: a }))} />)}
                  <Input value={answers[q.id] || ''} onChangeText={(t: string) => setAnswers((x) => ({ ...x, [q.id]: t }))} placeholder="Write an answer, or tap a starter above" multiline />
                  <Btn kind="good" label="Send answer" disabled={!(answers[q.id] || '').trim()} onPress={() => answerQuestion(q.id, answers[q.id].trim(), ANSWERED_BY)} />
                </View>
              ) : <P style={{ color: c.green, marginTop: 6 }}>✔ Answered</P>}
            </Card>
          ))}
        </>
      )}
      {tab === 'checkins' && sorted.length === 0 && <P>No flagged patients.</P>}
      {tab === 'checkins' && sorted.map((q) => {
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
            {q.status === 'new' ? (
              <View style={{ marginTop: 8 }}>
                {REPLIES.map((r) => <Chip key={r} label={r} selected={picked[q.id] === r} onPress={() => setPicked((p) => ({ ...p, [q.id]: r }))} />)}
                <Btn kind="good" label="Send reply and mark reviewed" disabled={!picked[q.id]} onPress={() => acknowledge(q.id, picked[q.id])} />
              </View>
            ) : <P style={{ color: c.green, marginTop: 8 }}>✔ Acknowledged at {q.ackTime}: “{q.ackReply}”</P>}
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
