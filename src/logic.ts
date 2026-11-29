// Rule-based personalization, insights and care-bot. (In production: LLM + clinician-approved guardrails.)
import { MOODS, label, bleedingStageNote } from './data';
import { STONES } from './content';

export const weekOf = (day: number) => (day >= 42 ? 7 : Math.min(6, Math.floor(day / 7) + 1));

export const hasText = (arr: string[] = [], s: string) => arr.some((x) => x.toLowerCase().includes(s.toLowerCase()));
export const hasDiabetes = (u: any) => hasText(u.conditions, 'diabetes') || hasText(u.pregnancyIssues, 'diabetes');
export const hasBPHistory = (u: any) => hasText(u.conditions, 'blood pressure') || hasText(u.pregnancyIssues, 'preeclampsia') || hasText(u.pregnancyIssues, 'blood pressure');
export const hasAnemia = (u: any) => hasText(u.conditions, 'anemia');
export const hasMentalHx = (u: any) => (u.mental || []).some((m: string) => !m.startsWith('None') && m !== 'Other');

// ---------- Medications ----------
export function medStatus(med: any, medLog: any[], day: number) {
  const taken = medLog.filter((m) => m.medId === med.id);
  const takenToday = taken.some((t) => t.day === day);
  const last = taken.length ? Math.max(...taken.map((t) => t.day)) : null;
  const missed = takenToday || last == null ? 0 : Math.max(0, day - last - 1);
  const lastText = takenToday ? 'today' : last == null ? 'not logged yet' : day - last === 1 ? 'yesterday' : `${day - last} days ago`;
  const lastTime = taken.filter((t) => t.day === last).slice(-1)[0]?.time;
  return { takenToday, last, missed, lastText, lastTime };
}

export function adherence(med: any, medLog: any[], day: number) {
  const from = Math.max(1, day - 7);
  const to = day - 1;
  if (to < from) return null;
  const set = new Set(medLog.filter((m) => m.medId === med.id && m.day >= from && m.day <= to).map((m) => m.day));
  return Math.round((set.size / (to - from + 1)) * 100);
}

const MED_WHY: Record<string, string> = {
  iron: 'Blood loss from birth can lower iron, and missed iron can add to tiredness, dizziness and a racing heart.',
  bp: 'Missed blood pressure medicine can let your pressure climb. Do not double up. Tell your provider and check your BP.',
  mental: 'Skipping mood medication can affect how you feel. Do not stop or restart on your own. Tell your provider.',
  diabetes: 'Missed diabetes medicine or injections can change your blood sugar. Tell your provider and follow their plan.',
  bloodthinner: 'Missed blood thinner doses matter for clot prevention. Call your provider or pharmacist for what to do.',
  pain: 'If pain is not controlled, tell your provider.',
  vitamin: 'Vitamins help with recovery and breastfeeding needs.',
  birthcontrol: 'Missed birth control can affect protection. Ask your pharmacist what to do.',
};
export const medWhy = (cat: string) => MED_WHY[cat] || 'Tell your provider about missed doses.';

