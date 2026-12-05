// Core clinical data + rule-based logic (NOT a diagnosis tool).
export type Level = 'green' | 'yellow' | 'red';
export const RANK: Record<Level, number> = { green: 0, yellow: 1, red: 2 };
export const nowTime = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const MOODS = ['😞', '😕', '😐', '🙂', '😊']; // rendered as the round mood faces
export const MOOD_LABELS = ['Sad', 'Tired', 'Okay', 'Happy', 'Proud'];

export const SYMPTOMS: { id: string; label: string; level: Level; csOnly?: boolean; group: string }[] = [
  // RED: CDC / AWHONN urgent warning signs
  { id: 'sev_headache', label: 'Severe headache that will not go away', level: 'red', group: 'Body' },
  { id: 'vision', label: 'Blurred vision or seeing spots', level: 'red', group: 'Body' },
  { id: 'soak', label: 'Soaking a pad in an hour or less', level: 'red', group: 'Bleeding' },
  { id: 'chest', label: 'Chest pain or trouble breathing', level: 'red', group: 'Body' },
  { id: 'seizure', label: 'Seizure or fainting', level: 'red', group: 'Body' },
  { id: 'selfharm', label: 'Thoughts of harming myself or my baby', level: 'red', group: 'Mind' },
  // YELLOW: contact provider
  { id: 'fever', label: 'Fever of 38°C (100.4°F) or higher', level: 'yellow', group: 'Sick' },
  { id: 'incision', label: 'Incision red, swollen or leaking', level: 'yellow', csOnly: true, group: 'Body' },
  { id: 'calf', label: 'One leg swollen, red or painful', level: 'yellow', group: 'Body' },
  { id: 'discharge', label: 'Foul-smelling discharge', level: 'yellow', group: 'Bleeding' },
  { id: 'headache', label: 'Headache that comes and goes', level: 'yellow', group: 'Body' },
  { id: 'urinary', label: 'Pain or burning when peeing', level: 'yellow', group: 'Sick' },
  { id: 'dizzy', label: 'Dizzy or lightheaded', level: 'yellow', group: 'Body' },
  { id: 'lowmood', label: 'Very sad or anxious most of the day', level: 'yellow', group: 'Mind' },
  { id: 'breastlump', label: 'Hard, red, painful breast with chills', level: 'yellow', group: 'Body' },
  // GREEN: common
  { id: 'sore', label: 'Sore or achy', level: 'green', group: 'Body' },
  { id: 'afterpains', label: 'Cramping while feeding', level: 'green', group: 'Body' },
  { id: 'tired', label: 'Very tired', level: 'green', group: 'Body' },
  { id: 'breasts', label: 'Breasts full or tender', level: 'green', group: 'Body' },
  { id: 'cold', label: 'Cold or cough (no fever)', level: 'green', group: 'Sick' },
  { id: 'nausea', label: 'Queasy stomach', level: 'green', group: 'Sick' },
];
export const label = (id: string) => SYMPTOMS.find((s) => s.id === id)?.label ?? id;

export function triage(symptomIds: string[], mood?: number | null, bp?: { sys: number; dia: number } | null, extraRed: string[] = [], extraYellow: string[] = []) {
  let level: Level = 'green';
  const reasons: string[] = [];
  const bump = (l: Level) => {
    if (RANK[l] > RANK[level]) level = l;
  };
  symptomIds.forEach((id) => {
    const s = SYMPTOMS.find((x) => x.id === id);
    if (s && s.level !== 'green') {
      bump(s.level);
      reasons.push(s.label);
    }
  });
  if (bp) {
    if (bp.sys >= 160 || bp.dia >= 110) {
      bump('red');
      reasons.push(`Blood pressure ${bp.sys}/${bp.dia} (severe range)`);
    } else if (bp.sys >= 140 || bp.dia >= 90) {
      bump('yellow');
      reasons.push(`Blood pressure ${bp.sys}/${bp.dia} (high)`);
    }
  }
  extraRed.forEach((r) => { bump('red'); reasons.push(r); });
  extraYellow.forEach((r) => { bump('yellow'); reasons.push(r); });
  return { level, reasons };
}

