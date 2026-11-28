// All patients, posts and numbers here are FICTIONAL sample data for the demo.
import type { Risk } from './triage';

export type BirthType = 'vaginal' | 'csection';
export type PersonaId = 'natural' | 'csection' | 'preterm';

export type Fact = { fromDay: number; title: string; body: string };

export type Persona = {
  id: PersonaId;
  tab: string;
  name: string;
  birthType: BirthType;
  birthLabel: string;
  day: number;
  conditions: string[];
  risks: Risk[];
  personalNote?: string;
  gentleDefault: boolean;
  facts: Fact[];
  isCustom?: boolean; // true when built from onboarding answers
  focus?: string[];
  language?: string;
};

export const PERSONAS: Record<PersonaId, Persona> = {
  natural: {
    id: 'natural',
    tab: 'Natural birth',
    name: 'Amara',
    birthType: 'vaginal',
    birthLabel: 'Vaginal birth',
    day: 6,
    conditions: ['Preeclampsia during pregnancy'],
    risks: ['hypertensive'],
    personalNote: 'Because you had preeclampsia, your care team wants to hear about headaches early.',
    gentleDefault: false,
    facts: [
      { fromDay: 1, title: 'Afterpains and bleeding are expected', body: 'Cramping as your uterus shrinks, and bleeding that slowly lightens over the first weeks, are common. Soaking a pad in an hour or passing large clots needs urgent care.' },
      { fromDay: 4, title: 'Milk and mood can both surprise you', body: 'Around days 3 to 5, your milk coming in and a dip in mood (the "baby blues") are common. Feeling very low, hopeless or anxious, or having thoughts that scare you, is worth telling your care team right away.' },
      { fromDay: 8, title: 'Blood pressure can rise after birth', body: "Blood pressure can climb in the first week or two, even if it was normal before. A headache that won't go away, vision changes, or swelling in your face or hands should be checked right away." },
    ],
  },
  csection: {
    id: 'csection',
    tab: 'C-section',
    name: 'Priya',
    birthType: 'csection',
    birthLabel: 'C-section',
    day: 9,
    conditions: ['Gestational diabetes'],
    risks: ['diabetes'],
    personalNote: 'Your care team will also follow your blood sugar after the pregnancy.',
    gentleDefault: false,
    facts: [
      { fromDay: 1, title: 'Your incision is a surgical wound', body: 'Soreness and a pulling feeling are expected. Redness that spreads, warmth, leaking, or edges that open should be checked.' },
      { fromDay: 5, title: 'Move gently, lift lightly', body: "Short walks help circulation and healing. Avoid lifting anything heavier than your baby until your care team says it's okay." },
      { fromDay: 8, title: 'Pain should slowly ease', body: 'Pain that gets worse instead of gradually easing, or a fever of 38°C (100.4°F) or higher, is a reason to call your care team.' },
    ],
  },
  preterm: {
    id: 'preterm',
    tab: 'Preterm + low mood',
    name: 'Jess',
    birthType: 'vaginal',
    birthLabel: 'Vaginal birth, baby born early',
    day: 12,
    conditions: ['Baby born early (35 weeks)'],
    risks: ['preterm', 'mood'],
    personalNote: 'Gentle mode is on for you. You can switch it off any time.',
    gentleDefault: true,
    facts: [
      { fromDay: 1, title: 'Your recovery matters too', body: "While your baby has your attention, your own healing still counts. It's okay to rest between visits." },
      { fromDay: 8, title: 'Feeling low is common, and treatable', body: 'A baby arriving early can bring worry, grief and guilt. Postpartum depression and anxiety are common and treatable, and telling your care team early helps.' },
      { fromDay: 12, title: 'Small comforts count', body: 'A few minutes of sleep, a real meal, a message to someone who cares. Small things are enough today.' },
    ],
  },
};

export const STONES = [
  { id: 1, title: 'Rest & Heal', from: 1, to: 3, days: 'Days 1 to 3' },
  { id: 2, title: 'Finding Your Feet', from: 4, to: 7, days: 'Days 4 to 7' },
  { id: 3, title: 'Settling In', from: 8, to: 14, days: 'Week 2' },
  { id: 4, title: 'Finding Rhythm', from: 15, to: 21, days: 'Week 3' },
  { id: 5, title: 'Growing Stronger', from: 22, to: 35, days: 'Weeks 4 to 5' },
  { id: 6, title: 'Full Check-Up', from: 36, to: 42, days: 'Week 6' },
];