// ---------- Insights ("look-back" statistics + what the doctor should know) ----------
export function computeInsights(ctx: any) {
  const { user, day, checkIns, bleeding, medLog } = ctx;
  const items: { level: 'red' | 'yellow' | 'green'; title: string; text: string; forDoctor?: string }[] = [];

  const recentCI = checkIns.filter((c: any) => c.day > day - 7);
  const moods = checkIns.filter((c: any) => c.mood != null).map((c: any) => ({ day: c.day, mood: c.mood }));
  const lowDays = recentCI.filter((c: any) => c.mood != null && c.mood <= 2).length;
  const avgMood = moods.length ? moods.reduce((a: number, b: any) => a + b.mood, 0) / moods.length : null;

  const bleedSorted = [...bleeding].sort((a: any, b: any) => a.day - b.day);
  let heavyStreak = 0;
  for (let i = bleedSorted.length - 1; i >= 0; i--) {
    const b = bleedSorted[i];
    if (b.flowRank >= 4 && (i === bleedSorted.length - 1 || bleedSorted[i + 1].day - b.day === 1)) heavyStreak++;
    else break;
  }

  const missedMeds = (ctx.user.meds || []).map((m: any) => ({ m, s: medStatus(m, medLog, day) })).filter((x: any) => x.s.missed >= 2);
  const ironMissed = missedMeds.find((x: any) => x.m.cat === 'iron');
  const mentalMissed = missedMeds.find((x: any) => x.m.cat === 'mental');

  const lastBP = [...checkIns].reverse().find((c: any) => c.bp)?.bp;
  const lastBPDay = [...checkIns].reverse().find((c: any) => c.bp)?.day;

  // 1. Heavy bleeding
  if (heavyStreak >= 3 || (heavyStreak >= 1 && day > 7)) {
    const link = ironMissed || hasAnemia(user) ? ' Heavy bleeding together with missed iron or low iron can make tiredness and dizziness worse.' : '';
    items.push({
      level: 'yellow',
      title: `Heavy bleeding for ${heavyStreak} day${heavyStreak > 1 ? 's' : ''}`,
      text: `Heavy bleeding that lasts this long, or continues after the first week, is worth a call to your provider.${link}`,
      forDoctor: `Heavy bleeding ${heavyStreak} consecutive day(s) as of day ${day}${ironMissed ? `; iron missed ${ironMissed.s.missed} days` : ''}.`,
    });
  }
  // 2. Mood
  if (lowDays >= 3) {
    const hx = hasMentalHx(user) ? ' You also told us about a mental health history, which makes this more important to share.' : '';
    const med = mentalMissed ? ` Your mood medication has not been logged for ${mentalMissed.s.missed} days. Do not stop or restart it on your own. Tell your provider.` : '';
    items.push({
      level: 'yellow',
      title: `Low mood on ${lowDays} of the last 7 days`,
      text: `Low mood most days is a sign to reach out. It is common and treatable.${hx}${med} In Canada, call or text 9-8-8 any time.`,
      forDoctor: `Low mood ${lowDays}/7 days${hasMentalHx(user) ? '; history: ' + user.mental.join(', ') : ''}${mentalMissed ? `; mood medication not logged ${mentalMissed.s.missed} days` : ''}. Consider EPDS screening.`,
    });
  }
  // 3. BP
  if (lastBP && (lastBP.sys >= 140 || lastBP.dia >= 90)) {
    items.push({ level: 'yellow', title: `Blood pressure ${lastBP.sys}/${lastBP.dia}`, text: 'This reading is high. Call your provider today. 160/110 or higher is an emergency.', forDoctor: `Last BP ${lastBP.sys}/${lastBP.dia} on day ${lastBPDay}.` });
  } else if (hasBPHistory(user) && day <= 42 && (lastBPDay == null || day - lastBPDay >= 3)) {
    items.push({ level: 'yellow', title: 'Log a blood pressure reading', text: 'Because of your blood pressure history, a reading every day or two helps your care team. Add it in the check-in.', forDoctor: 'BP history; no recent BP readings logged.' });
  }
  // 4. Missed meds
  missedMeds.forEach((x: any) => {
    items.push({ level: 'yellow', title: `${x.m.name}: last logged ${x.s.lastText}`, text: medWhy(x.m.cat), forDoctor: `${x.m.name}: ${x.s.missed} missed day(s).` });
  });
  // 5. Fatigue / dizziness pattern
  const last5 = checkIns.filter((c: any) => c.day > day - 6);
  const tiredCount = last5.filter((c: any) => c.symptoms.includes('tired') || c.symptoms.includes('dizzy')).length;
  if (tiredCount >= 2 && (hasAnemia(user) || heavyStreak >= 1 || ironMissed)) {
    items.push({
      level: 'yellow',
      title: 'Tired or dizzy on several days',
      text: 'Tiredness and dizziness can come from low sleep, but with heavy bleeding or low iron they can point to anemia. Mention it to your provider. Ask about a blood test.',
      forDoctor: `Fatigue/dizziness on ${tiredCount} of last 5 check-ins with ${hasAnemia(user) ? 'anemia history' : 'heavy bleeding / missed iron'}.`,
    });
  }
  // Positive
  if (items.length === 0) {
    items.push({ level: 'green', title: 'Nothing worrying in your trackers', text: 'Your bleeding, mood and medications look typical for this stage. Keep checking in.' });
  }
  const order: any = { red: 0, yellow: 1, green: 2 };
  items.sort((a, b) => order[a.level] - order[b.level]);

  const symptomCounts: Record<string, number> = {};
  checkIns.forEach((c: any) => c.symptoms.forEach((s: string) => (symptomCounts[s] = (symptomCounts[s] || 0) + 1)));

  return { items, moods: moods.slice(-10), avgMood, heavyStreak, symptomCounts, lowDays, bleedSorted };
}

