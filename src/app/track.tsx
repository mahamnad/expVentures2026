import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../store';
import { FLOWS, CLOTS, BLEED_COLORS, bleedingStageNote, MOODS, label } from '../data';
import { MED_CATALOG } from '../content';
import { medStatus, adherence, medWhy } from '../logic';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Chip, Seg, Screen } from '../components/UI';
import { Emergency } from '../components/Emergency';

function BleedingTab() {
  const { c, day, bleeding, logBleeding, user } = useApp();
  const [flow, setFlow] = useState('');
  const [clots, setClots] = useState('none');
  const [color, setColor] = useState('red');
  const [res, setRes] = useState<any>(null);
  const [showRed, setShowRed] = useState(false);

  const from = Math.max(1, day - 13);
  const days = Array.from({ length: day - from + 1 }, (_, i) => from + i);
  const shade = (rank: number) => (rank <= 0 ? c.primarySoft : rank <= 2 ? c.yellowSoft : rank === 3 ? c.yellow : c.red);
  const today = bleeding.find((b: any) => b.day === day);

  const save = () => {
    const r = logBleeding({ flow, clots, color });
    setRes(r);
    if (r.level === 'red') setShowRed(true);
  };
  const handoff = `Hello, I gave birth ${day} days ago (${user.birthLabel}). I am soaking a pad in an hour or less. ${user.pregnancyIssues?.length ? 'My history: ' + user.pregnancyIssues.join(', ') + '.' : ''}`;

  return (
    <>
      <Card>
        <H>🩸 Bleeding & period tracker</H>
        <P>{bleedingStageNote(day)}</P>
        <Small style={{ marginTop: 6 }}>Bleeding after birth (lochia) looks very different from a regular period. Logging it shows what is typical and what to report.</Small>
      </Card>

      <Card>
        <H>Last {days.length} days</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {days.map((d) => {
            const b = bleeding.find((x: any) => x.day === d);
            const f = b ? FLOWS.find((x) => x.k === b.flow) : null;
            return (
              <View key={d} style={{ alignItems: 'center', marginRight: 8, marginBottom: 8 }}>
                <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: b ? shade(b.flowRank) : c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: b && b.flowRank >= 3 ? '#fff' : c.text, fontSize: 16 }}>{f ? f.mark : ''}</Text>
                </View>
                <Small>D{d}</Small>
              </View>
            );
          })}
        </View>
        <Small>○ spotting · ◔ light · ◑ medium · ◕ heavy · ● soaking a pad/hr</Small>
      </Card>

      <Card>
        <H>Log today (day {day}){today ? ' ✓' : ''}</H>
        <P style={{ marginBottom: 4 }}>How heavy is your bleeding?</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {FLOWS.map((f) => <Chip key={f.k} label={`${f.mark} ${f.t}`} selected={flow === f.k} onPress={() => setFlow(f.k)} color={f.rank >= 5 ? c.red : c.primary} />)}
        </View>
        <P style={{ marginBottom: 4 }}>Clots?</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {CLOTS.map((f) => <Chip key={f.k} label={f.t} selected={clots === f.k} onPress={() => setClots(f.k)} />)}
        </View>
        <P style={{ marginBottom: 4 }}>Colour?</P>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {BLEED_COLORS.map((f) => <Chip key={f.k} label={f.t} selected={color === f.k} onPress={() => setColor(f.k)} />)}
        </View>
        <Btn label="Save bleeding log" onPress={save} disabled={!flow} />
      </Card>

      {res && (() => {
        const L = levelStyle(c, res.level);
        return (
          <Card style={{ backgroundColor: L.bg, borderColor: L.fg }}>
            <H style={{ color: L.fg }}>{L.mark} {L.label}</H>
            <P>{res.text}</P>
            {res.queueEntry && <Small style={{ marginTop: 6 }}>Sent to your care team queue.</Small>}
          </Card>
        );
      })()}
      <Emergency visible={showRed} onClose={() => setShowRed(false)} handoff={handoff} />
    </>
  );
}

