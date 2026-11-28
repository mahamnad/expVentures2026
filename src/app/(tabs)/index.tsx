import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Chip } from '../../components/kit';
import { PERSONAS, PersonaId, STONES, factForDay, stoneForDay } from '../../lib/data';
import { useApp } from '../../lib/store';
import { APP_NAME, COLORS } from '../../lib/theme';

const SMALL_THINGS = [
  { id: 'water', emoji: '💧', label: 'A glass of water' },
  { id: 'rest', emoji: '😴', label: 'Rest for 20 minutes' },
  { id: 'kind', emoji: '💜', label: 'Say one kind thing to yourself' },
];

export default function TrailScreen() {
  const { persona, setPersonaId, gentle, setGentle, hasCustom, restartOnboarding } = useApp();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const stone = stoneForDay(persona.day);
  const fact = factForDay(persona, persona.day);
  const allDone = SMALL_THINGS.every((t) => done[t.id]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.topRow}>
          <Text style={s.brand}>{APP_NAME}</Text>
          <View style={s.gentleRow}>
            <Text style={s.gentleLabel}>Gentle mode</Text>
            <Switch value={gentle} onValueChange={setGentle} trackColor={{ true: COLORS.primary }} />
          </View>
        </View>

        <Text style={s.hello}>Hi {persona.name}</Text>
        <Text style={s.sub}>
          Day {persona.day} · {persona.birthLabel}
        </Text>

        <Text style={s.demoLabel}>Demo: view as</Text>
        <View style={s.chipRow}>
          {(Object.keys(PERSONAS) as PersonaId[]).map((id) => (
            <Chip
              key={id}
              label={PERSONAS[id].tab}
              selected={!persona.isCustom && id === persona.id}
              onPress={() => setPersonaId(id)}
            />
          ))}
          {hasCustom && <Chip label="Me" selected={!!persona.isCustom} onPress={() => setPersonaId('custom')} />}
        </View>

        <Card style={s.todayCard}>
          <Text style={s.kicker}>TODAY, FOR YOU</Text>
          <Text style={s.factTitle}>{fact.title}</Text>
          <Text style={s.factBody}>{fact.body}</Text>
          {persona.personalNote ? <Text style={s.note}>💜 {persona.personalNote}</Text> : null}
          {persona.conditions.length > 0 && (
            <View style={s.tagRow}>
              {persona.conditions.map((c) => (
                <View key={c} style={s.tag}>
                  <Text style={s.tagText}>{c}</Text>
                </View>
              ))}
            </View>
          )}
          {persona.focus && persona.focus.length > 0 && (
            <View style={{ gap: 6 }}>
              <Text style={s.focusLabel}>You asked for help with</Text>
              <View style={s.tagRow}>
                {persona.focus.map((f) => (
                  <View key={f} style={s.tag}>
                    <Text style={s.tagText}>{f}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </Card>

        <Text style={s.sectionTitle}>Your trail</Text>
        <View style={s.trail}>
          {STONES.map((st, i) => {
            const state = st.id < stone.id ? 'done' : st.id === stone.id ? 'current' : 'future';
            const alignSelf = i % 2 === 0 ? 'flex-start' : 'flex-end';
            return (
              <View key={st.id} style={[s.stoneWrap, { alignSelf }]}>
                <View
                  style={[
                    s.stone,
                    state === 'done' && s.stoneDone,
                    state === 'current' && s.stoneCurrent,
                    state === 'future' && s.stoneFuture,
                  ]}
                >
                  <Text style={s.stoneIcon}>{state === 'done' ? '✓' : state === 'current' ? '🌙' : '·'}</Text>
                </View>
                <Text style={[s.stoneTitle, state === 'future' && { color: COLORS.muted }]}>
                  {state === 'future' ? 'Coming up' : st.title}
                </Text>
                <Text style={s.stoneDays}>{st.days}</Text>
              </View>
            );
          })}
        </View>

        {gentle ? (
          <Card style={{ marginTop: 8 }}>
            <Text style={s.factTitle}>Gentle mode is on</Text>
            <Text style={s.factBody}>No games, no counters. Just support, whenever you want it.</Text>
          </Card>
        ) : (
          <>
            <Text style={s.sectionTitle}>Small things for today</Text>
            <Card>
              {SMALL_THINGS.map((t) => (
                <Chip
                  key={t.id}
                  emoji={t.emoji}
                  label={t.label}
                  selected={!!done[t.id]}
                  onPress={() => setDone((d) => ({ ...d, [t.id]: !d[t.id] }))}
                />
              ))}
              <Text style={s.garden}>
                {'🌸'.repeat(Math.min(Math.max(persona.day - 1, 0), 21))}
                {allDone ? '🌸' : '🌱'}
              </Text>
              <Text style={s.gardenNote}>Every day you're here grows your garden. Missing a day never takes anything away.</Text>
            </Card>
          </>
        )}

        <Pressable onPress={restartOnboarding} accessibilityRole="button">
          <Text style={s.link}>Redo setup questions</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 48, gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 14, fontWeight: '800', color: COLORS.primary, letterSpacing: 1, textTransform: 'uppercase' },
  gentleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gentleLabel: { fontSize: 13, color: COLORS.muted },
  hello: { fontSize: 32, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: COLORS.muted, marginTop: -6 },
  demoLabel: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  todayCard: { backgroundColor: COLORS.sageSoft, gap: 8 },
  kicker: { fontSize: 12, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },
  factTitle: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  factBody: { fontSize: 15, lineHeight: 22, color: COLORS.ink },
  note: { fontSize: 14, lineHeight: 20, color: COLORS.ink, fontWeight: '600' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: COLORS.surface, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  tagText: { fontSize: 12, color: COLORS.muted },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.ink, marginTop: 8 },
  trail: { gap: 4, paddingHorizontal: 12 },
  stoneWrap: { alignItems: 'center', width: 140, marginVertical: 4 },
  stone: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  stoneDone: { backgroundColor: COLORS.sageSoft },
  stoneCurrent: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  stoneFuture: { backgroundColor: COLORS.line },
  stoneIcon: { fontSize: 24, color: COLORS.sage },
  stoneTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink, marginTop: 6, textAlign: 'center' },
  stoneDays: { fontSize: 12, color: COLORS.muted },
  garden: { fontSize: 22, marginTop: 8, letterSpacing: 2 },
  gardenNote: { fontSize: 13, color: COLORS.muted },
  focusLabel: { fontSize: 12, fontWeight: '700', color: COLORS.muted },
  link: { fontSize: 14, color: COLORS.primary, fontWeight: '600', textAlign: 'center', marginTop: 12 },
});
