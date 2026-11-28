// RULES-BASED triage. No AI decides urgency in this app.
// Symptom list is based on the CDC "Hear Her" urgent maternal warning signs.
// IMPORTANT: have a clinician review these rules before anyone relies on them.
// This is a prototype using fictional patients. It is not medical advice.

export type Level = 'emergency' | 'urgent' | 'monitor';
export type Bleeding = 'light' | 'moderate' | 'heavy';
export type Risk = 'hypertensive' | 'diabetes' | 'preterm' | 'mood';

export type SymptomDef = {
  id: string;
  label: string;
  group: string;
  level: 'emergency' | 'urgent';
  csectionOnly?: boolean;
};

export const SYMPTOMS: SymptomDef[] = [
  { id: 'headache', label: "Headache that won't go away or keeps getting worse", group: 'Head & vision', level: 'urgent' },
  { id: 'vision', label: 'Changes in my vision', group: 'Head & vision', level: 'urgent' },
  { id: 'dizzy', label: 'Dizziness', group: 'Head & vision', level: 'urgent' },
  { id: 'faint', label: 'Fainting or passing out', group: 'Head & vision', level: 'emergency' },
  { id: 'seizure', label: 'A seizure', group: 'Head & vision', level: 'emergency' },
  { id: 'chest_pain', label: 'Chest pain or a racing heartbeat', group: 'Heart & breathing', level: 'emergency' },
  { id: 'breathing', label: 'Trouble breathing', group: 'Heart & breathing', level: 'emergency' },
  { id: 'heavy_bleed', label: 'Soaking a pad in an hour, or passing large clots', group: 'Bleeding & healing', level: 'emergency' },
  { id: 'discharge', label: 'Bad-smelling discharge', group: 'Bleeding & healing', level: 'urgent' },
  { id: 'incision', label: 'Incision that is red, warm, leaking or opening', group: 'Bleeding & healing', level: 'urgent', csectionOnly: true },
  { id: 'fever', label: 'Fever of 38°C / 100.4°F or higher', group: 'Body', level: 'urgent' },
  { id: 'swell_face', label: 'Extreme swelling in my face or hands', group: 'Body', level: 'urgent' },
  { id: 'leg', label: 'Swelling, redness or pain in one leg', group: 'Body', level: 'urgent' },
  { id: 'belly', label: "Severe belly pain that won't go away", group: 'Body', level: 'urgent' },
  { id: 'tired', label: 'Overwhelming tiredness', group: 'Body', level: 'urgent' },
  { id: 'low_mood', label: 'Feeling hopeless, very anxious, or unable to cope', group: 'Mind & mood', level: 'urgent' },
  { id: 'self_harm', label: 'Thoughts of harming myself or my baby', group: 'Mind & mood', level: 'emergency' },
];

const BY_ID: Record<string, SymptomDef> = {};
SYMPTOMS.forEach((s) => (BY_ID[s.id] = s));
export const symptomLabel = (id: string) => BY_ID[id]?.label ?? id;

const RANK: Record<Level, number> = { monitor: 0, urgent: 1, emergency: 2 };

export type TriageInput = {
  symptoms: string[];
  mood: number; // 1-5
  pain: number; // 0-10
  bleeding: Bleeding;
  risks: Risk[];
};

export type TriageResult = {
  level: Level;
  headline: string;
  body: string;
  reasons: string[];
  flags: string[];
  crisis: boolean;
};