// ---------- Personalized messages for the home screen ----------
export function personalMessages(ctx: any) {
  const { user, day, week, checkIns, medLog } = ctx;
  const out: { emoji: string; title: string; text: string }[] = [];
  const dayLabel = day <= 1 ? 'the first day' : `day ${day}`;

  if (user.phase === 'pregnant') {
    out.push({ emoji: '🤰', title: 'Getting ready', text: 'Explore the trail to see what recovery looks like. Your trail will start the day you give birth.' });
  }
  if (hasDiabetes(user)) {
    out.push({ emoji: '🩸', title: 'Diabetes + postpartum', text: `You are on ${dayLabel}. Feeding, sleep and recovery changes can shift blood sugar. Follow your provider's plan and bring your readings to your visit.${hasText(user.pregnancyIssues, 'gestational') ? ' Ask about a blood sugar test 4 to 12 weeks after birth.' : ''}` });
  }
  if (hasBPHistory(user)) {
    out.push({ emoji: '❤️', title: 'Blood pressure matters extra for you', text: 'Pressure can rise in the first weeks after birth, even if it was fine in the hospital. Watch for severe headache or vision changes. Those are 911.' });
  }
  if (hasMentalHx(user)) {
    const low = checkIns.filter((c: any) => c.day > day - 7 && c.mood != null && c.mood <= 2).length;
    out.push({ emoji: '💚', title: 'Your mood matters', text: low >= 2 ? 'Your mood has been low on a few days. You are not failing. Tell your provider or message a clinician in Chat. Call or text 9-8-8 any time.' : `You told us about mental health history, so we will gently watch your mood check-ins. Being ${dayLabel} postpartum is a vulnerable time.` });
  }
  if (user.birthType === 'csection') {
    out.push({ emoji: '🩹', title: 'C-section care', text: 'Keep the incision clean and dry, support it when you cough, and avoid heavy lifting. Redness, swelling, leaking or fever means call your provider.' });
  } else if (hasText([user.stitches], 'perineal')) {
    out.push({ emoji: '🧊', title: 'Stitches care', text: 'Rinse after peeing, use ice packs early on, and sit on a cushion. Worsening pain, swelling or foul smell means call your provider.' });
  }
  if (user.preterm) {
    out.push({ emoji: '🍼', title: `Baby born at ${user.pretermWeeks} weeks`, text: 'A baby arriving early (or in the NICU) is stressful. Skin-to-skin, pumping support and your own mood check-ins all matter. Ask the NICU team for a social worker.' });
  }
  (user.meds || []).forEach((m: any) => {
    const s = medStatus(m, medLog, day);
    if (s.missed >= 2 && out.length < 6) out.push({ emoji: '💊', title: `${m.name}: not logged for ${s.missed} days`, text: medWhy(m.cat) });
  });
  const baby = user.babyName || 'your baby';
  if (user.babies === 'twins') {
    out.push({ emoji: '👶👶', title: 'Caring for twins or more', text: 'Recovery can be harder after a multiple birth, and sleep is even shorter. Accept every offer of help, and tell your provider if you feel overwhelmed.' });
  }
  if (user.feeding === 'Breastfeeding' || user.feeding === 'A mix of these' || (!user.feeding && user.goals?.includes('Breastfeeding'))) {
    out.push({ emoji: '🤱', title: `Feeding ${baby}`, text: 'Cramping while feeding is normal early on. A hard, red, painful breast with fever needs a call to your provider. Nurse Johnson in the Doctors tab can help with latch questions.' });
  } else if (user.feeding === 'Pumping') {
    out.push({ emoji: '🍼', title: 'Pumping', text: 'Aim to pump about as often as baby would feed. Sore, cracked or lumpy breasts are worth asking a lactation nurse about.' });
  } else if (user.feeding === 'Formula') {
    out.push({ emoji: '🍼', title: 'Formula feeding', text: 'Fed is best. Your breasts may feel full for a few days. A supportive bra and cold packs help. Tell your provider about a hard, red, painful breast with fever.' });
  }
  if (user.firstBaby) {
    out.push({ emoji: '💛', title: 'First baby, first time for everything', text: `Nobody knows what they are doing at first. Ask the "silly" questions in Chat or Community. That is what they are for.` });
  }
  if ((user.support || []).includes('Mostly on my own')) {
    out.push({ emoji: '🫂', title: 'You do not have to do this alone', text: 'Since you are mostly on your own, try the Community tab, and ask your care team about local postpartum support or home visits.' });
  }
  if (user.sleep === 'Under 3 hours') {
    out.push({ emoji: '😴', title: 'Very little sleep', text: 'Under 3 hours is hard on mood and healing. Ask someone to take one feed or one watch so you can get a single 4-hour stretch.' });
  }
  if (user.goals?.includes('Nutrition') && out.length < 7) {
    out.push({ emoji: '🥗', title: 'Nutrition & water', text: 'Eat regularly, drink to thirst (more if breastfeeding), and ask about iron if you are very tired.' });
  }
  return out.slice(0, 6);
}

