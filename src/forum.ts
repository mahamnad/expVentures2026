// All posts, replies, notes and Q&A below are FICTIONAL sample content for the demo.
// Clinician notes and answers are examples only and need review by a real clinician before use.
// Merged from the `frontend` branch: anonymous topic forums, Ask-a-clinician library and safety screening.

export type Topic = { id: string; emoji: string; title: string; blurb: string; note: string };
export type QA = { id: string; category: string; q: string; a: string; by: string };

export const ASK_CATEGORIES = [
  'Healing & pain',
  'Bleeding',
  'Feeding',
  'Mood & mental health',
  'Intimacy & body',
  'Medications',
  'Something else',
];

// ---------- anonymous names ----------
const ADJ = ['Quiet', 'Gentle', 'Soft', 'Warm', 'Sunny', 'Little', 'Still', 'Blue', 'Amber', 'Paper', 'Moonlit', 'Cozy'];
const NOUN = ['Lantern', 'Willow', 'Fern', 'Moth', 'Heron', 'Pond', 'Ember', 'Wren', 'Oak', 'Reed', 'Pear', 'Crane'];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
export const newHandle = () => `${pick(ADJ)} ${pick(NOUN)}`;

// ---------- safety screening (runs on every post, reply and question) ----------
// Rules, not AI. Order matters: crisis first, then urgent symptoms, then medicine advice.
const CRISIS =
  /(hurt myself|harm myself|kill myself|suicid|end it all|end my life|want to die|better off without me|hurt my baby|harm my baby|hurt the baby|harm the baby)/i;
const URGENT =
  /(can'?t breathe|trouble breathing|shortness of breath|chest pain|seizure|passed out|passing out|fainted|soaking (a|through)|soaked (a|through)|large clots|severe headache|headache that (won'?t|doesn'?t)|blurr(y|ed) vision|vision (changes|is)|bleeding (a lot|heavily|won'?t stop))/i;
const MEDICINE = /(\b\d+\s?(mg|mcg|ml)\b|dosage|\bdoses?\b|prescription|you should (take|try taking)|just take)/i;

export type ScreenResult = 'crisis' | 'urgent' | 'medicine' | null;

export function screenText(text: string, opts: { medicine?: boolean } = { medicine: true }): ScreenResult {
  if (CRISIS.test(text)) return 'crisis';
  if (URGENT.test(text)) return 'urgent';
  if (opts.medicine !== false && MEDICINE.test(text)) return 'medicine';
  return null;
}

// ---------- seed helpers (converted to the shared forum model used by community.tsx) ----------
type Rx = [number, number, number]; // love, me-too, helped
const R = (r: Rx) => ({ '❤️': r[0], '🤗': r[1], '💪': r[2] });
const reply = (id: string, author: string, text: string, r: Rx = [0, 0, 0]) => ({ id, author, text, likes: r[0] });
const post = (id: string, topicId: string, author: string, _intent: string, when: string, text: string, r: Rx, replies: any[] = []) => ({
  id, board: 'topics', tag: topicId, author, when, text, reactions: R(r), reacted: [] as string[], replies,
});

