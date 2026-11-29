// Content: trail stones, credible-source facts, demo patients, forum seeds, clinicians.
export const STONES = [
  {
    week: 1, name: 'Rest & Heal', emoji: '🌱', badge: 'First Sprout', stage: 'Early recovery (days 1–7)',
    expect: 'Heavy bleeding that lightens, afterpains, soreness, milk coming in, and very little sleep.',
    natural: { title: "What's normal in Week 1", body: 'Bleeding like a heavy period that slowly lightens is normal. So are cramping while feeding (afterpains) and soreness where you may have torn or had stitches. Rest, ice packs and warm sitz baths help.' },
    csection: { title: "What's normal in Week 1", body: 'Incision tenderness and light bleeding are normal. Hold a pillow against the incision when you cough, take short walks to help prevent clots, and do not lift anything heavier than your baby.' },
    quiz: { q: 'Which one needs 911 right now?', options: ['Cramping while feeding', 'Soaking a pad every hour', 'Feeling very tired'], answer: 1, why: 'Soaking a pad in an hour or less can mean dangerous bleeding. Cramping and tiredness are common.' },
  },
  {
    week: 2, name: 'Finding Rhythm', emoji: '💧', badge: 'Hydration Hero', stage: 'Early recovery (week 2)',
    expect: 'Baby blues (tearfulness, mood swings), bleeding turning pink or brown, and learning feeding.',
    natural: { title: 'Baby blues vs. postpartum depression', body: 'Tearfulness and mood swings in the first two weeks are common ("baby blues"). If sadness is heavy, lasts longer than two weeks, or you cannot cope, it may be postpartum depression. It is common and treatable.' },
    csection: { title: 'Baby blues vs. postpartum depression', body: 'Tearfulness and mood swings in the first two weeks are common ("baby blues"). If sadness is heavy, lasts longer than two weeks, or you cannot cope, it may be postpartum depression. It is common and treatable.' },
    quiz: { q: 'Baby blues usually fade within about...', options: ['2 weeks', '6 months', 'They never fade'], answer: 0, why: 'Baby blues usually settle in about two weeks. Longer or heavier sadness deserves a call to your provider.' },
  },
  {
    week: 3, name: 'First Check-In', emoji: '📋', badge: 'Prepared Patient', stage: 'Early recovery (week 3)',
    expect: 'Your first provider contact, more energy on some days, and lighter bleeding.',
    natural: { title: 'Your 3-week provider contact', body: 'ACOG recommends first contact with your provider within 3 weeks. Blood pressure can rise in the first week or so after birth, and preeclampsia can appear after delivery. Headache plus vision changes is urgent.' },
    csection: { title: 'Your 3-week provider contact', body: 'ACOG recommends first contact with your provider within 3 weeks. Ask about your incision healing, pain control and blood pressure. Headache plus vision changes is urgent.' },
    quiz: { q: 'Severe headache with blurry vision after birth. What do you do?', options: ['Call 911 or go to the ER', 'Wait until tomorrow', 'Take a nap'], answer: 0, why: 'This can be a sign of dangerously high blood pressure. Get emergency care now.' },
  },
  {
    week: 4, name: 'Growing Stronger', emoji: '🦵', badge: 'Legs Up', stage: 'Early recovery (week 4)',
    expect: 'Gentle movement feels better, pelvic floor work can begin (ask your provider), and sleep is still broken.',
    natural: { title: 'Blood clot warning signs', body: 'The weeks after birth raise clot risk. A leg that is swollen, red, warm or painful (usually just one side) needs prompt care. Chest pain or trouble breathing is a 911 call.' },
    csection: { title: 'Blood clot warning signs', body: 'Clot risk is higher after a C-section. Keep walking, and get care fast for a leg that is swollen, red, warm or painful. Chest pain or trouble breathing is a 911 call.' },
    quiz: { q: 'One calf is swollen, red and painful. What is the best next step?', options: ['Massage it', 'Contact your provider today', 'Ignore it'], answer: 1, why: 'Do not massage it. It could be a clot, so get checked promptly.' },
  },
  {
    week: 5, name: 'Almost There', emoji: '💚', badge: 'Brave Heart', stage: 'Early recovery (week 5)',
    expect: 'Mood can dip as visitors stop coming. Anxiety and worries are common to check on.',
    natural: { title: 'Mental health support', body: 'Anxiety, intrusive worries and anger can be part of postpartum mood problems too. In Canada you can call or text 9-8-8 for crisis support, or call Health811 (811) for advice.' },
    csection: { title: 'Mental health support', body: 'Anxiety, intrusive worries and anger can be part of postpartum mood problems too. In Canada you can call or text 9-8-8 for crisis support, or call Health811 (811) for advice.' },
    quiz: { q: 'Which is true about postpartum depression?', options: ['Only happens in week 1', 'Can start any time in the first year and is treatable', 'Means you are a bad parent'], answer: 1, why: 'It can show up any time in the first year, it is not your fault, and help works.' },
  },
  {
    week: 6, name: 'Full Check-Up', emoji: '🏆', badge: 'Trail Complete', stage: 'End of early recovery (week 6)',
    expect: 'A 6-week visit, bleeding usually finished, and questions about contraception, sex and exercise.',
    natural: { title: 'Prepare for your comprehensive visit', body: 'ACOG says your comprehensive visit should happen no later than 12 weeks. Bring your summary. Ask about blood pressure, mood, contraception, pelvic floor and long-term health.' },
    csection: { title: 'Prepare for your comprehensive visit', body: 'ACOG says your comprehensive visit should happen no later than 12 weeks. Bring your summary. Ask about incision healing, blood pressure, mood, contraception and long-term health.' },
    quiz: { q: 'The comprehensive postpartum visit should happen...', options: ['Only if something is wrong', 'No later than 12 weeks', 'After one year'], answer: 1, why: 'Postpartum care is an ongoing process, and the full visit should be no later than 12 weeks.' },
  },
  {
    week: 7, name: 'The Fourth Trimester', emoji: '🌸', badge: 'Bloom', stage: 'Extended phase (6–12+ weeks)',
    expect: 'Care continues: mood and anxiety screening, long-term health (blood pressure, diabetes), sleep, pelvic floor, sex and contraception.',
    natural: { title: 'Care does not end at 6 weeks', body: 'ACOG describes postpartum as an ongoing "fourth trimester". Mood and anxiety can appear or continue through the first year, and long-term health like blood pressure and diabetes risk needs follow-up.' },
    csection: { title: 'Care does not end at 6 weeks', body: 'ACOG describes postpartum as an ongoing "fourth trimester". Keep asking about incision comfort, mood, blood pressure and long-term health through the first year.' },
    quiz: { q: 'Which belongs in fourth-trimester care?', options: ['Only a weight check', 'Mood and anxiety screening plus long-term health planning', 'Nothing until the baby is 1'], answer: 1, why: 'Continuing care covers mood, physical recovery and long-term health.' },
  },
];