function MedsTab() {
  const { c, user, day, medLog, logMed, unlogMed, addMed } = useApp();
  const [adding, setAdding] = useState(false);
  const available = MED_CATALOG.filter((m) => !user.meds.some((x: any) => x.name === m.name));
  return (
    <>
      <Card>
        <H>💊 Pills & injections</H>
        <P>Log each dose so you and your doctor can see exactly when you last took it.</P>
      </Card>
      {user.meds.length === 0 && <P style={{ marginBottom: 10 }}>No medications added yet.</P>}
      {user.meds.map((m: any) => {
        const s = medStatus(m, medLog, day);
        const a = adherence(m, medLog, day);
        return (
          <Card key={m.id} style={s.missed >= 2 ? { borderColor: c.yellow, borderWidth: 2 } : {}}>
            <H>{m.kind === 'injection' ? '💉' : '💊'} {m.name}</H>
            <P>Last taken: {s.lastText}{s.takenToday && s.lastTime ? ` at ${s.lastTime}` : ''}</P>
            {a != null && <Small>Past 7 days: {a}% of doses logged</Small>}
            {s.missed >= 2 && (
              <View style={{ backgroundColor: c.yellowSoft, borderRadius: 10, padding: 10, marginTop: 8 }}>
                <P style={{ fontWeight: '700', color: c.yellow }}>▲ Not logged for {s.missed} days</P>
                <P>{medWhy(m.cat)}</P>
              </View>
            )}
            {s.takenToday ? <Btn kind="ghost" label="✔ Taken today (tap to undo)" onPress={() => unlogMed(m.id)} /> : <Btn kind="good" label="Mark as taken now" onPress={() => logMed(m.id)} />}
          </Card>
        );
      })}
      <Btn kind="ghost" label={adding ? 'Close' : '+ Add a medication'} onPress={() => setAdding(!adding)} />
      {adding && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
          {available.map((m) => <Chip key={m.name} label={m.name} onPress={() => { addMed(m); }} />)}
        </View>
      )}
    </>
  );
}

function MoodTab() {
  const { c, checkIns } = useApp();
  const router = useRouter();
  const list = [...checkIns].reverse().slice(0, 8);
  return (
    <>
      <Card>
        <H>📝 Mood & sickness log</H>
        <P>Track your mood and any symptoms or sickness (cold, fever, nausea). Every daily check-in keeps your streak going.</P>
        <Btn label="Open today's check-in" onPress={() => router.push('/checkin' as any)} />
      </Card>
      <H>Recent check-ins</H>
      {list.length === 0 && <P>No check-ins yet.</P>}
      {list.map((ci: any) => {
        const L = levelStyle(c, ci.level);
        return (
          <Card key={ci.id}>
            <P style={{ fontWeight: '700' }}>Day {ci.day} · {MOODS[ci.mood - 1]} · <Text style={{ color: L.fg }}>{L.mark} {L.label}</Text></P>
            <Small>{ci.symptoms.length ? ci.symptoms.map(label).join(', ') : 'No symptoms'}{ci.bp ? ` · BP ${ci.bp.sys}/${ci.bp.dia}` : ''}</Small>
          </Card>
        );
      })}
    </>
  );
}

export default function Track() {
  const [tab, setTab] = useState('bleed');
  const router = useRouter();
  return (
    <Screen title="Trackers" sub="Everything you log builds your personal health picture.">
      <Seg value={tab} onChange={setTab} options={[{ k: 'bleed', t: '🩸 Bleeding' }, { k: 'meds', t: '💊 Meds' }, { k: 'mood', t: '😊 Mood' }]} />
      {tab === 'bleed' && <BleedingTab />}
      {tab === 'meds' && <MedsTab />}
      {tab === 'mood' && <MoodTab />}
      <Btn kind="ghost" label="📊 See my look-back insights" onPress={() => router.push('/summary' as any)} />
    </Screen>
  );
}