// ---------- topics ----------
export const TOPICS: Topic[] = [
  {
    id: 'leaking',
    emoji: '💧',
    title: 'Leaking and bladder worries',
    blurb: 'Leaking when you cough, laugh or run for the bathroom.',
    note:
      "Leaking urine after birth is very common, and it's not something you have to put up with. Pelvic floor exercises and pelvic floor physiotherapy help many people. Tell your care team at your next visit, or ask here. Contact your care team soon if you can't pass urine, it burns, or you have a fever.",
  },
  {
    id: 'intimacy',
    emoji: '💞',
    title: 'Sex and intimacy',
    blurb: "Not wanting to be touched, pain, or not feeling like yourself.",
    note:
      "There's no right time to start again. Many people wait until bleeding has eased and they feel ready, and it's common for sex to feel different at first, including dryness while breastfeeding. Pain that doesn't ease is worth mentioning to your care team. Ovulation can return before your first period, so ask about contraception if you want to avoid pregnancy.",
  },
  {
    id: 'scary',
    emoji: '🌧️',
    title: "Scary thoughts I didn't ask for",
    blurb: 'Sudden frightening images or worries about your baby.',
    note:
      "Unwanted, frightening thoughts are common after birth, especially with anxiety, and having them doesn't mean you will act on them. They are treatable, so please tell your care team. If you ever feel you might act on thoughts of harming yourself or your baby, call or text 9-8-8, or call 911, right away.",
  },
  {
    id: 'bonding',
    emoji: '🤍',
    title: 'Not feeling bonded yet',
    blurb: "When the rush of love didn't arrive the way you expected.",
    note:
      "Many mothers don't feel an instant rush of love, and bonding can build over weeks. Exhaustion, a hard birth or low mood can get in the way. If the feeling lasts, comes with sadness or numbness, or you feel detached from your baby, tell your care team. Help works.",
  },
  {
    id: 'body',
    emoji: '🪞',
    title: 'My body and how I feel about it',
    blurb: "Not recognizing yourself, or feeling pressure to 'bounce back'.",
    note:
      "Your body has been through a major change, and mixed feelings about it are common. Healing takes longer than most people expect. If thoughts about food, weight or your body are taking over, or you are restricting food, tell your care team.",
  },
  {
    id: 'feeding',
    emoji: '🍼',
    title: "Feeding isn't going how I hoped",
    blurb: 'Guilt, pain, dread, or changing your plan.',
    note:
      "However you feed your baby, a fed baby is the goal, and struggling with feeding is not a failure. Lactation consultants and public health nurses can help with latch, supply and pain. A fever with a hard, red, painful area on the breast, or pain that keeps getting worse, should be checked soon.",
  },
  {
    id: 'anger',
    emoji: '🔥',
    title: 'Anger and resentment',
    blurb: "Feeling rage, or like you're doing it all alone.",
    note:
      "Irritability and anger can be a sign of exhaustion, stress, or a mood condition like postpartum anxiety or depression, not only sadness. It's worth mentioning to your care team. If you ever feel unsafe at home, tell your care team privately. If you worry you might hurt someone, step away safely and call or text 9-8-8.",
  },
  {
    id: 'pain',
    emoji: '🩹',
    title: 'Stitches, hemorrhoids and embarrassing pain',
    blurb: "The things nobody wants to say at the check-up.",
    note:
      "Soreness from tears, stitches and hemorrhoids is common. Cool packs and sitz baths are often suggested, but ask your care team what is right for you. Contact them if pain is getting worse, you notice a bad smell or pus, or you have a fever.",
  },
  {
    id: 'birth',
    emoji: '🥀',
    title: "The birth didn't go as planned",
    blurb: 'Fear, grief or flashbacks after a hard birth.',
    note:
      "A frightening or disappointing birth can leave real hurt, and your feelings are valid even if everyone says 'at least you're both fine'. Flashbacks, nightmares or avoiding reminders for more than a few weeks are worth telling your care team about. Support is available.",
  },
];