// Credible-source facts. `stone` is the week/stone they belong to. All links open the source.
export const FACTS = [
  { stone: 1, text: 'In Ontario, about 29% of severe maternal complications happened after birth, up to 6 weeks postpartum. That is why the first weeks at home matter.', source: 'CMAJ 2026, Rajasingham et al.', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Severe+maternal+morbidity+from+conception+to+6+weeks+postpartum+in+Ontario' },
  { stone: 1, text: 'Postpartum bleeding that soaks a pad in an hour is a warning sign. Heavy bleeding is estimated to affect 5 to 6% of hospital births in Canada.', source: 'Public Health Agency of Canada', url: 'https://www.canada.ca/en/public-health/services/publications/healthy-living/infographic-postpartum-health-canada.html' },
  { stone: 2, text: 'Baby blues are very common. Estimates of how many new mothers have them range from 15% to 84%, so you are far from alone.', source: 'Public Health Agency of Canada', url: 'https://www.canada.ca/en/public-health/services/publications/healthy-living/infographic-postpartum-health-canada.html' },
  { stone: 2, text: 'After a short hospital education session, mothers who could correctly name postpartum warning signs rose from 30% to 60%. Learning them works.', source: 'BMJ Open Quality 2022, de los Reyes et al.', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=AWHONN+postpartum+discharge+education+patient+knowledge+sustainability' },
  { stone: 3, text: 'In a trial, 92% of mothers using text-message blood pressure monitoring sent a reading within 10 days, compared with 44% of those told to go to the office.', source: 'BMJ Quality & Safety 2018 (randomized trial)', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=text-based+remote+monitoring+postpartum+hypertension+randomized' },
  { stone: 3, text: 'ACOG recommends first contact with your provider within 3 weeks of birth, and a full visit no later than 12 weeks.', source: 'ACOG: Optimizing Postpartum Care', url: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2018/05/optimizing-postpartum-care' },
  { stone: 4, text: 'Urgent warning signs, like chest pain, severe headache or a swollen painful leg, can show up any time during pregnancy and up to a year after.', source: 'CDC: Hear Her / Urgent Maternal Warning Signs', url: 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html' },
  { stone: 4, text: 'About 1 in 10 breastfeeding mothers get mastitis, a painful breast infection. Fever with a hard red breast should be checked.', source: 'Public Health Agency of Canada', url: 'https://www.canada.ca/en/public-health/services/publications/healthy-living/infographic-postpartum-health-canada.html' },
  { stone: 5, text: 'Postpartum anxiety and depression can start at any point in the first year, not just in the first weeks.', source: 'SOGC guideline on perinatal mood and anxiety disorders', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=SOGC+identification+and+treatment+of+perinatal+mood+and+anxiety+disorders' },
  { stone: 5, text: "Many Canadian clinicians report gaps in follow-up for perinatal mental health. Checking in on your mood tells your care team what you can't always say out loud.", source: 'Canadian qualitative study on perinatal mental health gaps, 2023', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Examining+the+gaps+in+perinatal+mental+health+care+Canadian+qualitative+study' },
  { stone: 6, text: 'Postpartum care is a process, not a single visit. ACOG recommends tailoring care to each mother and checking in again by 12 weeks.', source: 'ACOG: Optimizing Postpartum Care', url: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2018/05/optimizing-postpartum-care' },
  { stone: 6, text: 'Of women who had gestational diabetes, 16% to 30% go on to develop type 2 diabetes within 5 to 10 years, so follow-up testing matters.', source: 'Public Health Agency of Canada', url: 'https://www.canada.ca/en/public-health/services/publications/healthy-living/infographic-postpartum-health-canada.html' },
  { stone: 7, text: 'WHO recommends routine postnatal check-ups around 48–72 hours, 7–14 days, and 6 weeks after birth.', source: 'World Health Organization', url: 'https://www.who.int/publications/i/item/9789240045989' },
  { stone: 7, text: 'The "fourth trimester" runs through at least 12 weeks and covers sleep, mood, pelvic floor, sex and contraception, and long-term health.', source: 'ACOG: Optimizing Postpartum Care', url: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2018/05/optimizing-postpartum-care' },
];

export const MED_CATALOG = [
  { name: 'Iron supplement', kind: 'pill', cat: 'iron' },
  { name: 'Prenatal / postnatal vitamin', kind: 'pill', cat: 'vitamin' },
  { name: 'Blood pressure medication', kind: 'pill', cat: 'bp' },
  { name: 'Antidepressant / anxiety medication', kind: 'pill', cat: 'mental' },
  { name: 'Insulin / diabetes medication', kind: 'injection', cat: 'diabetes' },
  { name: 'Blood thinner injection', kind: 'injection', cat: 'bloodthinner' },
  { name: 'Pain relief (as prescribed)', kind: 'pill', cat: 'pain' },
  { name: 'Birth control', kind: 'pill', cat: 'birthcontrol' },
];

export const PREGNANCY_ISSUES = ['Preeclampsia / high blood pressure', 'Gestational diabetes', 'Heavy bleeding', 'Infection', 'Preterm labour', 'Placenta problems', 'Blood clot', 'Other complication'];
export const CONDITIONS = ['Diabetes', 'High blood pressure', 'Anemia (low iron)', 'Thyroid condition', 'Immune / autoimmune condition', 'Asthma', 'Heart condition', 'Other'];
export const MENTAL = ['Depression', 'Anxiety', 'Postpartum depression (before)', 'Other', 'None that I know of'];
export const GOALS = ['Breastfeeding', 'Nutrition', 'Mental health', 'A support system', 'Understanding my discharge instructions', 'Tracking bleeding / periods', 'Managing medications', 'Sleep'];
export const STITCHES = ['No stitches', 'Perineal (vaginal tear / episiotomy)', 'C-section incision', 'Not sure'];

// Flagged reports only come from the person using the app (no fictional patients).
export const SEED_QUEUE: any[] = [];

export const FORUM_SEED: any[] = [
  { id: 'p1', board: 'moms', author: '🌻 Quiet Sunflower', tag: 'Feelings', text: "Week 3 and I cried in the shower again. Everyone says I should be so happy. Does anyone else feel this way?", reactions: { '❤️': 14, '🤗': 22, '💪': 6 }, replies: [
    { id: 'r1', author: '🦋 Gentle Moth', text: "You're not alone. Week 3 was my hardest too. It got easier, and talking to my nurse really helped.", likes: 8 },
    { id: 'r1b', parent: 'r1', author: '🌻 Quiet Sunflower', text: 'Thank you. I think I needed to hear that. Did you tell your nurse straight away?', likes: 3 },
    { id: 'r1c', parent: 'r1', author: '🦋 Gentle Moth', text: 'Not at first. I waited two weeks and wish I had said something sooner. A short message is enough.', likes: 5 },
  ] },
  { id: 'p2', board: 'moms', author: '🌙 Night Owl', tag: 'Feeding', text: 'Cluster feeding at 2am again. What helped you stay sane? Any snack ideas for one hand?', reactions: { '❤️': 9, '🤗': 5, '💪': 11 }, replies: [
    { id: 'r2', author: '🍀 Lucky Clover', text: 'Trail mix and a big water bottle by the chair. Also audio books!', likes: 6 },
    { id: 'r2b', author: '🌷 Little Tulip', text: 'Cheese sticks and bananas. I put a basket by the nursing chair at night.', likes: 4 },
  ] },
  { id: 'p3', board: 'moms', author: '🌸 Soft Peony', tag: 'Recovery', text: 'C-section recovery day 10. Anyone else feel like they are healing slower than they "should"?', reactions: { '❤️': 18, '🤗': 12, '💪': 20 }, replies: [
    { id: 'r3a', author: '🍃 Calm Willow', text: 'Day 10 for me felt the same. Around week 3 I felt like a different person. Short walks helped.', likes: 7 },
  ] },
  { id: 'p6', board: 'moms', author: '🌙 Night Owl', tag: 'Sleep', text: 'My baby only sleeps on me. How do you get any rest at all?', reactions: { '❤️': 6, '🤗': 9, '💪': 4 }, replies: [] },
  { id: 'p4', board: 'clinicians', author: '🌸 Soft Peony', tag: 'Bleeding', text: 'My bleeding got heavier again on day 9 after I walked a lot. Is that normal?', reactions: { '❤️': 3, '🤗': 1, '💪': 0 }, replies: [{ id: 'r3', author: 'Nurse Johnson, RN', role: 'clinician', text: 'A little more bleeding after activity can happen, and it should ease with rest. If you soak a pad in an hour, pass large clots, or feel faint, call 911. Otherwise message us through the Chat tab and we can review your bleeding log.', likes: 9 }] },
  { id: 'p5', board: 'clinicians', author: '🌻 Quiet Sunflower', tag: 'Mood', text: 'How do I know if it is baby blues or something more?', reactions: { '❤️': 7, '🤗': 2, '💪': 1 }, replies: [{ id: 'r4', author: 'Dr. Chen, perinatal mental health', role: 'clinician', text: 'Baby blues usually ease within two weeks. If sadness is heavy, lasts longer, or you feel unable to cope, please reach out. It is common and treatable. In Canada, call or text 9-8-8 any time.', likes: 12 }] },
];

// Gentle auto-replies so a new post never sits unanswered in the demo.
export const PEER_REPLIES: Record<string, string[]> = {
  Feelings: ['Sending you a hug. What you are feeling is so common, and you are not doing it wrong.', 'I felt this too. It does get lighter. Be gentle with yourself today.'],
  Feeding: ['It took us a few weeks to find a rhythm. A lactation nurse made a big difference for me.', 'Same here! A water bottle and a snack within reach changed my nights.'],
  Recovery: ['Healing is not a straight line. Rest counts as progress.', 'I was slower than I expected too. Check in with your provider if anything worries you.'],
  Sleep: ['Trade shifts if you can, even for one 4-hour stretch. It helped me so much.', 'It is brutal. Sleeping when the baby sleeps felt impossible, but one nap a day helped a bit.'],
  Bleeding: ['If it worries you, log it in Track and message the nurse. It is always okay to ask.'],
  Mood: ['Thank you for saying it out loud. That is brave. Please tell your provider how you are feeling.', 'You are not alone. Many of us have been there, and it got better with support.'],
};
export const PEER_NAMES = ['🦋 Gentle Moth', '🍀 Lucky Clover', '🍃 Calm Willow', '🌷 Little Tulip'];
export const CLIN_REPLY = { author: 'Nurse Johnson, RN', role: 'clinician', text: 'Thank you for asking. In general this is common, but everyone is different. Please message us in the Chat tab so we can look at your logs. If you have heavy bleeding, chest pain, a severe headache or thoughts of harming yourself, call 911 or 9-8-8 right away.' };

export const CLINICIANS = [
  { id: 'd1', name: 'Nurse Johnson, RN', role: 'Postpartum & lactation nurse', status: 'Online now', slot: 'Chat now' },
  { id: 'd2', name: 'Dr. Patel', role: 'OB-GYN', status: 'Next opening today 3:30 pm', slot: 'Today 3:30 pm' },
  { id: 'd3', name: 'Dr. Chen', role: 'Perinatal mental health', status: 'Next opening tomorrow 10:00 am', slot: 'Tomorrow 10:00 am' },
];

export const REWARDS = [
  { id: 'scarf', name: '🧣 Scarf for Roo', cost: 40 },
  { id: 'sunflower', name: '🌻 Flower for Roo + garden', cost: 60 },
  { id: 'rainbow', name: '🌈 Rainbow garden background', cost: 100 },
  { id: 'wrapped', name: '🎁 Recovery Wrapped recap card', cost: 150 },
  { id: 'donate', name: '💜 Pay it forward: support a local postpartum program (mock)', cost: 200 },
];

// Onboarding choices for personalization
export const FEEDING = ['Breastfeeding', 'Pumping', 'Formula', 'A mix of these', 'Not sure yet'];
export const SUPPORT = ['Partner at home', 'Family nearby', 'Friends', 'Doula / midwife', 'Mostly on my own'];
export const SLEEP = ['Under 3 hours', '3 to 5 hours', '5+ hours'];
export const CHECKIN_TIMES = ['Morning', 'Afternoon', 'Evening'];

// Badge shelf. `stone` badges are earned from the trail boss checks; the rest are earned by doing.
export const BADGE_DEFS = [
  { id: 'First Sprout', emoji: '🌱', how: 'Pass the Week 1 boss check' },
  { id: 'Hydration Hero', emoji: '💧', how: 'Pass the Week 2 boss check' },
  { id: 'Prepared Patient', emoji: '📋', how: 'Pass the Week 3 boss check' },
  { id: 'Legs Up', emoji: '🦵', how: 'Pass the Week 4 boss check' },
  { id: 'Brave Heart', emoji: '💚', how: 'Pass the Week 5 boss check' },
  { id: 'Trail Complete', emoji: '🏆', how: 'Pass the Week 6 boss check' },
  { id: 'Bloom', emoji: '🌸', how: 'Pass the Week 7 boss check' },
  { id: 'Joey Hop', emoji: '🐾', how: 'Check in 3 days in a row' },
  { id: 'Week Warrior', emoji: '🔥', how: 'Check in 7 days in a row' },
  { id: 'Kind Roo', emoji: '🤝', how: 'Reply to another mom in Community' },
  { id: 'Green Thumb', emoji: '🌷', how: 'Finish all quests in one day' },
  { id: 'Roo Ready', emoji: '🦘', how: 'Finish your personalized setup' },
];