export const stoneForDay = (day: number) =>
  STONES.find((s) => day >= s.from && day <= s.to) ?? STONES[STONES.length - 1];

export const factForDay = (p: Persona, day: number) => {
  const eligible = p.facts.filter((f) => f.fromDay <= day);
  return eligible[eligible.length - 1] ?? p.facts[0];
};

// ---------- community circles ----------

export type Reactions = { love: number; metoo: number; helped: number };
export type Post = { id: string; author: string; text: string; reactions: Reactions };
export type Circle = { name: string; members: number; notAlone: string; prompt: string; posts: Post[] };

export const CIRCLES: Record<PersonaId, Circle> = {
  natural: {
    name: 'Week-one moms',
    members: 214,
    notAlone: '142 moms in your circle said they felt exhausted this week.',
    prompt: "What's one small win from today?",
    posts: [
      { id: 'n1', author: 'Moonflower', text: 'Day 5 and I cried over a sandwich. Nobody warned me about that part.', reactions: { love: 18, metoo: 31, helped: 4 } },
      { id: 'n2', author: 'Quiet Fern', text: 'Win today: a shower AND a nap, same day.', reactions: { love: 22, metoo: 9, helped: 6 } },
      { id: 'n3', author: 'Sunny Pear', text: "Asked my partner to take the 3am feed for the first time. It felt huge.", reactions: { love: 27, metoo: 12, helped: 11 } },
    ],
  },
  csection: {
    name: 'C-section recovery',
    members: 168,
    notAlone: '87 moms in your circle said getting out of bed was hard this week.',
    prompt: "What's one thing that made recovery easier today?",
    posts: [
      { id: 'c1', author: 'Gentle Oak', text: 'A pillow against my incision when I laugh or cough. Game changer.', reactions: { love: 14, metoo: 25, helped: 19 } },
      { id: 'c2', author: 'Paper Crane', text: 'I walked to the end of the hall and back today. It counts!', reactions: { love: 30, metoo: 8, helped: 5 } },
      { id: 'c3', author: 'Blue Heron', text: 'Hard day. Feeling like my body let me down. Anyone else?', reactions: { love: 21, metoo: 34, helped: 3 } },
    ],
  },
  preterm: {
    name: 'Early arrivals',
    members: 96,
    notAlone: '63 moms in your circle said they felt guilty or overwhelmed. It is very common.',
    prompt: "What's something kind you did for yourself today?",
    posts: [
      { id: 'p1', author: 'Soft Willow', text: 'Left the NICU for 20 minutes to eat lunch sitting down. Hard, but I did it.', reactions: { love: 33, metoo: 29, helped: 14 } },
      { id: 'p2', author: 'Little Moth', text: "Some days I only manage 'okay.' Trying to let that be enough.", reactions: { love: 41, metoo: 38, helped: 17 } },
      { id: 'p3', author: 'Tall Reed', text: 'Texted my sister the truth for once instead of saying I was fine.', reactions: { love: 26, metoo: 15, helped: 20 } },
    ],
  },
};

// ---------- onboarding ----------

export type Option = { id: string; label: string; emoji?: string; exclusive?: boolean };

export const WHEN_OPTIONS = [
  { id: 'd1', label: 'Today or yesterday', day: 1 },
  { id: 'd3', label: '2 to 3 days ago', day: 3 },
  { id: 'd6', label: '4 to 7 days ago', day: 6 },
  { id: 'd11', label: '1 to 2 weeks ago', day: 11 },
  { id: 'd21', label: '2 to 4 weeks ago', day: 21 },
  { id: 'd35', label: 'More than 4 weeks ago', day: 35 },
];
export const dayFor = (id: string | null) => WHEN_OPTIONS.find((o) => o.id === id)?.day ?? 7;

export const PREGNANCY_OPTIONS: Option[] = [
  { id: 'preeclampsia', label: 'Preeclampsia or high blood pressure', emoji: '🩺' },
  { id: 'gdm', label: 'Gestational diabetes', emoji: '🍬' },
  { id: 'bleeding', label: 'Heavy bleeding after the birth', emoji: '🩸' },
  { id: 'infection', label: 'An infection', emoji: '🌡️' },
  { id: 'none', label: 'None of these', emoji: '🌿', exclusive: true },
  { id: 'private', label: "I'd rather not say", emoji: '🤍', exclusive: true },
];