// ---------- seed posts ----------
export const TOPIC_POSTS: any[] = [
  // leaking
  post('l1', 'leaking', 'Warm Ember', 'heard', '2 days ago',
    "I'm 7 weeks in and I leak every time I sneeze. I've been wearing pads to the grocery store and hoping nobody notices. I haven't told anyone, not even my partner.",
    [24, 41, 6],
    [
      reply('l1a', 'Amber Wren', 'Me too. I thought it was only me for months. Saying it out loud to my nurse was the hardest part and the easiest.', [12, 9, 4]),
      reply('l1b', 'Still Pond', "You're not gross and you're not broken. Sending you so much love.", [15, 2, 0]),
    ]),
  post('l2', 'leaking', 'Quiet Fern', 'tips', '4 days ago',
    "Has anyone been referred to a pelvic floor physio? I'm nervous about what an appointment is like.",
    [9, 14, 3],
    [reply('l2a', 'Gentle Oak', 'I was nervous too. Mine explained everything first and I could say stop any time. Worth asking your care team for a referral.', [18, 3, 11])]),

  // intimacy
  post('i1', 'intimacy', 'Moonflower', 'heard', 'Yesterday',
    "It's been 10 weeks and I don't want to be touched at all. I love my partner. I just feel like my body isn't mine right now, and I feel so guilty.",
    [30, 52, 8],
    [
      reply('i1a', 'Paper Crane', "Same. I'm touched out by the baby all day. It helped to tell my partner it's about being tired, not about him.", [14, 12, 9]),
      reply('i1b', 'Blue Heron', 'No timeline, no rules. You get to decide.', [20, 6, 3]),
    ]),
  post('i2', 'intimacy', 'Sunny Pear', 'tips', '3 days ago',
    "First time trying again and it hurt more than I expected. I'm too embarrassed to bring it up at my check-up.",
    [11, 19, 2],
    [reply('i2a', 'Little Moth', "It hurt for me too and I almost didn't mention it. My nurse wasn't embarrassed at all. Worth asking.", [16, 7, 12])]),

  // scary
  post('s1', 'scary', 'Soft Willow', 'heard', 'Yesterday',
    "Last night I had a picture in my head of dropping the baby on the stairs. It came out of nowhere and I couldn't stop shaking. I would never. Why is my brain doing this?",
    [35, 44, 10],
    [
      reply('s1a', 'Tall Reed', "I get these too. I was terrified to tell anyone. When I finally told my nurse, she took it seriously and kindly. You're not a bad mom.", [22, 18, 14]),
      reply('s1b', 'Little Moth', 'Sending love. Please tell your care team. You deserve support with this.', [19, 5, 6]),
    ]),
  post('s2', 'scary', 'Amber Wren', 'tips', '5 days ago',
    "Does anyone else check that the baby is breathing over and over, even when they're fine? I can't stop, and I haven't slept more than an hour at a time in days.",
    [13, 33, 4],
    [reply('s2a', 'Warm Ember', 'Yes. It got a lot better after I told my doctor. You deserve sleep and real help.', [17, 10, 9])]),

  // bonding
  post('b1', 'bonding', 'Little Moth', 'heard', '2 days ago',
    "Everyone says they fell in love instantly. I looked at my baby and felt... nothing. Just tired. It's been three weeks and I'm scared something is wrong with me.",
    [38, 47, 9],
    [
      reply('b1a', 'Still Pond', 'It took me about two months to feel it. Looking back I was so tired and sore. Be gentle with yourself.', [21, 15, 8]),
      reply('b1b', 'Quiet Fern', "Telling your care team can help, especially if the numbness is part of feeling low. You're not alone.", [14, 6, 7]),
    ]),
  post('b2', 'bonding', 'Gentle Oak', 'tips', '6 days ago',
    "What helped you feel closer to your baby when it didn't come naturally?",
    [10, 16, 5],
    [
      reply('b2a', 'Blue Heron', 'Skin to skin, and talking to her while I did chores. Small, boring things.', [9, 4, 10]),
      reply('b2b', 'Moonflower', 'Letting my partner take a feed so I could nap. Rested me felt more like me.', [8, 5, 7]),
    ]),

  // body
  post('y1', 'body', 'Paper Crane', 'heard', 'Yesterday',
    "I caught myself in the mirror and cried. I don't recognize myself. People keep saying 'at least the baby is healthy' and I feel awful for being sad about my body.",
    [29, 48, 6],
    [
      reply('y1a', 'Sunny Pear', 'Both can be true. You can love your baby and still grieve your body.', [25, 11, 8]),
      reply('y1b', 'Soft Willow', 'Me too. Not recognizing yourself is real.', [11, 14, 1]),
    ]),
  post('y2', 'body', 'Tall Reed', 'tips', '4 days ago',
    "I'm 5 weeks postpartum and already feeling pressure to 'bounce back'. How do you tune it out?",
    [12, 22, 3],
    [reply('y2a', 'Warm Ember', 'I muted every account that made me feel bad. Instant relief.', [15, 6, 13])]),

  // feeding
  post('f1', 'feeding', 'Blue Heron', 'heard', '3 days ago',
    'I switched to formula after two weeks of pain and tears. A stranger lectured me and I have felt ashamed ever since.',
    [36, 40, 7],
    [
      reply('f1a', 'Amber Wren', "A fed baby is a loved baby. I'm so sorry that happened to you.", [23, 9, 5]),
      reply('f1b', 'Still Pond', 'You made a hard choice for your family. Proud of you.', [19, 4, 3]),
    ]),
  post('f2', 'feeding', 'Moonflower', 'tips', '1 week ago',
    'Is anyone else dreading every feed? I love my baby but my stomach drops when she cries to eat.',
    [12, 27, 4],
    [reply('f2a', 'Quiet Fern', 'I felt this. Talking to a lactation consultant changed it for me, and it is okay to ask for help.', [13, 8, 11])]),

  // anger
  post('a1', 'anger', 'Warm Ember', 'heard', 'Yesterday',
    "I screamed into a pillow at 3am because my partner slept through the baby crying. I'm angry all the time and I'm so ashamed of it.",
    [26, 45, 5],
    [
      reply('a1a', 'Gentle Oak', 'I was furious all the time too. When I told my doctor, it turned out I needed more support than I realized.', [18, 12, 10]),
      reply('a1b', 'Paper Crane', "You're exhausted, not a bad person.", [16, 7, 1]),
    ]),
  post('a2', 'anger', 'Soft Willow', 'tips', '5 days ago',
    'How do you ask your partner for help without it turning into a fight?',
    [8, 17, 2],
    [reply('a2a', 'Paper Crane', "We started a 10 minute 'tag out' at 5pm every day. It gave me something to look forward to.", [12, 5, 9])]),

  // pain
  post('t1', 'pain', 'Still Pond', 'heard', '2 days ago',
    "I had a bad tear and I'm too embarrassed to look or even ask about it. Every time I sit it hurts, so I've been avoiding the bathroom.",
    [20, 31, 4],
    [
      reply('t1a', 'Little Moth', 'I avoided it too until I mentioned it at my visit. They looked and reassured me. Please ask, this is what they are there for.', [17, 8, 12]),
      reply('t1b', 'Tall Reed', 'Big hug. Embarrassment is so normal here.', [10, 6, 0]),
    ]),
  post('t2', 'pain', 'Amber Wren', 'tips', '1 week ago',
    'Hemorrhoids are the worst. Does it get better? Nobody warned me about this.',
    [7, 25, 3],
    [reply('t2a', 'Sunny Pear', 'Mine settled down after a few weeks. A nurse gave me tips, so it is worth asking.', [9, 5, 8])]),

  // birth
  post('g1', 'birth', 'Quiet Fern', 'heard', '3 days ago',
    "My birth was scary and I felt completely out of control. Everyone says 'but you're both fine.' I can't stop replaying it and I feel guilty for not being grateful.",
    [41, 46, 8],
    [
      reply('g1a', 'Blue Heron', "Being fine doesn't mean it wasn't traumatic. Your feelings count.", [28, 10, 6]),
      reply('g1b', 'Moonflower', 'I talked to someone afterward and it helped so much. You deserve that too.', [17, 8, 12]),
    ]),
  post('g2', 'birth', 'Gentle Oak', 'tips', '6 days ago',
    'Has anyone gone over their birth with their care team afterward? I am curious what that is like.',
    [9, 13, 4],
    [reply('g2a', 'Paper Crane', 'Mine offered a birth debrief and it helped me understand what happened.', [11, 4, 9])]),
];