export function triage(input: TriageInput): TriageResult {
  const has = (id: string) => input.symptoms.includes(id);
  const reasons: string[] = [];
  const flags: string[] = [];
  let level = 'monitor' as Level;

  const raise = (to: Level, reason: string) => {
    if (RANK[to] > RANK[level]) level = to;
    if (!reasons.includes(reason)) reasons.push(reason);
  };

  input.symptoms.forEach((id) => {
    const def = BY_ID[id];
    if (def) raise(def.level, def.label);
  });

  if (has('headache') && (has('vision') || has('swell_face'))) {
    raise('emergency', 'Headache together with vision changes or swelling can be a sign of high blood pressure');
  }
  if (has('headache') && input.risks.includes('hypertensive')) {
    raise('emergency', 'Headache after a pregnancy with high blood pressure needs care right away');
  }
  if (input.pain >= 8) {
    raise('urgent', 'Pain of 8 or more out of 10');
    flags.push('Pain 8+');
  }
  if (input.bleeding === 'heavy' && !has('heavy_bleed')) {
    raise('urgent', 'Heavy bleeding');
    flags.push('Heavy bleeding');
  }
  if (input.mood <= 2 || has('low_mood')) flags.push('Low mood');

  const crisis = has('self_harm');
  if (crisis) flags.unshift('Safety concern');

  if (crisis) {
    return {
      level: 'emergency',
      headline: "You're not alone. Please reach out now.",
      body:
        'Call or text 9-8-8 any time, or call 911 if you might act on these thoughts. ' +
        "Your care team has been told so someone can reach you. What you're feeling can be treated.",
      reasons,
      flags,
      crisis: true,
    };
  }
  if (level === 'emergency') {
    return {
      level,
      headline: 'Please get emergency care now',
      body: 'Call 911 or go to the nearest emergency room. Tell them you gave birth recently. Your care team has been told.',
      reasons,
      flags,
      crisis: false,
    };
  }
  if (level === 'urgent') {
    return {
      level,
      headline: 'Please contact your care team today',
      body:
        "What you've shared is worth a call. Your care team has been notified. " +
        "If it gets worse, or you can't reach anyone soon, go to the nearest emergency room.",
      reasons,
      flags,
      crisis: false,
    };
  }
  return {
    level,
    headline: 'Thank you for checking in',
    body:
      "Nothing you shared matches our urgent warning signs. This isn't a diagnosis. " +
      'If something feels off, trust that feeling and call your care team.',
    reasons,
    flags,
    crisis: false,
  };
}

// ---------- check-ins and "What's changed" ----------

export type CheckIn = {
  id: string;
  personaId: string;
  patientName: string;
  day: number;
  when: string;
  mood: number;
  pain: number;
  bleeding: Bleeding;
  symptoms: string[];
  note: string;
  level: Level;
  flags: string[];
  status: 'sent' | 'reviewed';
  response?: string;
};

export type Change = {
  label: string;
  from: string;
  to: string;
  trend: 'better' | 'same' | 'worse';
};

const BLEED_RANK: Record<Bleeding, number> = { light: 0, moderate: 1, heavy: 2 };

const trendOf = (diff: number, higherIsBetter: boolean): Change['trend'] => {
  if (diff === 0) return 'same';
  return (diff > 0) === higherIsBetter ? 'better' : 'worse';
};

export function whatChanged(prev: CheckIn | undefined, curr: CheckIn): Change[] {
  if (!prev) return [];
  const out: Change[] = [
    { label: 'Mood', from: `${prev.mood}/5`, to: `${curr.mood}/5`, trend: trendOf(curr.mood - prev.mood, true) },
    { label: 'Pain', from: `${prev.pain}/10`, to: `${curr.pain}/10`, trend: trendOf(curr.pain - prev.pain, false) },
    {
      label: 'Bleeding',
      from: prev.bleeding,
      to: curr.bleeding,
      trend: trendOf(BLEED_RANK[curr.bleeding] - BLEED_RANK[prev.bleeding], false),
    },
  ];
  curr.symptoms
    .filter((id) => !prev.symptoms.includes(id))
    .forEach((id) => out.push({ label: 'New symptom', from: 'none', to: symptomLabel(id), trend: 'worse' }));
  prev.symptoms
    .filter((id) => !curr.symptoms.includes(id))
    .forEach((id) => out.push({ label: 'Resolved', from: symptomLabel(id), to: 'none', trend: 'better' }));
  return out;
}