export const ONGOING_OPTIONS: Option[] = [
  { id: 'diabetes', label: 'Diabetes', emoji: '🍬' },
  { id: 'hbp', label: 'High blood pressure', emoji: '🩺' },
  { id: 'immune', label: 'An autoimmune or immune condition', emoji: '🛡️' },
  { id: 'thyroid', label: 'A thyroid condition', emoji: '🦋' },
  { id: 'mental', label: 'Anxiety or depression, now or in the past', emoji: '💜' },
  { id: 'none', label: 'None of these', emoji: '🌿', exclusive: true },
  { id: 'private', label: "I'd rather not say", emoji: '🤍', exclusive: true },
];

export const FOCUS_OPTIONS: Option[] = [
  { id: 'feeding', label: 'Breastfeeding and feeding', emoji: '🍼' },
  { id: 'nutrition', label: 'Nutrition and hydration', emoji: '🥗' },
  { id: 'mental', label: 'Mental health support', emoji: '💜' },
  { id: 'aftercare', label: 'Recovery and aftercare', emoji: '🩹' },
  { id: 'community', label: 'Meeting other moms', emoji: '🌙' },
  { id: 'understand', label: 'Understanding my discharge instructions', emoji: '📖' },
];

export const LANGUAGES: Option[] = [
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'es', label: 'Español' },
  { id: 'zh', label: '中文' },
  { id: 'ar', label: 'العربية' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ' },
  { id: 'other', label: 'Another language' },
];

export type Profile = {
  name: string;
  birthType: BirthType | null;
  day: number;
  early: boolean;
  pregnancy: string[];
  ongoing: string[];
  mood: number | null;
  focus: string[];
  language: string;
  gentle: boolean;
};

const labelOf = (opts: Option[], id: string) => opts.find((o) => o.id === id)?.label ?? id;

// Turns onboarding answers into the same shape the demo personas use,
// so the Trail, triage and circles all personalize automatically.
export function buildPersona(p: Profile): Persona {
  const has = (list: string[], id: string) => list.includes(id);
  const hyper = has(p.pregnancy, 'preeclampsia') || has(p.ongoing, 'hbp');
  const diabetes = has(p.pregnancy, 'gdm') || has(p.ongoing, 'diabetes');
  const moodRisk = (p.mood !== null && p.mood <= 2) || has(p.ongoing, 'mental');

  const risks: Risk[] = [];
  if (hyper) risks.push('hypertensive');
  if (diabetes) risks.push('diabetes');
  if (p.early) risks.push('preterm');
  if (moodRisk) risks.push('mood');

  const real = (id: string) => id !== 'none' && id !== 'private';
  const conditions = [
    ...p.pregnancy.filter(real).map((id) => labelOf(PREGNANCY_OPTIONS, id)),
    ...p.ongoing.filter(real).map((id) => labelOf(ONGOING_OPTIONS, id)),
  ];
  if (p.early) conditions.unshift('Baby born early');

  const base = (p.birthType === 'csection' ? PERSONAS.csection : PERSONAS.natural).facts;
  const facts = [...base];
  if (hyper && p.birthType === 'csection') facts.push({ ...PERSONAS.natural.facts[2], fromDay: 9 });
  if (moodRisk || p.early) facts.push({ ...PERSONAS.preterm.facts[1], fromDay: 10 });
  facts.sort((a, b) => a.fromDay - b.fromDay);

  const personalNote = hyper
    ? 'Because of your blood pressure history, your care team wants to hear about headaches early.'
    : diabetes
    ? 'Your care team will also keep an eye on your blood sugar.'
    : moodRisk || p.early
    ? 'Feeling low is common and treatable. You can tell us any time, and we will go gently.'
    : undefined;

  const birthLabel =
    (p.birthType === 'csection' ? 'C-section' : p.birthType === 'vaginal' ? 'Vaginal birth' : 'Birth details not shared') +
    (p.early ? ', baby born early' : '');

  return {
    // The id picks which community circle she sees.
    id: p.early ? 'preterm' : p.birthType === 'csection' ? 'csection' : 'natural',
    tab: 'Me',
    name: p.name,
    birthType: p.birthType ?? 'vaginal',
    birthLabel,
    day: p.day,
    conditions,
    risks,
    personalNote,
    gentleDefault: p.gentle,
    facts,
    isCustom: true,
    focus: p.focus.map((id) => labelOf(FOCUS_OPTIONS, id)),
    language: p.language,
  };
}