export type Change = { arrow: string; text: string; tone: 'better' | 'worse' | 'same' };
export function whatChanged(prev: any, curr: any): Change[] {
  if (!prev) return [];
  const out: Change[] = [];
  const p = new Set<string>(prev.symptoms);
  const cs = new Set<string>(curr.symptoms);
  curr.symptoms.forEach((id: string) => {
    if (!p.has(id)) out.push({ arrow: '↑', text: `New: ${label(id)}`, tone: 'worse' });
    else {
      const t = curr.trends?.[id];
      if (t === 'better') out.push({ arrow: '↓', text: `Improving: ${label(id)}`, tone: 'better' });
      else if (t === 'worse') out.push({ arrow: '↑', text: `Getting worse: ${label(id)}`, tone: 'worse' });
      else out.push({ arrow: '→', text: `Same: ${label(id)}`, tone: 'same' });
    }
  });
  prev.symptoms.forEach((id: string) => {
    if (!cs.has(id)) out.push({ arrow: '↓', text: `Resolved: ${label(id)}`, tone: 'better' });
  });
  if (curr.mood != null && prev.mood != null && curr.mood !== prev.mood) {
    const up = curr.mood > prev.mood;
    out.push({ arrow: up ? '↓' : '↑', text: `Mood ${MOODS[prev.mood - 1]} → ${MOODS[curr.mood - 1]}`, tone: up ? 'better' : 'worse' });
  }
  if (curr.bp && prev.bp && (curr.bp.sys !== prev.bp.sys || curr.bp.dia !== prev.bp.dia)) {
    const worse = curr.bp.sys > prev.bp.sys;
    out.push({ arrow: worse ? '↑' : '↓', text: `BP ${prev.bp.sys}/${prev.bp.dia} → ${curr.bp.sys}/${curr.bp.dia}`, tone: worse ? 'worse' : 'better' });
  }
  return out;
}

// ---------- Bleeding tracker ----------
export const FLOWS = [
  { k: 'none', t: 'None', mark: '·', rank: 0 },
  { k: 'spotting', t: 'Spotting', mark: '○', rank: 1 },
  { k: 'light', t: 'Light', mark: '◔', rank: 2 },
  { k: 'medium', t: 'Medium', mark: '◑', rank: 3 },
  { k: 'heavy', t: 'Heavy', mark: '◕', rank: 4 },
  { k: 'soaking', t: 'Soaking a pad/hr', mark: '●', rank: 5 },
];
export const CLOTS = [
  { k: 'none', t: 'No clots' },
  { k: 'small', t: 'Small (smaller than a coin)' },
  { k: 'large', t: 'Large (golf-ball size or bigger)' },
];
export const BLEED_COLORS = [
  { k: 'red', t: 'Bright red' },
  { k: 'brown', t: 'Pink / brown' },
  { k: 'pale', t: 'Yellow / white' },
];

// What is typical at each stage (general information, based on common postpartum guidance).
export function bleedingStageNote(day: number) {
  if (day <= 4) return 'Days 1–4: heavy, bright-red bleeding (like a heavy period) and small clots are common.';
  if (day <= 14) return 'Days 5–14: bleeding should be getting lighter and turn pink or brown. A little more after activity can be normal.';
  if (day <= 42) return 'Weeks 3–6: light bleeding or spotting that is pale, yellow or white is typical. It can last up to about 6 weeks.';
  return 'After 6 weeks: bleeding is usually finished. New or heavy bleeding should be checked.';
}

export function bleedingAssess(entry: { flow: string; clots: string; color: string }, day: number, recent: any[]) {
  const flow = FLOWS.find((f) => f.k === entry.flow)!;
  const heavyDays = recent.filter((r) => r.flowRank >= 4).length + (flow.rank >= 4 ? 1 : 0);
  if (entry.flow === 'soaking') return { level: 'red' as Level, text: 'Soaking a pad in an hour or less can mean dangerous bleeding. Call 911.' };
  if (entry.clots === 'large') return { level: 'yellow' as Level, text: 'Large clots need a call to your provider today. If you are also soaking pads or feel faint, call 911.' };
  if (flow.rank >= 4 && day > 7) return { level: 'yellow' as Level, text: 'Heavy bleeding after the first week is not expected. Please call your provider today.' };
  if (heavyDays >= 3 && day > 4) return { level: 'yellow' as Level, text: `Heavy bleeding on ${heavyDays} of the last days. Call your provider.` };
  if (entry.color === 'red' && flow.rank >= 3 && day > 14) return { level: 'yellow' as Level, text: 'Bright-red bleeding returning after two weeks should be checked.' };
  if (flow.rank >= 4 && day <= 4) return { level: 'green' as Level, text: 'Heavy bleeding is common in the first days. Keep watching. Soaking a pad every hour is an emergency.' };
  return { level: 'green' as Level, text: 'This looks typical for where you are in recovery.' };
}

