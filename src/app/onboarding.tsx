import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, PrimaryButton } from '../components/kit';
import {
  FOCUS_OPTIONS,
  LANGUAGES,
  ONGOING_OPTIONS,
  Option,
  PERSONAS,
  PREGNANCY_OPTIONS,
  PersonaId,
  Profile,
  WHEN_OPTIONS,
  buildPersona,
  dayFor,
} from '../lib/data';
import { useApp } from '../lib/store';
import { APP_NAME, COLORS } from '../lib/theme';

const STEPS = [
  'welcome',
  'name',
  'birth',
  'when',
  'early',
  'pregnancy',
  'ongoing',
  'mood',
  'focus',
  'language',
  'consent',
  'ready',
] as const;
type Step = (typeof STEPS)[number];

const SKIPPABLE: Step[] = ['pregnancy', 'ongoing', 'mood', 'focus'];
const MOODS = [
  { v: 1, e: '😔', t: 'Really low' },
  { v: 2, e: '😕', t: 'A bit down' },
  { v: 3, e: '😐', t: 'Okay' },
  { v: 4, e: '🙂', t: 'Pretty good' },
  { v: 5, e: '😊', t: 'Great' },
];

const toggleMulti = (cur: string[], id: string, opts: Option[]) => {
  const opt = opts.find((o) => o.id === id);
  if (cur.includes(id)) return cur.filter((x) => x !== id);
  if (opt?.exclusive) return [id];
  return [...cur.filter((x) => !opts.find((o) => o.id === x)?.exclusive), id];
};

function Choice({
  label,
  emoji,
  selected,
  onPress,
  multi,
}: {
  label: string;
  emoji?: string;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ selected, checked: selected }}
      style={({ pressed }) => [s.choice, selected && s.choiceOn, pressed && { opacity: 0.85 }]}
    >
      {emoji ? <Text style={s.choiceEmoji}>{emoji}</Text> : null}
      <Text style={[s.choiceLabel, selected && s.choiceLabelOn]}>{label}</Text>
      <View style={[s.dot, selected && s.dotOn]}>{selected ? <Text style={s.tick}>✓</Text> : null}</View>
    </Pressable>
  );
}

function Mascot({ text }: { text: string }) {
  return (
    <View style={s.mascotRow}>
      <View style={s.mascot}>
        <Text style={{ fontSize: 34 }}>🌙</Text>
      </View>
      <View style={s.bubble}>
        <Text style={s.bubbleText}>{text}</Text>
      </View>
    </View>
  );
}

