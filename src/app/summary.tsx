import React from 'react';
import { View, Text, Share } from 'react-native';
import { useApp } from '../store';
import { MOODS, FLOWS, label } from '../data';
import { medStatus, adherence } from '../logic';
import { levelStyle } from '../theme';
import { Card, H, P, Small, Btn, Screen } from '../components/UI';

export default function Summary() {
  const { c, user, day, checkIns, bleeding, medLog, insights, streak, garden } = useApp();
  const ins = insights;
  const flagged = checkIns.filter((x: any) => x.level !== 'green').length;
  const meds = user.meds || [];

  const lines = [
    `Postpartum summary for ${user.name} (fictional)`,
    `Delivery: ${user.birthLabel}. Day ${day}.`,
    `History: ${[...(user.pregnancyIssues || []), ...(user.conditions || []), ...(user.mental || [])].join(', ') || 'none reported'}.`,
    `Check-ins: ${checkIns.length}. Average mood: ${ins.avgMood ? ins.avgMood.toFixed(1) + '/5' : 'n/a'}.`,
    `Medications: ${meds.map((m: any) => `${m.name} (last ${medStatus(m, medLog, day).lastText})`).join('; ') || 'none'}.`,
    '',
    'For the doctor:',
    ...ins.items.filter((i: any) => i.forDoctor).map((i: any) => `• ${i.forDoctor}`),
    ins.items.every((i: any) => !i.forDoctor) ? '• Nothing concerning in trackers.' : '',
  ].filter((l) => l !== undefined);

  return (
    <Screen backTo="/more" title="Look-back insights" sub="Your trackers, combined into what your doctor should know.">
      <Card style={{ backgroundColor: c.primarySoft }}>
        <H>✨ Overview</H>
        <P>{checkIns.length} check-ins · {flagged} flagged · {streak}-day streak · {garden} flowers grown</P>
      </Card>

      <Card>
        <H>🧩 What this means</H>
        {ins.items.map((i: any, k: number) => {
          const L = levelStyle(c, i.level);
          return (
            <View key={k} style={{ backgroundColor: L.bg, borderRadius: 12, padding: 12, marginBottom: 8 }}>
              <P style={{ fontWeight: '800', color: L.fg }}>{L.mark} {i.title}</P>
              <P>{i.text}</P>
            </View>
          );
        })}
      </Card>

      <Card>
        <H>😊 Mood (last {ins.moods.length} check-ins)</H>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 90 }}>
          {ins.moods.map((m: any, i: number) => (
            <View key={i} style={{ alignItems: 'center', marginRight: 8 }}>
              <View style={{ width: 22, height: m.mood * 14, backgroundColor: m.mood <= 2 ? c.yellow : c.green, borderRadius: 4 }} />
              <Small>D{m.day}</Small>
            </View>
          ))}
        </View>
        <Small>Taller = better mood. {ins.lowDays} low-mood day(s) this past week.</Small>
      </Card>

      <Card>
        <H>🩸 Bleeding</H>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 90 }}>
          {ins.bleedSorted.slice(-14).map((b: any) => (
            <View key={b.day} style={{ alignItems: 'center', marginRight: 6 }}>
              <View style={{ width: 18, height: Math.max(4, b.flowRank * 14), backgroundColor: b.flowRank >= 4 ? c.red : c.primary, borderRadius: 4 }} />
              <Small>D{b.day}</Small>
            </View>
          ))}
        </View>
        <Small>{ins.heavyStreak > 0 ? `Heavy bleeding for the last ${ins.heavyStreak} logged day(s).` : 'No current heavy-bleeding streak.'}</Small>
      </Card>

      <Card>
        <H>💊 Medications (past 7 days)</H>
        {meds.length === 0 && <P>None added.</P>}
        {meds.map((m: any) => {
          const a = adherence(m, medLog, day);
          const s = medStatus(m, medLog, day);
          return <P key={m.id} style={{ marginBottom: 4 }}>{m.name}: {a == null ? 'n/a' : a + '% logged'} · last {s.lastText}</P>;
        })}
      </Card>

      <Card>
        <H>🤒 Most reported symptoms</H>
        {Object.entries(ins.symptomCounts).sort((a: any, b: any) => b[1] - a[1]).slice(0, 5).map(([id, n]: any) => (
          <P key={id}>{label(id)}: {n}×</P>
        ))}
        {Object.keys(ins.symptomCounts).length === 0 && <P>None yet.</P>}
      </Card>

      <Btn label="📤 Share summary with my provider" onPress={() => Share.share({ message: lines.join('\n') })} />
    </Screen>
  );
}
