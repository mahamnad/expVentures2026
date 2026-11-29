import React, { useState } from 'react';
import { View } from 'react-native';
import { fmtTime, parseTime, scheduleReminders, cancelReminders, type Reminder } from '../reminders';
import { Text } from '../components/Emo';
import { useRouter } from 'expo-router';
import { useApp } from '../store';
import { FLOWS, CLOTS, BLEED_COLORS, bleedingStageNote, MOODS, label } from '../data';
import { MED_CATALOG } from '../content';
import { medStatus, adherence, medWhy } from '../logic';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Chip, Seg, Screen, Input } from '../components/UI';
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

const PRESETS: { t: string; r: Reminder }[] = [
  { t: 'Morning · 8:00 AM', r: { h: 8, m: 0 } },
  { t: 'Midday · 12:00 PM', r: { h: 12, m: 0 } },
  { t: 'Evening · 6:00 PM', r: { h: 18, m: 0 } },
  { t: 'Bedtime · 9:00 PM', r: { h: 21, m: 0 } },
];
const same = (a: Reminder, b: Reminder) => a.h === b.h && a.m === b.m;

// Choose reminder times (presets plus any custom time) for a medicine
function TimePicker({ value, onChange }: { value: Reminder[]; onChange: (v: Reminder[]) => void }) {
  const [custom, setCustom] = useState('');
  const [bad, setBad] = useState(false);
  const toggle = (r: Reminder) => onChange(value.some((x) => same(x, r)) ? value.filter((x) => !same(x, r)) : [...value, r].sort((a, b) => a.h * 60 + a.m - (b.h * 60 + b.m)));
  const addCustom = () => {
    const r = parseTime(custom);
    if (!r) { setBad(true); return; }
    setBad(false); setCustom('');
    if (!value.some((x) => same(x, r))) toggle(r);
  };
  const extra = value.filter((r) => !PRESETS.some((p) => same(p.r, r)));
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {PRESETS.map((p) => <Chip key={p.t} label={p.t} selected={value.some((x) => same(x, p.r))} onPress={() => toggle(p.r)} />)}
        {extra.map((r) => <Chip key={fmtTime(r)} label={fmtTime(r)} selected onPress={() => toggle(r)} />)}
      </View>
      <Input value={custom} onChangeText={(t: string) => { setCustom(t); setBad(false); }} placeholder="Another time, e.g. 7:30 am or 14:15" onSubmitEditing={addCustom} />
      {bad && <Small style={{ color: '#B3261E', marginBottom: 6 }}>Try a time like 7:30 am or 19:45.</Small>}
      <Btn kind="ghost" label="+ Add this time" onPress={addCustom} disabled={!custom.trim()} />
    </View>
  );
}

function MedsTab() {
  const { c, user, day, medLog, logMed, unlogMed, addMed, updateMed, removeMed } = useApp();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [kind, setKind] = useState('pill');
  const [times, setTimes] = useState<Reminder[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [editTimes, setEditTimes] = useState<Reminder[]>([]);
  const available = MED_CATALOG.filter((m) => !user.meds.some((x: any) => x.name === m.name));

  const saveNew = async () => {
    const id = 'm' + Date.now();
    const ids = await scheduleReminders(name.trim(), times);
    addMed({ id, name: name.trim(), kind, cat: 'custom', note: note.trim(), reminders: times, notifIds: ids });
    setName(''); setNote(''); setTimes([]); setKind('pill'); setAdding(false);
  };
  const saveTimes = async (m: any) => {
    await cancelReminders(m.notifIds);
    const ids = await scheduleReminders(m.name, editTimes);
    updateMed(m.id, { reminders: editTimes, notifIds: ids });
    setEditing(null);
  };
  const remove = async (m: any) => { await cancelReminders(m.notifIds); removeMed(m.id); };

  return (
    <>
      <Card>
        <H>💊 Pills & injections</H>
        <P>Add the medicines you take, set a daily reminder, and log each dose so you and your doctor can see when you last took it.</P>
      </Card>
      {user.meds.length === 0 && <P style={{ marginBottom: 10 }}>No medications added yet.</P>}
      {user.meds.map((m: any) => {
        const s = medStatus(m, medLog, day);
        const a = adherence(m, medLog, day);
        const rem: Reminder[] = m.reminders || [];
        return (
          <Card key={m.id} style={s.missed >= 2 ? { borderColor: c.yellow, borderWidth: 2 } : {}}>
            <H>{m.kind === 'injection' ? '💉' : '💊'} {m.name}</H>
            {!!m.note && <Small style={{ marginBottom: 4 }}>{m.note}</Small>}
            <P>Last taken: {s.lastText}{s.takenToday && s.lastTime ? ` at ${s.lastTime}` : ''}</P>
            <P style={{ color: c.muted }}>{rem.length ? `🕐 Reminds you at ${rem.map(fmtTime).join(', ')}` : '🕐 No reminder set'}</P>
            {a != null && <Small>Past 7 days: {a}% of doses logged</Small>}
            {s.missed >= 2 && (
              <View style={{ backgroundColor: c.yellowSoft, borderRadius: 10, padding: 10, marginTop: 8 }}>
                <P style={{ fontWeight: '700', color: c.yellow }}>▲ Not logged for {s.missed} days</P>
                <P>{medWhy(m.cat)}</P>
              </View>
            )}
            {s.takenToday ? <Btn kind="ghost" label="✔ Taken today (tap to undo)" onPress={() => unlogMed(m.id)} /> : <Btn kind="good" label="Mark as taken now" onPress={() => logMed(m.id)} />}
            {editing === m.id ? (
              <View style={{ marginTop: 8 }}>
                <TimePicker value={editTimes} onChange={setEditTimes} />
                <Btn label="Save reminders" onPress={() => saveTimes(m)} />
                <Btn kind="ghost" label="Cancel" onPress={() => setEditing(null)} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row' }}>
                <Btn kind="ghost" style={{ flex: 1, marginRight: 8 }} label="Reminder times" onPress={() => { setEditing(m.id); setEditTimes(rem); }} />
                <Btn kind="ghost" style={{ flex: 1 }} label="Remove" onPress={() => remove(m)} />
              </View>
            )}
          </Card>
        );
      })}
      <Btn kind="ghost" label={adding ? 'Close' : '+ Add a medication'} onPress={() => setAdding(!adding)} />
      {adding && (
        <Card style={{ marginTop: 8 }}>
          <H>Add your own</H>
          <Input value={name} onChangeText={setName} placeholder="Medication name, as written on your label" />
          <Input value={note} onChangeText={setNote} placeholder="Notes for yourself (optional), e.g. with food" />
          <P style={{ marginBottom: 6 }}>Type</P>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {[['pill', 'Pill / tablet'], ['injection', 'Injection'], ['other', 'Other (drops, cream, inhaler)']].map(([k, t]) => <Chip key={k} label={t} selected={kind === k} onPress={() => setKind(k)} />)}
          </View>
          <P style={{ marginVertical: 6 }}>Remind me at</P>
          <TimePicker value={times} onChange={setTimes} />
          <Btn label="Save medication" onPress={saveNew} disabled={!name.trim()} />
          <Small style={{ marginTop: 6 }}>Reminders are notifications on this phone. Follow your prescriber's instructions for doses and timing: this app does not give medical advice.</Small>
          {available.length > 0 && (
            <>
              <P style={{ marginTop: 12, marginBottom: 6 }}>Or tap a common one</P>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {available.map((m) => <Chip key={m.name} label={m.name} onPress={() => { addMed({ ...m, reminders: [] }); setAdding(false); }} />)}
              </View>
            </>
          )}
        </Card>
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