// ---------- Plain-language explainer ----------
export const PLAIN: [string, string][] = [
  ['postpartum hemorrhage', 'heavy bleeding after birth'], ['hypertension', 'high blood pressure'],
  ['preeclampsia', 'a blood pressure problem linked to pregnancy that can also appear after birth'],
  ['lochia', 'normal bleeding after birth'], ['involution', 'your womb shrinking back to normal size'],
  ['sutures', 'stitches'], ['ambulate', 'walk around'], ['TID', 'three times a day'], ['BID', 'twice a day'],
  ['PRN', 'only when needed'], ['PO', 'by mouth'], ['analgesics?', 'pain medicine'],
  ['NSAIDs?', 'anti-inflammatory pain medicine such as ibuprofen'], ['dysuria', 'pain when peeing'],
  ['febrile', 'having a fever'], ['afebrile', 'no fever'], ['edema', 'swelling'],
  ['sepsis', 'a serious infection that spreads in the body'], ['mastitis', 'a painful breast infection or inflammation'],
  ['perineum', 'the area between the vagina and the anus'], ['dehiscence', 'a wound opening up'],
  ['anemia', 'low iron or low red blood cells, which can make you tired and dizzy'],
  ['monitor for', 'watch for'], ['report', 'tell your care team about'],
];
export const SAMPLE_MEDICAL =
  'Monitor for signs of postpartum hemorrhage and hypertension. Ambulate TID, take analgesic PRN, and report dysuria or febrile episodes. Watch the incision for dehiscence.';

export const WARNING_SIGNS: Record<string, { name: string; speech: string; text: string }> = {
  en: { name: 'English', speech: 'en-CA', text: 'Call 911 if you have: chest pain or trouble breathing; a seizure; thoughts of harming yourself or your baby; a severe headache that will not go away; or you soak a pad in an hour.' },
  fr: { name: 'Français', speech: 'fr-CA', text: "Appelez le 911 si vous avez : une douleur à la poitrine ou de la difficulté à respirer; des convulsions; des pensées de vous faire du mal ou de faire du mal à votre bébé; un mal de tête intense qui ne passe pas; ou une serviette hygiénique imbibée en une heure." },
  es: { name: 'Español', speech: 'es-US', text: 'Llame al 911 si tiene: dolor en el pecho o dificultad para respirar; convulsiones; pensamientos de hacerse daño o dañar a su bebé; un dolor de cabeza intenso que no desaparece; o una toalla sanitaria empapada en una hora.' },
};

export const LANGUAGES = ['English', 'Français', 'Español', 'ਪੰਜਾਬੀ (Punjabi)', 'हिन्दी (Hindi)', '中文 (Chinese)', 'தமிழ் (Tamil)', 'اردو (Urdu)', 'العربية (Arabic)', 'Filipino'];

// ---------- blood pressure log ----------
// Same thresholds as the check-in triage: 160/110+ is severe, 140/90+ is high.
export function bpAssess(sys: number, dia: number, hasHistory = false) {
  if (sys >= 160 || dia >= 110) return { level: 'red' as Level, text: 'This reading is in the severe range. Rest, re-check in 15 minutes, and if it is still this high, or you have a bad headache, vision changes or chest pain, call 911 or go to emergency now.' };
  if (sys >= 140 || dia >= 90) return { level: 'yellow' as Level, text: `This reading is high. Re-check in 15 minutes while resting. If it stays this high, call your provider today${hasHistory ? ', especially with your blood pressure history' : ''}.` };
  if (sys < 90 || dia < 60) return { level: 'yellow' as Level, text: 'This reading is on the low side. If you feel dizzy or faint, sit or lie down, drink some water, and tell your provider if it keeps happening.' };
  return { level: 'green' as Level, text: 'This reading is in a typical range. Keep logging so your care team can see your pattern.' };
}
