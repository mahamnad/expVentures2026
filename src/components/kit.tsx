import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import type { Reactions } from '../lib/data';
import { COLORS, LEVELS } from '../lib/theme';
import type { Change, Level } from '../lib/triage';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function LevelPill({ level }: { level: Level }) {
  const t = LEVELS[level];
  return (
    <View style={[s.pill, { backgroundColor: t.bg }]}>
      <Text style={[s.pillText, { color: t.fg }]}>{t.label}</Text>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  emoji,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  emoji?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[s.chip, selected && s.chipOn]}
    >
      <Text style={[s.chipText, selected && s.chipTextOn]}>
        {emoji ? `${emoji} ` : ''}
        {label}
      </Text>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  tone = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'danger' | 'ghost';
  disabled?: boolean;
}) {
  const bg = tone === 'danger' ? COLORS.red : tone === 'ghost' ? COLORS.primarySoft : COLORS.primary;
  const fg = tone === 'ghost' ? COLORS.primary : '#FFFFFF';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }]}
    >
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const TREND_COLOR = { better: COLORS.sage, same: COLORS.muted, worse: COLORS.red };
const TREND_WORD = { better: 'Better', same: 'Same', worse: 'Worse' };

export function ChangesList({ changes }: { changes: Change[] }) {
  if (changes.length === 0) {
    return <Text style={s.muted}>No earlier check-in to compare with yet.</Text>;
  }
  return (
    <View style={{ gap: 8 }}>
      {changes.map((c, i) => (
        <View key={`${c.label}-${i}`} style={s.changeRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.changeLabel}>{c.label}</Text>
            <Text style={s.muted}>
              {c.from} → {c.to}
            </Text>
          </View>
          <Text style={[s.trend, { color: TREND_COLOR[c.trend] }]}>{TREND_WORD[c.trend]}</Text>
        </View>
      ))}
    </View>
  );
}

// ---------- community: reactions ----------
type ReactionKey = keyof Reactions;
export const REACTIONS: { key: ReactionKey; emoji: string; label: string }[] = [
  { key: 'love', emoji: '💜', label: 'Sending love' },
  { key: 'metoo', emoji: '🤝', label: 'Me too' },
  { key: 'helped', emoji: '🌱', label: 'That helped' },
];

export function ReactionBar({
  counts,
  mine,
  onReact,
}: {
  counts: Reactions;
  mine?: ReactionKey | null;
  onReact: (k: ReactionKey) => void;
}) {
  return (
    <View style={s.reactRow}>
      {REACTIONS.map((r) => (
        <Pressable
          key={r.key}
          onPress={() => onReact(r.key)}
          accessibilityRole="button"
          accessibilityLabel={`${r.label}, ${counts[r.key]}`}
          accessibilityState={{ selected: mine === r.key }}
          style={[s.react, mine === r.key && s.reactOn]}
        >
          <Text style={[s.reactText, mine === r.key && s.reactTextOn]}>
            {r.emoji} {r.label} {counts[r.key]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// ---------- safety card shown when a post, reply or question needs a different path ----------
export type SafetyKind = 'crisis' | 'urgent' | 'medicine';

export function SafetyCard({ kind, anonymous }: { kind: SafetyKind; anonymous?: boolean }) {
  if (kind === 'crisis') {
    return (
      <View style={[s.safety, { backgroundColor: COLORS.redSoft, borderColor: COLORS.red }]}>
        <Text style={[s.safetyTitle, { color: COLORS.red }]}>We're glad you said something.</Text>
        <Text style={s.safetyBody}>
          That wasn't posted, because we want you to reach someone who can help right now. Please call or text 9-8-8, or
          call 911 if you might act on these thoughts.
          {anonymous
            ? " This is anonymous, so we can't reach you. Please tell your care team directly from the Check-in tab."
            : ' Your care team can help too.'}
        </Text>
        <PrimaryButton label="Call or text 9-8-8" tone="danger" onPress={() => Linking.openURL('tel:988')} />
        <PrimaryButton label="Call 911" tone="danger" onPress={() => Linking.openURL('tel:911')} />
        <PrimaryButton label="Tell my care team (Check-in)" tone="ghost" onPress={() => router.navigate('/checkin')} />
      </View>
    );
  }
  if (kind === 'urgent') {
    return (
      <View style={[s.safety, { backgroundColor: COLORS.redSoft, borderColor: COLORS.red }]}>
        <Text style={[s.safetyTitle, { color: COLORS.red }]}>This may need care right now</Text>
        <Text style={s.safetyBody}>
          Please don't wait for a reply here. If it's severe or getting worse, call 911 or go to the nearest emergency
          room, and tell them you gave birth recently. To let your care team know, use the Check-in tab.
        </Text>
        <PrimaryButton label="Call 911" tone="danger" onPress={() => Linking.openURL('tel:911')} />
        <PrimaryButton label="Go to Check-in" tone="ghost" onPress={() => router.navigate('/checkin')} />
      </View>
    );
  }
  return (
    <View style={[s.safety, { backgroundColor: COLORS.amberSoft, borderColor: COLORS.amber }]}>
      <Text style={[s.safetyTitle, { color: COLORS.amber }]}>Let's leave medicine and doses to clinicians</Text>
      <Text style={s.safetyBody}>
        Other moms can share what they've lived through, but medicines and doses are different for everyone. Please ask a
        clinician or your pharmacist. You can edit your message and post it without that part.
      </Text>
      <PrimaryButton label="Ask a clinician privately" tone="ghost" onPress={() => router.navigate('/ask')} />
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    shadowColor: '#2B2347',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  pill: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  pillText: { fontSize: 12, fontWeight: '700' },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.line,
  },
  chipOn: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  chipText: { fontSize: 14, color: COLORS.ink },
  chipTextOn: { color: COLORS.primary, fontWeight: '700' },
  btn: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 16, alignItems: 'center' },
  btnText: { fontSize: 16, fontWeight: '700' },
  muted: { fontSize: 14, color: COLORS.muted },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  changeLabel: { fontSize: 15, fontWeight: '600', color: COLORS.ink },
  trend: { fontSize: 13, fontWeight: '700' },
  reactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  react: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: COLORS.bg,
    borderWidth: 1.5,
    borderColor: COLORS.line,
  },
  reactOn: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  reactText: { fontSize: 13, color: COLORS.ink },
  reactTextOn: { color: COLORS.primary, fontWeight: '700' },
  safety: { borderRadius: 18, borderWidth: 2, padding: 16, gap: 10 },
  safetyTitle: { fontSize: 17, fontWeight: '800' },
  safetyBody: { fontSize: 14, lineHeight: 21, color: COLORS.ink },
});