// ---------- Care bot ----------
const EMERGENCY = /(chest pain|can'?t breathe|cannot breathe|trouble breathing|seizure|soak(ing)? (a )?pad|suicid|kill myself|end my life|hurt (myself|my baby)|harm (myself|my baby)|want to die)/i;

export function botReply(text: string, ctx: any): { text: string; level: 'green' | 'yellow' | 'red' } {
  const { user, day, week, bleeding, medLog, checkIns, insights } = ctx;
  const t = text.toLowerCase();
  const name = user.name;

  if (EMERGENCY.test(t)) {
    return { level: 'red', text: `${name}, this could be an emergency. Please call 911 now or go to the nearest emergency department. If you are thinking about harming yourself or your baby, call or text 9-8-8 or call 911 right now. You do not have to wait or handle this alone.` };
  }
  if (/(blood pressure|\bbp\b)/.test(t)) {
    const extra = hasBPHistory(user) ? ' With your blood pressure history this matters extra.' : '';
    return { level: 'green', text: `After birth, blood pressure can rise even if it was normal in hospital.${extra} If you have a cuff, log a reading in the check-in. 140/90 or higher: call your provider today. 160/110 or higher, or a severe headache or vision changes: call 911.` };
  }
  if (/(headache|vision|blurry|spots)/.test(t)) {
    const extra = hasBPHistory(user) ? ' With your blood pressure history this matters extra.' : '';
    return { level: 'yellow', text: `A severe headache that will not go away, or blurry vision or spots, is an emergency after birth (call 911). A headache that comes and goes should be reported to your provider today.${extra} If you have a cuff, check your blood pressure and log it in the check-in.` };
  }
  if (/(bleed|blood|period|clot|pad|lochia|flow)/.test(t)) {
    const recent = [...bleeding].sort((a: any, b: any) => b.day - a.day)[0];
    const log = recent ? `Your last log (day ${recent.day}) was "${recent.flow}"${recent.clots !== 'none' ? ' with ' + recent.clots + ' clots' : ''}. ` : '';
    const heavy = insights.heavyStreak >= 3 ? `You have logged heavy bleeding for ${insights.heavyStreak} days, so please call your provider. ` : '';
    return { level: heavy ? 'yellow' : 'green', text: `${bleedingStageNote(day)} ${log}${heavy}Soaking a pad in an hour or large clots plus feeling faint is a 911 call. Keep logging in Track so your doctor can see the pattern.` };
  }
  if (/(tired|exhaust|fatigue|dizz|weak|energy)/.test(t)) {
    const bits: string[] = ['Being very tired is common with a newborn and broken sleep.'];
    if (hasAnemia(user) || insights.heavyStreak >= 1) bits.push('With low iron or heavier bleeding, tiredness and dizziness can also come from anemia.');
    const iron = (user.meds || []).find((m: any) => m.cat === 'iron');
    if (iron) {
      const s = medStatus(iron, medLog, day);
      if (s.missed >= 1) bits.push(`Your iron was last logged ${s.lastText}. ${medWhy('iron')}`);
    }
    if (hasMentalHx(user)) bits.push('Low energy can also be a sign of low mood. Check in with how you are feeling.');
    bits.push('If it keeps up or you feel faint, tell your provider and ask about a blood test.');
    return { level: 'green', text: bits.join(' ') };
  }
  if (/(sad|depress|anxi|cry|numb|overwhelm|hopeless|low mood|lonely|alone|feel(ing)? (really |so |very )?(low|down|empty))/.test(t)) {
    const low = checkIns.filter((c: any) => c.day > day - 7 && c.mood != null && c.mood <= 2).length;
    return { level: low >= 3 ? 'yellow' : 'green', text: `I am sorry it feels this heavy, ${name}. Feelings like this are common and treatable, and you did not cause them. ${low >= 3 ? `You have logged low mood on ${low} of the last 7 days, so please tell your provider. ` : ''}You can message Dr. Chen (perinatal mental health) in the Doctors tab, post anonymously in Community, or call or text 9-8-8 any time. If you ever think about harming yourself or your baby, call 911.` };
  }
  if (/(pill|medic|iron|insulin|injection|dose|missed|forgot)/.test(t)) {
    const lines = (user.meds || []).map((m: any) => {
      const s = medStatus(m, medLog, day);
      return `• ${m.name}: last logged ${s.lastText}${s.lastTime && s.takenToday ? ' at ' + s.lastTime : ''}`;
    });
    return { level: 'green', text: `Here is what you have logged:\n${lines.length ? lines.join('\n') : 'No medications added yet.'}\n\nIf you missed a dose, do not double up. Ask your pharmacist or provider what to do for that medicine.` };
  }
  if (/(breastfeed|latch|milk|pump|nursing|mastitis)/.test(t)) {
    return { level: 'green', text: 'Early soreness and cramping while feeding are common. A latch that hurts the whole feed is worth getting help with. A hard, red, painful breast with fever or chills (possible mastitis) needs a call to your provider today. Nurse Johnson in the Doctors tab can help with lactation questions.' };
  }
  if (/(eat|food|nutrition|diet|hydrat|water|drink)/.test(t)) {
    return { level: 'green', text: `Eat regularly, include iron-rich foods and protein, and drink to thirst (more if you breastfeed). ${hasDiabetes(user) ? 'Because of diabetes, follow the meal and blood sugar plan from your provider. ' : ''}Small, frequent snacks you can eat one-handed help a lot.` };
  }
  if (/(incision|stitch|tear|c-?section|scar|wound)/.test(t)) {
    return { level: 'green', text: `${user.birthType === 'csection' ? 'Support your incision with a pillow when you cough, keep it clean and dry, and avoid heavy lifting.' : 'Rinse after peeing, use ice early, and sit on a cushion.'} Redness, swelling, leaking, foul smell or fever means call your provider.` };
  }
  if (/(sleep|insomnia)/.test(t)) {
    return { level: 'green', text: 'Broken sleep is expected. Sleep when the baby sleeps, share night shifts if you can, and ask for help. If you cannot sleep even when you have the chance, or sleep problems come with low mood, tell your provider.' };
  }
  if (/(week|where am i|stage|what.*expect|normal)/.test(t)) {
    const st = STONES[week - 1];
    return { level: 'green', text: `You are on day ${day}, "${st.name}". ${st.expect}` };
  }
  return { level: 'green', text: `I can help with bleeding, tiredness, mood, medications, feeding, nutrition and recovery. Try asking something like "Is my bleeding normal?" or "Why am I so tired?". I am not a doctor. For anything urgent call 911, and for advice call Health811 (811).` };
}


// ---------- Personalized quests (built from onboarding answers) ----------
export type QuestDef = { key: string; label: string; emoji: string };
export function questsFor(user: any): QuestDef[] {
  const q: QuestDef[] = [
    { key: 'water', label: 'Drank water', emoji: '💧' },
    { key: 'rest', label: 'Rested 20 min', emoji: '😴' },
  ];
  if (hasBPHistory(user)) q.push({ key: 'bp', label: 'Checked blood pressure', emoji: '❤️' });
  if (hasDiabetes(user)) q.push({ key: 'sugar', label: 'Checked blood sugar', emoji: '🩸' });
  if ((user.meds || []).length) q.push({ key: 'meds', label: 'Took my medicines', emoji: '💊' });
  if (user.birthType === 'csection') q.push({ key: 'wound', label: 'Checked my incision', emoji: '🩹' });
  else if (hasText([user.stitches], 'perineal')) q.push({ key: 'wound', label: 'Stitches care (rinse, rest)', emoji: '🧊' });
  if ((user.support || []).includes('Mostly on my own')) q.push({ key: 'help', label: 'Asked someone for help', emoji: '🤝' });
  else if (user.feeding === 'Breastfeeding' || user.feeding === 'Pumping') q.push({ key: 'feed', label: 'Snack + water while feeding', emoji: '🤱' });
  return q.slice(0, 5);
}

// ---------- Levels ----------
export const LEVELS = ['Tiny Joey', 'Little Hopper', 'Brave Bounder', 'Steady Roo', 'Mob Leader', 'Roo Legend'];
export function levelFor(points: number) {
  const idx = Math.min(LEVELS.length - 1, Math.floor(points / 60));
  const base = idx * 60;
  const next = idx === LEVELS.length - 1 ? null : base + 60;
  return { n: idx + 1, title: LEVELS[idx], progress: next ? (points - base) / 60 : 1, toNext: next ? next - points : 0 };
}

// ---------- "Here is what we set up for you" (shown at the end of onboarding) ----------
export function planFor(u: any): { emoji: string; text: string }[] {
  const out: { emoji: string; text: string }[] = [];
  const baby = u.babyName ? u.babyName : 'your baby';
  out.push({ emoji: '🦘', text: `${u.rooName || 'Roo'} will carry ${baby} with you. Your trail starts at day ${u.day || 0}${u.preterm ? `, and we have adjusted for a baby born at ${u.pretermWeeks || '?'} weeks` : ''}.` });
  if (u.birthType === 'csection') out.push({ emoji: '🩹', text: 'C-section recovery tips and an incision check quest.' });
  else if (hasText([u.stitches], 'perineal')) out.push({ emoji: '🧊', text: 'Stitches care tips and a daily care quest.' });
  if (hasBPHistory(u)) out.push({ emoji: '❤️', text: 'Daily blood pressure reminders and urgent warning signs (headache, vision changes).' });
  if (hasDiabetes(u)) out.push({ emoji: '🩸', text: 'Blood sugar reminders and a note about follow-up testing.' });
  if (hasAnemia(u)) out.push({ emoji: '🩸', text: 'We will watch tiredness, dizziness and bleeding together, because they can point to low iron.' });
  if (hasMentalHx(u) || (u.feeling > 0 && u.feeling <= 2)) out.push({ emoji: '💚', text: 'Extra gentle mood check-ins, with 9-8-8 and clinician support one tap away.' });
  if ((u.meds || []).length) out.push({ emoji: '💊', text: `Dose tracking for ${u.meds.length} medicine${u.meds.length > 1 ? 's' : ''}, with a nudge if you miss two days.` });
  if (u.feeding && u.feeding !== 'Not sure yet') out.push({ emoji: '🍼', text: `Feeding tips for ${u.feeding.toLowerCase()}.` });
  if ((u.support || []).includes('Mostly on my own')) out.push({ emoji: '🫂', text: 'Community suggestions and reminders that asking for help counts as a quest.' });
  if (u.confusion?.trim()) out.push({ emoji: '💬', text: `Your question is saved for your care team: "${u.confusion.trim().slice(0, 70)}${u.confusion.length > 70 ? '...' : ''}"` });
  out.push({ emoji: '⏰', text: `A gentle ${(u.checkinTime || 'Evening').toLowerCase()} check-in each day to grow your streak.` });
  return out;
}

// ---------- Community: tags that matter most to this user ----------
export function forYouTags(u: any): string[] {
  const t = new Set<string>();
  if (hasMentalHx(u) || u.feeling <= 2) { t.add('Feelings'); t.add('Mood'); }
  if (u.feeding && u.feeding !== 'Formula') t.add('Feeding');
  if (u.birthType === 'csection' || hasText([u.stitches], 'perineal')) t.add('Recovery');
  if (u.sleep === 'Under 3 hours' || u.goals?.includes('Sleep')) t.add('Sleep');
  if (u.goals?.includes('Tracking bleeding / periods')) t.add('Bleeding');
  return [...t];
}
