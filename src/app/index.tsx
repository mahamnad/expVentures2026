import React, { useState } from 'react';
import { View, Pressable, Modal, Linking } from 'react-native';
import { Text } from '../components/Emo';
import { useRouter } from 'expo-router';
import { useApp } from '../store';
import { STONES, FACTS, BADGE_DEFS } from '../content';
import { personalMessages, levelFor } from '../logic';
import { Roo } from '../components/Roo';
import Svg, { Path } from 'react-native-svg';
import { MOODS, MOOD_LABELS } from '../data';
import { Card, H, P, Small, Btn, Chip, Screen } from '../components/UI';

export default function Home() {
  const app = useApp();
  const { c, gentle, user, day, week, quests, questDefs, questLog, isDone, claimed, claim, repliesSent, toggleQuest, garden, badges, streak, points, ackForMe, checkIns, lastCheckInDay, owned, moodLog, logMood, openOverlay } = app;
  const router = useRouter();
  const [preview, setPreview] = useState<any>(null);
  const stone = STONES[week - 1];
  const fact = user.birthType === 'csection' ? stone.csection : stone.natural;
  const facts = FACTS.filter((f) => f.stone === week);
  const todaysFact = facts[day % facts.length];
  const msgs = personalMessages({ user, day, week, checkIns, medLog: app.medLog });
  const allDone = isDone(quests);
  const lv = levelFor(points);
  const rooName = user.rooName || 'Roo';
  const inWeek = (d: number) => d > day - 7 && d <= day;
  const ciDays = new Set(checkIns.filter((x: any) => inWeek(x.day)).map((x: any) => x.day)).size;
  const questDays = Object.entries(questLog).filter(([d, q]: any) => inWeek(Number(d)) && isDone(q)).length;
  const medDays = new Set(app.medLog.filter((m: any) => inWeek(m.day)).map((m: any) => m.day)).size;
  const challenges = [
    { id: 'ci', emoji: '📝', text: 'Check in on 4 days this week', have: ciDays, need: 4, pts: 20 },
    { id: 'q', emoji: '🌷', text: 'Finish all quests on 2 days', have: questDays, need: 2, pts: 20 },
    ...((user.meds || []).length ? [{ id: 'med', emoji: '💊', text: 'Log your medicines on 4 days', have: medDays, need: 4, pts: 15 }] : []),
    { id: 'kind', emoji: '🤝', text: 'Reply kindly to a mom in Community', have: Math.min(repliesSent, 1), need: 1, pts: 10 },
  ];
  const checkedToday = lastCheckInDay === day;
  // Personalised welcome line (rule-based, no AI, no mood judgement)
  const who = user.babyName ? `You and ${user.babyName}` : 'You';
  const greetOptions = [
    `${who} are doing great. Today is day ${day} of your trail.`,
    `Day ${day}, and you are still showing up. That counts. ${stone ? `You are on Stone ${week}: ${stone.name}.` : ''}`,
    streak > 1 ? `${streak} days in a row. ${who} are doing great.` : `${who} are doing great. Take it one small step at a time.`,
    checkedToday ? `Thanks for checking in today. ${who} are doing great.` : `A quick check-in today helps us support you. ${who} are doing great.`,
    `Questions about recovery? Ask Roo-bot in the Ask tab, it searches trusted sources.`,
  ];
  const greeting = greetOptions[day % greetOptions.length].replace(/\s+/g, ' ').trim();
  const last7 = Array.from({ length: 7 }, (_, i) => day - 6 + i);
  const moodByDay: Record<number, number> = {};
  moodLog.forEach((m: any) => { moodByDay[m.day] = m.mood; });
  checkIns.filter((x: any) => x.mood != null).forEach((x: any) => { moodByDay[x.day] = x.mood; });
  const todayMood = moodByDay[day] ?? null;

  return (
    <Screen title={`Hi ${user.name} 👋`} sub={greeting}>
      {/* Quick tiles */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
        {[
          { e: '📝', t: 'Check in', bg: c.greenSoft, go: '/checkin' },
          { e: '📈', t: 'Track', bg: c.yellowSoft, go: '/track' },
          { e: '💬', t: 'Ask', bg: c.primarySoft, go: '/chat' },
          { e: '🫂', t: 'Community', bg: c.redSoft, go: '/community' },
        ].map((x) => (
          <Pressable key={x.t} onPress={() => (x.go === '/checkin' ? openOverlay('checkin') : router.navigate(x.go as any))} style={{ width: '23%', alignItems: 'center' }}>
            <View style={{ width: '100%', aspectRatio: 1, borderRadius: 22, backgroundColor: x.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 28 }}>{x.e}</Text>
            </View>
            <Text style={{ fontFamily: 'Nunito_700Bold', fontSize: 12 * app.fs, color: c.text, marginTop: 5 }}>{x.t}</Text>
          </Pressable>
        ))}
      </View>

      {/* Mascot hero with soft hills */}
      <Card style={{ backgroundColor: c.primarySoft, padding: 0, overflow: 'hidden' }}>
        <Svg width="100%" height={150} viewBox="0 0 360 150" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0 }}>
          <Path d="M0 100 C70 60 130 120 200 90 C260 64 310 84 360 70 L360 150 L0 150 Z" fill={c.greenSoft} />
          <Path d="M0 125 C80 95 150 140 230 112 C290 92 330 108 360 100 L360 150 L0 150 Z" fill={c.card} opacity={0.7} />
        </Svg>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 18 }}>
          <Roo size={100} bg={false} scarf={owned.includes('scarf')} flower={owned.includes('sunflower')} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Small style={{ fontFamily: 'Nunito_700Bold' }}>TODAY'S FOCUS</Small>
            <H style={{ marginBottom: 0 }}>{stone.emoji} Stone {week}: {stone.name}</H>
            <P style={{ color: c.primary, fontFamily: 'Nunito_700Bold' }}>{gentle ? `${rooName} is cheering you on` : `${rooName} · Level ${lv.n} · ${lv.title}`}</P>
            {!gentle && (
              <View style={{ height: 10, backgroundColor: c.card, borderRadius: 5, marginVertical: 6 }}>
                <View style={{ height: 10, width: `${Math.round(lv.progress * 100)}%`, backgroundColor: c.gold, borderRadius: 5 }} />
              </View>
            )}
            {!gentle && <Small>{lv.toNext ? `${lv.toNext} pts to the next level` : 'Top level reached!'}</Small>}
          </View>
        </View>
        <View style={{ height: 36 }} />
      </Card>

      {/* Daily mood: tap a face to log it (stays on this screen), see the last 7 days */}
      <Card>
        <H>How are you feeling today?</H>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {MOODS.map((m, i) => {
            const picked = todayMood === i + 1;
            return (
              <Pressable key={i} onPress={() => logMood(i + 1)} style={{ alignItems: 'center', width: 62, opacity: todayMood == null || picked ? 1 : 0.45 }}>
                <View style={{ borderRadius: 30, borderWidth: 2, borderColor: picked ? c.primary : 'transparent', padding: 2 }}>
                  <Text style={{ fontSize: 30 }}>{m}</Text>
                </View>
                <Small style={{ marginTop: 4, fontFamily: picked ? 'Nunito_800ExtraBold' : undefined }}>{MOOD_LABELS[i]}</Small>
              </Pressable>
            );
          })}
        </View>
        {todayMood != null && <Small style={{ marginTop: 8 }}>Logged for today: {MOOD_LABELS[todayMood - 1]}. Tap another face to change it.</Small>}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          {last7.map((d) => {
            const mm = moodByDay[d];
            return (
              <View key={d} style={{ alignItems: 'center', width: 40 }}>
                <View style={{ height: 30, justifyContent: 'center' }}>
                  {mm != null ? <Text style={{ fontSize: 20 }}>{MOODS[mm - 1]}</Text> : <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.primarySoft }} />}
                </View>
                <Small>{d === day ? 'Today' : `D${d}`}</Small>
              </View>
            );
          })}
        </View>
        {!checkedToday && <Btn kind="ghost" label="📝 Do a full check-in" onPress={() => openOverlay('checkin')} />}
      </Card>

      {ackForMe && (
        <Card style={{ backgroundColor: c.greenSoft, borderColor: c.green }}>
          <P>✔ Your care team viewed your report at {ackForMe.ackTime} and replied: “{ackForMe.ackReply || 'A nurse will call you.'}”</P>
        </Card>
      )}

      {/* Gentle mode: no streaks or points, just a calm check-in prompt */}
      {gentle && (
        <Card>
          <H>🌿 Today</H>
          {!checkedToday
            ? <Btn label="📝 Check in when you're ready" onPress={() => openOverlay('checkin')} />
            : <P style={{ color: c.green }}>✔ You checked in today. Thank you for looking after yourself.</P>}
        </Card>
      )}

      {/* Streak + points */}
      {!gentle && <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <H>🔥 {streak}-day streak</H>
          <H>⭐ {points} pts</H>
        </View>
        <View style={{ flexDirection: 'row', marginVertical: 6 }}>
          {last7.map((d) => {
            const done = checkIns.some((ci: any) => ci.day === d);
            return (
              <View key={d} style={{ alignItems: 'center', marginRight: 10 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: done ? c.green : c.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: d === day ? 2 : 0, borderColor: c.gold }}>
                  <Text style={{ color: done ? '#fff' : c.muted }}>{done ? '✓' : ''}</Text>
                </View>
                <Small>{d > 0 ? `D${d}` : ''}</Small>
              </View>
            );
          })}
        </View>
        {!checkedToday ? (
          <Btn label="📝 Do today's check-in (+10 pts)" onPress={() => openOverlay('checkin')} />
        ) : (
          <P style={{ color: c.green }}>✔ Checked in today. Come back tomorrow to keep your streak. 7 days in a row = +20 bonus.</P>
        )}
      </Card>}

      {/* Fact of the day with credible source */}
      <Card style={{ backgroundColor: c.primarySoft }}>
        <H>💡 Did you know? (Day {day})</H>
        <P>{todaysFact.text}</P>
        <Small style={{ marginTop: 6 }}>Source: {todaysFact.source}</Small>
        <Btn kind="ghost" style={{ backgroundColor: c.card }} label="Learn more 🔗" onPress={() => Linking.openURL(todaysFact.url)} />
      </Card>

      {/* Personalized messages from onboarding + trackers */}
      {msgs.length > 0 && (
        <Card>
          <H>✨ For you today</H>
          {msgs.map((m, i) => (
            <View key={i} style={{ marginBottom: 10 }}>
              <P style={{ fontWeight: '700' }}>{m.emoji} {m.title}</P>
              <P>{m.text}</P>
            </View>
          ))}
        </Card>
      )}

      {/* Trail: ALL stones are viewable (nothing is locked out) */}
      <Card style={{ backgroundColor: owned.includes('rainbow') ? c.yellowSoft : c.card }}>
        <H>🗺️ Your Fourth Trimester Trail</H>
        <Small style={{ marginBottom: 10 }}>Day {day} · {stone.stage}. Tap any stone to peek ahead.</Small>
        {STONES.map((st, i) => {
          const state = st.week < week ? 'done' : st.week === week ? 'current' : 'future';
          return (
            <View key={st.week} style={{ alignItems: i % 2 === 0 ? 'flex-start' : 'flex-end', marginBottom: 4 }}>
              <Pressable onPress={() => setPreview(st)} style={{ alignItems: 'center', width: 120 }}>
                <View style={[{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
                  state === 'done' && { backgroundColor: c.green },
                  state === 'current' && { backgroundColor: c.primary, borderColor: c.gold, borderWidth: 4 },
                  state === 'future' && { backgroundColor: c.primarySoft, borderWidth: 2, borderColor: c.primary, borderStyle: 'dashed' }]}>
                  <Text style={{ fontSize: 26 }}>{state === 'done' ? '✅' : st.emoji}</Text>
                </View>
                <Text style={{ fontSize: 13, fontWeight: '600', marginTop: 4, color: c.text, textAlign: 'center' }}>{st.name}</Text>
                <Small>{state === 'future' ? 'Coming up' : state === 'current' ? 'You are here' : 'Done'}</Small>
              </Pressable>
            </View>
          );
        })}
      </Card>

      {/* Daily quests (built from onboarding answers) + garden */}
      <Card>
        <H>🎯 Today's quests for you</H>
        <Small style={{ marginBottom: 6 }}>Chosen from what you told {rooName} about your birth, health and support.</Small>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {questDefs.map((q: any) => (
            <Chip key={q.key} label={`${q.emoji} ${q.label}`} selected={!!quests[q.key]} onPress={() => toggleQuest(q.key)} color={c.green} />
          ))}
        </View>
        <P style={{ marginTop: 8, color: allDone ? c.green : c.muted }}>
          {allDone ? '🌷 All done! +5 pts and a flower in your garden.' : 'Finish them all to grow a flower. No pressure if you miss a day.'}
        </P>
        <Text style={{ fontSize: 26, marginTop: 6 }}>{garden > 0 ? '🌷'.repeat(Math.min(garden, 8)) : '🪴'}{owned.includes('sunflower') ? '🌻' : ''}</Text>
      </Card>

      {/* Weekly challenges */}
      {!gentle && <Card>
        <H>🏁 This week's challenges</H>
        {challenges.map((ch) => {
          const key = `${week}:${ch.id}`;
          const done = ch.have >= ch.need;
          const got = claimed.includes(key);
          return (
            <View key={ch.id} style={{ marginBottom: 10 }}>
              <P>{ch.emoji} {ch.text}</P>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1, height: 8, backgroundColor: c.primarySoft, borderRadius: 4 }}>
                  <View style={{ height: 8, width: `${Math.min(100, (ch.have / ch.need) * 100)}%`, backgroundColor: c.green, borderRadius: 4 }} />
                </View>
                <Small style={{ marginLeft: 8 }}>{Math.min(ch.have, ch.need)}/{ch.need}</Small>
              </View>
              {done && !got && <Btn kind="good" label={`Claim +${ch.pts} pts`} onPress={() => claim(key, ch.pts)} />}
              {got && <Small style={{ color: c.green }}>✔ Claimed +{ch.pts} pts</Small>}
            </View>
          );
        })}
      </Card>}

      <Card style={{ backgroundColor: c.primarySoft }}>
        <H>🔓 {fact.title}</H>
        <P>{fact.body}</P>
      </Card>

      <Card>
        <H>🏅 Badge shelf ({badges.length}/{BADGE_DEFS.length})</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {BADGE_DEFS.map((b) => {
            const has = badges.includes(b.id);
            return (
              <View key={b.id} style={{ width: '25%', alignItems: 'center', marginBottom: 10, opacity: has ? 1 : 0.35 }}>
                <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: has ? c.rooSoft : c.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: has ? 2 : 0, borderColor: c.gold }}>
                  <Text style={{ fontSize: 24 }}>{has ? b.emoji : '🔒'}</Text>
                </View>
                <Text style={{ fontSize: 10.5, textAlign: 'center', color: c.text, marginTop: 2 }}>{b.id}</Text>
              </View>
            );
          })}
        </View>
        <Small>Locked badges: {BADGE_DEFS.filter((b) => !badges.includes(b.id)).slice(0, 2).map((b) => `${b.id} (${b.how.toLowerCase()})`).join(' · ') || 'none, you got them all!'}</Small>
      </Card>

      <Small style={{ textAlign: 'center', marginTop: 4 }}>Fictional demo data. This app supports, and never replaces, your care team.</Small>

      <Modal visible={!!preview} transparent animationType="slide" onRequestClose={() => setPreview(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          {preview && (
            <View style={{ backgroundColor: c.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '80%' }}>
              <Text style={{ fontSize: 40 }}>{preview.emoji}</Text>
              <H>Stone {preview.week}: {preview.name}</H>
              <Small style={{ marginBottom: 8 }}>{preview.stage}</Small>
              <P style={{ fontWeight: '700' }}>What you may experience</P>
              <P style={{ marginBottom: 8 }}>{preview.expect}</P>
              <P style={{ fontWeight: '700' }}>{(user.birthType === 'csection' ? preview.csection : preview.natural).title}</P>
              <P>{(user.birthType === 'csection' ? preview.csection : preview.natural).body}</P>
              <Btn label="Close" onPress={() => setPreview(null)} />
            </View>
          )}
        </View>
      </Modal>
    </Screen>
  );
}
