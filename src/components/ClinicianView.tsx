import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { Text } from './Emo';
import { useApp } from '../store';
import { DEMO_PATIENTS } from '../clinicianDemo';
import { MOODS, RANK } from '../data';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Chip, Input, Seg, Screen } from './UI';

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

export function ClinicianView({ backTo, onExit }: { backTo?: string; onExit?: () => void }) {
  const { c, queue, acknowledge, ledger, logLedger, questions, answerQuestion, user, checkIns, medLog, day, streak, bpLog } = useApp();
  const [tab, setTab] = useState('overview');
  const [openId, setOpenId] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});
  const [sentTo, setSentTo] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const open = questions.filter((q: any) => q.status === 'sent').length;
  // the person using the app appears in the roster with her real data
  const mine = user ? (() => {
    const last = checkIns[checkIns.length - 1];
    const flagged = queue.find((q: any) => q.profileId === user.id && q.status === 'new');
    const lvl = (flagged?.level || last?.level || 'green') as 'green' | 'yellow' | 'red';
    return [{
      id: 'me', name: `${user.name} (you, live data)`, day, delivery: user.birthLabel || '', level: lvl,
      summary: last ? (flagged ? flagged.reasons.join(' · ') : 'Latest check-in looks typical') : 'No check-ins yet. Do a check-in in the app and it shows here.',
      lastCheckIn: last ? `day ${last.day}` : 'none yet', moods: checkIns.map((x: any) => x.mood),
      bp: [...checkIns.filter((x: any) => x.bp).map((x: any) => ({ d: x.day, v: `${x.bp.sys}/${x.bp.dia}` })), ...bpLog.map((x: any) => ({ d: x.day, v: `${x.sys}/${x.dia}` }))].sort((a, b) => a.d - b.d).map((x) => x.v).slice(-8),
      meds: (user.meds || []).length ? (user.meds || []).map((m: any) => m.name).join(', ') + `: ${medLog.length} doses logged` : 'No medicines tracked',
      bleeding: 'See bleeding tracker', streak, history: checkIns.slice(-4).map((x: any) => `Day ${x.day}: ${x.level === 'green' ? 'no concerns' : x.level === 'red' ? 'urgent symptoms' : 'needs review'}`),
    }];
  })() : [];
  const roster = [...mine, ...DEMO_PATIENTS].sort((a: any, b: any) => RANK[b.level as 'green'] - RANK[a.level as 'green']);
  const sorted = [...queue].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'new' ? -1 : 1;
    return RANK[b.level as 'green'] - RANK[a.level as 'green'];
  });
  return (
    <Screen backTo={backTo} title="Care team view" sub="See everyone you look after, with the ones who need you first. Fictional data for the demo.">
      {onExit && <Btn kind="ghost" label="← Exit clinician demo" onPress={onExit} />}
      <Seg value={tab} onChange={setTab} options={[{ k: 'overview', t: '👥 Patients' }, { k: 'checkins', t: `🚩 Flagged (${queue.filter((q: any) => q.status === 'new').length})` }, { k: 'questions', t: `🔒 Anonymous (${open})` }]} />
      {tab === 'overview' && (
        <>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
            {(['red', 'yellow', 'green'] as const).map((lv) => {
              const L = levelStyle(c, lv);
              return (
                <View key={lv} style={{ flex: 1, backgroundColor: L.bg, borderRadius: 18, padding: 10, alignItems: 'center' }}>
                  <Text style={{ fontFamily: 'Nunito_800ExtraBold', fontSize: 24, color: L.fg }}>{roster.filter((p) => p.level === lv).length}</Text>
                  <Small style={{ color: L.fg, textAlign: 'center' }}>{lv === 'red' ? 'Urgent' : lv === 'yellow' ? 'Needs review' : 'Doing well'}</Small>
                </View>
              );
            })}
          </View>
          <Small style={{ marginBottom: 8 }}>Tap a patient to see her trends. Patients who have not checked in for 3+ days are marked so nobody is missed.</Small>
          {roster.map((p) => {
            const L = levelStyle(c, p.level);
            const isOpen = openId === p.id;
            return (
              <Card key={p.id} style={{ borderColor: p.level === 'green' ? c.border : L.fg, borderWidth: p.level === 'green' ? 1 : 2 }}>
                <Pressable onPress={() => setOpenId(isOpen ? null : p.id)}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <H style={{ flex: 1 }}>{p.name}</H>
                    <Text style={{ color: L.fg, fontFamily: 'Nunito_800ExtraBold' }}>{L.mark} {L.label}</Text>
                  </View>
                  <Small>Day {p.day} · {p.delivery} · last check-in {p.lastCheckIn}{p.streak === 0 ? ' · ⚠ no recent check-ins' : ''}</Small>
                  <P style={{ marginTop: 4 }}>{p.summary}</P>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                    <Small style={{ marginRight: 6 }}>Mood</Small>
                    {p.moods.slice(-7).map((m: number, i: number) => <Text key={i} style={{ fontSize: 16, marginRight: 3 }}>{MOODS[m]}</Text>)}
                  </View>
                </Pressable>
                {isOpen && (
                  <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: c.border, paddingTop: 10 }}>
                    <Small style={{ fontWeight: '800' }}>BLOOD PRESSURE</Small>
                    <P>{p.bp.length ? p.bp.join('  →  ') : 'No readings shared'}</P>
                    <Small style={{ fontWeight: '800', marginTop: 6 }}>MEDICINES</Small>
                    <P>{p.meds}</P>
                    <Small style={{ fontWeight: '800', marginTop: 6 }}>BLEEDING</Small>
                    <P>{p.bleeding}</P>
                    <Small style={{ fontWeight: '800', marginTop: 6 }}>TIMELINE</Small>
                    {p.history.map((h: string, i: number) => <P key={i}>• {h}</P>)}
                    <Small style={{ marginTop: 6 }}>Shown only because this patient chose to share her trackers with her care team.</Small>
                    {sentTo[p.id] ? <P style={{ color: c.green, marginTop: 8 }}>✔ Sent: “{sentTo[p.id]}”</P> : (
                      <View style={{ marginTop: 8 }}>
                        <Small style={{ fontWeight: '800' }}>SEND A MESSAGE</Small>
                        {REPLIES.map((r) => <Chip key={r} label={r} selected={msg[p.id] === r} onPress={() => setMsg((x) => ({ ...x, [p.id]: r }))} />)}
                        <Btn kind="good" label="Send message" disabled={!msg[p.id]} onPress={() => { setSentTo((x) => ({ ...x, [p.id]: msg[p.id] })); logLedger(`${p.name}: message sent by care team`); }} />
                      </View>
                    )}
                  </View>
                )}
              </Card>
            );
          })}
        </>
      )}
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