// ---------- clinician Q&A library (sample) ----------
export const PUBLIC_QA: QA[] = [
  {
    id: 'qa1', category: 'Bleeding', by: 'Postpartum nurse (sample)',
    q: 'How long should bleeding last, and what counts as too much?',
    a: "Bleeding after birth often lasts several weeks and slowly gets lighter. Call us or go to the emergency room if you soak a pad in an hour, pass large clots, or feel faint or dizzy. If it gets heavier again after it had eased, tell your care team.",
  },
  {
    id: 'qa2', category: 'Mood & mental health', by: 'Family doctor (sample)',
    q: 'Is it normal to cry for no reason in the first week?',
    a: "Tearfulness, mood swings and feeling overwhelmed are common in the first two weeks and usually ease. If low mood, worry or numbness lasts longer, gets worse, or you have thoughts of harming yourself or your baby, tell your care team right away or call or text 9-8-8.",
  },
  {
    id: 'qa3', category: 'Intimacy & body', by: 'Midwife (sample)',
    q: 'When is it safe to have sex again?',
    a: "There's no single date. Many people wait until bleeding has eased and they feel ready, often around a visit with their care team. Dryness is common, especially when breastfeeding. Ovulation can return before your first period, so ask about contraception if you want to avoid pregnancy.",
  },
  {
    id: 'qa4', category: 'Healing & pain', by: 'Postpartum nurse (sample)',
    q: 'I leak urine when I cough or laugh. Will it go away?',
    a: "It's common and often improves, especially with pelvic floor exercises. A pelvic floor physiotherapist can help if it doesn't. Call us if you can't pass urine, it burns, or you have a fever.",
  },
  {
    id: 'qa5', category: 'Feeding', by: 'Lactation consultant (sample)',
    q: 'My nipples are cracked and bleeding. What should I do?',
    a: "Please don't push through severe pain on your own. A lactation consultant or public health nurse can check latch and positioning, which is the most common fixable cause. If you have a fever, a hard red painful area on the breast, or flu-like symptoms, contact us the same day.",
  },
  {
    id: 'qa6', category: 'Mood & mental health', by: 'Family doctor (sample)',
    q: 'I have scary thoughts about something happening to my baby. Am I a bad mother?',
    a: "No. Unwanted, frightening thoughts are common after birth, especially with anxiety, and they don't mean you will act on them. They are treatable, so please tell your care team. If you ever feel you might act on thoughts of harming yourself or your baby, call 9-8-8 or 911 right away.",
  },
  {
    id: 'qa7', category: 'Medications', by: 'Pharmacist (sample)',
    q: 'Can I take pain relievers while breastfeeding?',
    a: "Many people can use common pain relievers while breastfeeding, but the right choice and amount depends on you, how you are healing, and any other medicines or conditions you have, such as high blood pressure. Please check with your pharmacist or care team before starting, and follow the label.",
  },
  {
    id: 'qa8', category: 'Something else', by: 'Postpartum nurse (sample)',
    q: 'Is a headache normal in the first week?',
    a: "Mild headaches can happen with poor sleep, dehydration and tension. But a headache that won't go away or keeps getting worse, especially with vision changes, swelling in your face or hands, or a history of high blood pressure, needs care right away. Use the Check-in tab, or call 911 if it is severe.",
  },
  {
    id: 'qa9', category: 'Bleeding', by: 'Nurse Johnson, RN (sample)',
    q: 'My bleeding got heavier again on day 9 after I walked a lot. Is that normal?',
    a: 'A little more bleeding after activity can happen, and it should ease with rest. If you soak a pad in an hour, pass large clots, or feel faint, call 911. Otherwise ask us here or message a clinician in this tab and we can review your bleeding log.',
  },
  {
    id: 'qa10', category: 'Mood & mental health', by: 'Dr. Chen, perinatal mental health (sample)',
    q: 'How do I know if it is baby blues or something more?',
    a: 'Baby blues usually ease within two weeks. If sadness is heavy, lasts longer, or you feel unable to cope, please reach out. It is common and treatable. In Canada, call or text 9-8-8 any time.',
  },
];