export default function Onboarding() {
  const { completeOnboarding, startDemo } = useApp();
  const [i, setI] = useState(0);
  const step: Step = STEPS[i];

  const [name, setName] = useState('');
  const [birth, setBirth] = useState<'vaginal' | 'csection' | 'unsure' | null>(null);
  const [when, setWhen] = useState<string | null>(null);
  const [early, setEarly] = useState<'yes' | 'no' | 'unsure' | null>(null);
  const [pregnancy, setPregnancy] = useState<string[]>([]);
  const [ongoing, setOngoing] = useState<string[]>([]);
  const [mood, setMood] = useState<number | null>(null);
  const [focus, setFocus] = useState<string[]>([]);
  const [language, setLanguage] = useState('en');
  const [agreed, setAgreed] = useState(false);
  const [gentle, setGentle] = useState(false);

  // Animated progress bar
  const prog = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(prog, { toValue: i / (STEPS.length - 1), duration: 300, useNativeDriver: false }).start();
  }, [i, prog]);
  const barWidth = prog.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  // Suggest Gentle Mode when she may need a softer experience. She can change it on the last screen.
  useEffect(() => {
    if (early === 'yes' || (mood !== null && mood <= 2) || ongoing.includes('mental')) setGentle(true);
  }, [early, mood, ongoing]);

  const profile = (): Profile => ({
    name: name.trim() || 'friend',
    birthType: birth === 'unsure' ? null : birth,
    day: dayFor(when),
    early: early === 'yes',
    pregnancy,
    ongoing,
    mood,
    focus,
    language,
    gentle,
  });

  const canContinue: Record<Step, boolean> = {
    welcome: true,
    name: true,
    birth: birth !== null,
    when: when !== null,
    early: early !== null,
    pregnancy: pregnancy.length > 0,
    ongoing: ongoing.length > 0,
    mood: mood !== null,
    focus: true,
    language: true,
    consent: agreed,
    ready: true,
  };

  const next = () => setI((n) => Math.min(n + 1, STEPS.length - 1));
  const back = () => setI((n) => Math.max(n - 1, 0));

  const skip = () => {
    if (step === 'pregnancy') setPregnancy(['private']);
    if (step === 'ongoing') setOngoing(['private']);
    if (step === 'mood') setMood(null);
    if (step === 'focus') setFocus([]);
    next();
  };

  const finish = () => {
    completeOnboarding(profile());
    router.replace('/');
  };

  const tryDemo = (id: PersonaId) => {
    startDemo(id);
    router.replace('/');
  };

  const buttonLabel =
    step === 'welcome' ? "Let's go" : step === 'ready' ? 'Start my trail' : step === 'consent' ? 'I agree' : 'Continue';

  const preview = step === 'ready' ? buildPersona(profile()) : null;

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Progress header */}
        <View style={s.header}>
          {i > 0 ? (
            <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12}>
              <Text style={s.back}>‹</Text>
            </Pressable>
          ) : (
            <View style={{ width: 20 }} />
          )}
          <View style={s.track}>
            <Animated.View style={[s.fill, { width: barWidth }]} />
          </View>
          <View style={{ width: 20 }} />
        </View>

        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          {step === 'welcome' && (
            <>
              <Text style={s.brand}>{APP_NAME}</Text>
              <Mascot text="Hi, and congratulations on your baby! Let's set up your trail. It takes about two minutes, and you can skip anything you'd rather not share." />
              <Text style={s.demoLabel}>Just exploring? Jump straight to a demo profile:</Text>
              <View style={s.row}>
                {(Object.keys(PERSONAS) as PersonaId[]).map((id) => (
                  <Chip key={id} label={PERSONAS[id].tab} onPress={() => tryDemo(id)} />
                ))}
              </View>
            </>
          )}

          {step === 'name' && (
            <>
              <Mascot text="First things first. What should I call you?" />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your first name or a nickname"
                placeholderTextColor={COLORS.muted}
                style={s.input}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={next}
              />
              <Text style={s.fine}>This is only used to say hello. You can use a nickname.</Text>
            </>
          )}

          {step === 'birth' && (
            <>
              <Mascot text="This helps me know what recovery usually looks like for you." />
              <Text style={s.q}>How did you give birth?</Text>
              <Choice emoji="🌷" label="Vaginal birth" selected={birth === 'vaginal'} onPress={() => setBirth('vaginal')} />
              <Choice emoji="🩹" label="C-section" selected={birth === 'csection'} onPress={() => setBirth('csection')} />
              <Choice emoji="🤍" label="I'd rather not say" selected={birth === 'unsure'} onPress={() => setBirth('unsure')} />
            </>
          )}

          {step === 'when' && (
            <>
              <Mascot text="Your first days are different from week four, so I'll match your trail to where you are." />
              <Text style={s.q}>When did you give birth?</Text>
              {WHEN_OPTIONS.map((o) => (
                <Choice key={o.id} label={o.label} selected={when === o.id} onPress={() => setWhen(o.id)} />
              ))}
            </>
          )}

          {step === 'early' && (
            <>
              <Mascot text="If your baby came early, your recovery can feel different, and that's okay." />
              <Text style={s.q}>Was your baby born early, before 37 weeks?</Text>
              <Choice emoji="👶" label="Yes, early" selected={early === 'yes'} onPress={() => setEarly('yes')} />
              <Choice emoji="🌿" label="No" selected={early === 'no'} onPress={() => setEarly('no')} />
              <Choice emoji="🤍" label="I'd rather not say" selected={early === 'unsure'} onPress={() => setEarly('unsure')} />
            </>
          )}

          {step === 'pregnancy' && (
            <>
              <Mascot text="Pick all that apply. This stays between you and your care team." />
              <Text style={s.q}>Did anything come up during your pregnancy or birth?</Text>
              {PREGNANCY_OPTIONS.map((o) => (
                <Choice
                  key={o.id}
                  multi
                  emoji={o.emoji}
                  label={o.label}
                  selected={pregnancy.includes(o.id)}
                  onPress={() => setPregnancy((c) => toggleMulti(c, o.id, PREGNANCY_OPTIONS))}
                />
              ))}
            </>
          )}

          {step === 'ongoing' && (
            <>
              <Mascot text="Knowing this means I can tell your care team what matters most for you." />
              <Text style={s.q}>Do you have any ongoing health conditions?</Text>
              {ONGOING_OPTIONS.map((o) => (
                <Choice
                  key={o.id}
                  multi
                  emoji={o.emoji}
                  label={o.label}
                  selected={ongoing.includes(o.id)}
                  onPress={() => setOngoing((c) => toggleMulti(c, o.id, ONGOING_OPTIONS))}
                />
              ))}
            </>
          )}

          {step === 'mood' && (
            <>
              <Mascot text="There's no right answer. However you feel is okay to say." />
              <Text style={s.q}>How are you feeling right now?</Text>
              <View style={s.moodRow}>
                {MOODS.map((m) => (
                  <Pressable
                    key={m.v}
                    onPress={() => setMood(m.v)}
                    accessibilityRole="radio"
                    accessibilityLabel={m.t}
                    accessibilityState={{ selected: mood === m.v }}
                    style={[s.moodBtn, mood === m.v && s.moodBtnOn]}
                  >
                    <Text style={{ fontSize: 30 }}>{m.e}</Text>
                  </Pressable>
                ))}
              </View>
              {mood !== null && <Text style={s.moodText}>{MOODS[mood - 1].t}</Text>}
              {mood !== null && mood <= 2 && (
                <View style={s.support}>
                  <Text style={s.supportTitle}>Thank you for telling me.</Text>
                  <Text style={s.supportBody}>
                    A lot of new moms feel this way, and it can be treated. I'll go gently with you. If you ever feel you might
                    harm yourself or your baby, call or text 9-8-8 any time, or call 911 right away.
                  </Text>
                  <PrimaryButton label="Call or text 9-8-8" tone="ghost" onPress={() => Linking.openURL('tel:988')} />
                </View>
              )}
            </>
          )}

          {step === 'focus' && (
            <>
              <Mascot text="Choose as many as you like. I'll put these first on your trail." />
              <Text style={s.q}>What would you like help with?</Text>
              {FOCUS_OPTIONS.map((o) => (
                <Choice
                  key={o.id}
                  multi
                  emoji={o.emoji}
                  label={o.label}
                  selected={focus.includes(o.id)}
                  onPress={() => setFocus((c) => toggleMulti(c, o.id, FOCUS_OPTIONS))}
                />
              ))}
            </>
          )}

          {step === 'language' && (
            <>
              <Mascot text="Everyone deserves instructions they can understand." />
              <Text style={s.q}>Which language do you prefer?</Text>
              <View style={s.row}>
                {LANGUAGES.map((l) => (
                  <Chip key={l.id} label={l.label} selected={language === l.id} onPress={() => setLanguage(l.id)} />
                ))}
              </View>
              <Text style={s.fine}>
                We'll remember your choice. Translation and audio explanations are planned and aren't in this prototype yet.
              </Text>
            </>
          )}

          {step === 'consent' && (
            <>
              <Mascot text="One last thing, and it matters: your privacy." />
              <View style={s.card}>
                <Text style={s.cardText}>
                  • Your check-ins are shared with your care team so they can follow your recovery.{'\n'}
                  • You choose what to share, and you can skip any question.{'\n'}
                  • In a real launch, your information would be handled under Ontario's health privacy law (PHIPA).{'\n'}
                  • This prototype uses fictional data only. Please don't enter real health information.
                </Text>
              </View>
              <Choice multi label="I understand and agree" selected={agreed} onPress={() => setAgreed((a) => !a)} />
            </>
          )}

          {step === 'ready' && preview && (
            <>
              <Mascot text={`Your trail is ready, ${preview.name}. Here's what I'll keep in mind for you.`} />
              <View style={s.card}>
                <Text style={s.summaryLine}>
                  Day {preview.day} · {preview.birthLabel}
                </Text>
                {preview.conditions.length > 0 && (
                  <View style={[s.row, { marginTop: 10 }]}>
                    {preview.conditions.map((c) => (
                      <View key={c} style={s.tag}>
                        <Text style={s.tagText}>{c}</Text>
                      </View>
                    ))}
                  </View>
                )}
                {preview.personalNote ? <Text style={s.note}>💜 {preview.personalNote}</Text> : null}
                {preview.focus && preview.focus.length > 0 && (
                  <Text style={s.fine}>Your focus: {preview.focus.join(', ')}</Text>
                )}
              </View>
              <View style={s.gentleCard}>
                <View style={{ flex: 1 }}>
                  <Text style={s.gentleTitle}>Gentle mode</Text>
                  <Text style={s.fine}>No games or counters. Just support. You can change this any time.</Text>
                </View>
                <Switch value={gentle} onValueChange={setGentle} trackColor={{ true: COLORS.primary }} />
              </View>
            </>
          )}
        </ScrollView>

        {/* Bottom bar */}
        <View style={s.bottom}>
          <PrimaryButton
            label={buttonLabel}
            disabled={!canContinue[step]}
            onPress={step === 'ready' ? finish : next}
          />
          {SKIPPABLE.includes(step) && (
            <Pressable onPress={skip} accessibilityRole="button" hitSlop={8}>
              <Text style={s.skip}>Skip for now</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  back: { fontSize: 32, color: COLORS.muted, lineHeight: 32 },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: COLORS.line, overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6, backgroundColor: COLORS.sage },
  content: { padding: 20, paddingBottom: 24, gap: 12 },
  brand: { fontSize: 14, fontWeight: '800', color: COLORS.primary, letterSpacing: 1, textTransform: 'uppercase' },
  mascotRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginBottom: 6 },
  mascot: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.line,
  },
  bubbleText: { fontSize: 15, lineHeight: 22, color: COLORS.ink },
  q: { fontSize: 26, fontWeight: '800', color: COLORS.ink, letterSpacing: -0.4, marginVertical: 6 },
  fine: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
  demoLabel: { fontSize: 13, color: COLORS.muted, marginTop: 20 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.line,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  choiceOn: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  choiceEmoji: { fontSize: 24 },
  choiceLabel: { flex: 1, fontSize: 16, color: COLORS.ink, fontWeight: '600' },
  choiceLabelOn: { color: COLORS.primary },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tick: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.line,
    padding: 16,
    fontSize: 18,
    color: COLORS.ink,
  },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  moodBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
  },
  moodBtnOn: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  moodText: { textAlign: 'center', fontSize: 15, fontWeight: '700', color: COLORS.ink },
  support: { backgroundColor: COLORS.sageSoft, borderRadius: 18, padding: 16, gap: 8, marginTop: 4 },
  supportTitle: { fontSize: 16, fontWeight: '800', color: COLORS.sage },
  supportBody: { fontSize: 14, lineHeight: 21, color: COLORS.ink },
  card: { backgroundColor: COLORS.surface, borderRadius: 20, padding: 18 },
  cardText: { fontSize: 15, lineHeight: 24, color: COLORS.ink },
  summaryLine: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  tag: { backgroundColor: COLORS.primarySoft, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  tagText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  note: { fontSize: 14, lineHeight: 20, color: COLORS.ink, fontWeight: '600', marginTop: 10 },
  gentleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
  },
  gentleTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  bottom: {
    padding: 20,
    paddingTop: 12,
    gap: 12,
    alignItems: 'stretch',
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.bg,
  },
  skip: { textAlign: 'center', fontSize: 15, fontWeight: '700', color: COLORS.muted },
});
