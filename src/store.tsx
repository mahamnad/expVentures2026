import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { THEMES, ThemeKey } from './theme';
import { triage, whatChanged, nowTime, bleedingAssess, bpAssess, FLOWS } from './data';
import { SEED_QUEUE, FORUM_SEED, REWARDS, PEER_REPLIES, PEER_NAMES, STONES } from './content';
import { TOPIC_POSTS, PUBLIC_QA } from './forum';
import { computeInsights, weekOf, questsFor, levelFor, hasBPHistory } from './logic';

const Ctx = createContext<any>(null);
export const useApp = () => useContext(Ctx);

const ME = '🌼 You (anonymous)';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<'login' | 'onboarding' | 'app'>('login');
  const [user, setUser] = useState<any>(null);
  const [savedUser, setSavedUser] = useState<any>(null); // lets "Log in" bring you back after logging out
  const [day, setDay] = useState(0);

  // accessibility settings
  const [themeKey, setThemeKey] = useState<ThemeKey>('cozy');
  const [fs, setFs] = useState(1);
  const [language, setLanguage] = useState('English');
  // Gentle mode: hides streaks, points, challenges and toasts for moms who find them stressful
  const [gentle, setGentle] = useState(false);
  // Roo-bot conversation is shared by the dashboard and the Ask tab; chatTab lets other screens open a given Ask segment
  const [botMsgs, setBotMsgs] = useState<any[]>([]);
  const [chatTab, setChatTab] = useState('bot');
  // Clinician demo: a separate view for showing how a care team follows patients
  const [clinicianMode, setClinicianMode] = useState(false);
  // Check-in, insights and Explain open as in-app overlays (more reliable than hidden routes on web)
  const [overlay, setOverlay] = useState<null | 'checkin' | 'summary' | 'explain'>(null);

  // patient data (starts empty: everything is built from what the user tells us)
  const [bleeding, setBleeding] = useState<any[]>([]);
  const [bpLog, setBpLog] = useState<any[]>([]);
  const [medLog, setMedLog] = useState<any[]>([]);
  const [checkIns, setCheckIns] = useState<any[]>([]);
  const [moodLog, setMoodLog] = useState<any[]>([]); // quick mood taps from the dashboard: {day, mood}
  const [questLog, setQuestLog] = useState<Record<number, Record<string, boolean>>>({});
  const [badges, setBadges] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [lastCheckInDay, setLastCheckInDay] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const [owned, setOwned] = useState<string[]>([]);
  const [repliesSent, setRepliesSent] = useState(0);
  const [claimed, setClaimed] = useState<string[]>([]);
  const [toast, setToast] = useState<{ emoji: string; title: string; text: string } | null>(null);

  // refs so several rewards in one tap don't read stale values
  const ptsRef = useRef(0);
  const badgeRef = useRef<string[]>([]);
  const toastTimer = useRef<any>(null);

  // shared
  const [queue, setQueue] = useState<any[]>(SEED_QUEUE);
  const [ledger, setLedger] = useState<any[]>([]);
  const [forum, setForum] = useState<any[]>([...FORUM_SEED, ...TOPIC_POSTS]);
  // anonymous questions to clinicians (never include the mom's name) and the public answered library
  const [questions, setQuestions] = useState<any[]>([]);
  const [qaLibrary, setQaLibrary] = useState<any[]>(PUBLIC_QA);

  const c = THEMES[themeKey];
  const week = weekOf(day);
  const insights = useMemo(
    () => (user ? computeInsights({ user, day, checkIns, bleeding, medLog, moodLog }) : null),
    [user, day, checkIns, bleeding, medLog, moodLog]
  );

  // ---------- toast / points / badges ----------
  const showToast = (emoji: string, title: string, text = '') => {
    if (gentle) return;
    setToast({ emoji, title, text });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  };
  const gain = (n: number) => {
    const before = levelFor(ptsRef.current).n;
    ptsRef.current += n;
    setPoints(ptsRef.current);
    const after = levelFor(ptsRef.current);
    if (after.n > before) showToast('🆙', `Level ${after.n}: ${after.title}!`, 'Roo is hopping with pride.');
  };
  const addBadge = (b: string) => {
    if (badgeRef.current.includes(b)) return;
    badgeRef.current = [...badgeRef.current, b];
    setBadges(badgeRef.current);
    gain(15);
    showToast('🏅', `New badge: ${b}`, '+15 points');
  };

  // Reaching a new stone on the trail earns its badge (replaces the old quiz "boss checks": nothing to pass or fail)
  useEffect(() => {
    if (stage !== 'app') return;
    const stone = STONES[Math.min(week, STONES.length) - 1];
    if (!stone) return;
    const t = setTimeout(() => addBadge(stone.badge), 1800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, week]);

  // ---------- auth / onboarding ----------
  const resetData = () => {
    setBleeding([]); setBpLog([]); setMedLog([]); setCheckIns([]); setMoodLog([]); setQuestLog({}); setBadges([]); badgeRef.current = [];
    setStreak(0); setLastCheckInDay(null); setPoints(0); ptsRef.current = 0; setOwned([]); setRepliesSent(0); setClaimed([]);
    setQueue(SEED_QUEUE); setLedger([]); setQuestions([]); setQaLibrary(PUBLIC_QA); setBotMsgs([]);
  };
  const startSignup = () => { resetData(); setStage('onboarding'); };
  const finishOnboarding = (u: any) => {
    setUser(u); setSavedUser(u); setDay(u.day); setStage('app');
    setTimeout(() => addBadge('Roo Ready'), 400);
  };
  const login = () => { if (savedUser) { setUser(savedUser); setDay(savedUser.day); setStage('app'); } else startSignup(); };
  const logout = () => { setUser(null); setStage('login'); };

  // ---------- demo time travel ----------
  const advanceDay = (n: number) => setDay((d) => Math.min(84, d + n));

  // ---------- quests (personalized from onboarding) ----------
  const questDefs = useMemo(() => (user ? questsFor(user) : []), [user]);
  const quests: Record<string, boolean> = questLog[day] || {};
  const isDone = (q: Record<string, boolean>) => questDefs.length > 0 && questDefs.every((d) => q[d.key]);
  const garden = Object.values(questLog).filter(isDone).length;
  const toggleQuest = (key: string, value?: boolean) => {
    const cur = questLog[day] || {};
    const next = { ...cur, [key]: value ?? !cur[key] };
    setQuestLog((q) => ({ ...q, [day]: next }));
    if (!isDone(cur) && isDone(next)) { gain(5); addBadge('Green Thumb'); showToast('🌷', 'All quests done!', 'A new flower for your garden. +5 points'); }
  };
  const claim = (key: string, pts: number) => {
    if (claimed.includes(key)) return;
    setClaimed((x) => [...x, key]); gain(pts); showToast('🎯', 'Challenge complete!', `+${pts} points`);
  };
  const redeem = (id: string) => {
    const r = REWARDS.find((x) => x.id === id)!;
    if (ptsRef.current >= r.cost && !owned.includes(id)) {
      ptsRef.current -= r.cost; setPoints(ptsRef.current); setOwned((o) => [...o, id]);
      showToast('🎁', 'Unlocked!', r.name);
    }
  };

  // ---------- queue helper ----------
  const pushQueue = (level: string, reasons: string[], changes: any[], extra: any = {}) => {
    const entry = {
      id: 'q' + Date.now() + Math.random(), profileId: user.id, patientName: user.name + ' (you)', deliveryLabel: user.birthLabel,
      day, level, reasons, changes, time: nowTime(), status: 'new', ...extra,
    };
    setQueue((q) => [entry, ...q]);
    return entry;
  };

  // ---------- quick mood tap (dashboard) ----------
  const logMood = (mood: number) => {
    setMoodLog((l) => [...l.filter((x) => x.day !== day), { day, mood, time: nowTime() }]);
  };

  // ---------- check-in ----------
  const submitCheckIn = (data: { symptoms: string[]; mood: number; bp?: any; trends: any }) => {
    // Risk-aware: a headache is only "talk to a provider" for most moms, but an emergency with a blood-pressure history
    const extraRed = data.symptoms.includes('headache') && hasBPHistory(user)
      ? ['Headache with a history of high blood pressure (can signal postpartum preeclampsia)'] : [];
    const { level, reasons } = triage(data.symptoms, data.mood, data.bp, extraRed);
    const prev = checkIns[checkIns.length - 1];
    const ci = { id: 'c' + Date.now(), day, ...data, level, time: nowTime() };
    const changes = whatChanged(prev, ci);
    setCheckIns((x) => [...x, ci]);
    let pts = 0, newStreak = streak;
    if (lastCheckInDay !== day) {
      newStreak = lastCheckInDay === day - 1 ? streak + 1 : 1;
      pts = 10 + (newStreak % 7 === 0 ? 20 : 0);
      setStreak(newStreak); setLastCheckInDay(day); gain(pts);
      if (newStreak >= 3) addBadge('Joey Hop');
      if (newStreak >= 7) addBadge('Week Warrior');
    }
    const queueEntry = level !== 'green' ? pushQueue(level, reasons, changes, { bp: data.bp, mood: data.mood }) : null;
    return { checkIn: ci, level, reasons, changes, queueEntry, pts, streak: newStreak };
  };

  // ---------- bleeding tracker ----------
  const logBleeding = (entry: { flow: string; clots: string; color: string }) => {
    const recent = bleeding.filter((b) => b.day >= day - 6 && b.day < day);
    const assess = bleedingAssess(entry, day, recent);
    const flowRank = FLOWS.find((f) => f.k === entry.flow)!.rank;
    setBleeding((b) => [...b.filter((x) => x.day !== day), { day, ...entry, flowRank }]);
    let queueEntry = null;
    if (assess.level !== 'green') queueEntry = pushQueue(assess.level, [`Bleeding: ${entry.flow}${entry.clots !== 'none' ? ', ' + entry.clots + ' clots' : ''}`], [], {});
    return { ...assess, queueEntry };
  };

  // ---------- blood pressure log ----------
  const logBP = (e: { sys: number; dia: number; pulse?: number }) => {
    const assess = bpAssess(e.sys, e.dia, hasBPHistory(user));
    const entry = { id: 'bp' + Date.now(), day, time: nowTime(), ...e, level: assess.level };
    setBpLog((l) => [...l, entry]);
    let queueEntry = null;
    if (assess.level !== 'green' && !(e.sys < 90 || e.dia < 60)) queueEntry = pushQueue(assess.level, [`Blood pressure ${e.sys}/${e.dia} (${assess.level === 'red' ? 'severe range' : 'high'})`], [], { bp: { sys: e.sys, dia: e.dia } });
    gain(3);
    return { ...assess, queueEntry };
  };
  const removeBP = (id: string) => setBpLog((l) => l.filter((x) => x.id !== id));

  // ---------- medications ----------
  const logMed = (medId: string) => setMedLog((l) => [...l, { medId, day, time: nowTime() }]);
  const unlogMed = (medId: string) => setMedLog((l) => l.filter((m) => !(m.medId === medId && m.day === day)));
  const addMed = (m: any) => setUser((u: any) => ({ ...u, meds: [...u.meds, { ...m, id: m.id || 'm' + Date.now() }] }));
  const updateMed = (id: string, patch: any) => setUser((u: any) => ({ ...u, meds: u.meds.map((x: any) => (x.id === id ? { ...x, ...patch } : x)) }));
  const removeMed = (id: string) => { setUser((u: any) => ({ ...u, meds: u.meds.filter((x: any) => x.id !== id) })); setMedLog((l) => l.filter((x) => x.medId !== id)); };

  // ---------- care team ----------
  const acknowledge = (id: string, replyText = 'A nurse will call you.') => {
    const t = nowTime();
    const entry = queue.find((q) => q.id === id);
    setQueue((q) => q.map((e) => (e.id === id ? { ...e, status: 'acknowledged', ackTime: t, ackReply: replyText } : e)));
    setLedger((l) => [{ id: 'l' + Date.now(), text: `${entry?.patientName}: viewed at ${t}, replied`, time: t }, ...l]);
  };
  const logLedger = (text: string) => setLedger((l) => [{ id: 'l' + Date.now(), text, time: nowTime() }, ...l]);
  const ackForMe = user ? queue.find((q) => q.profileId === user.id && q.status === 'acknowledged') : null;

  // ---------- community ----------
  const pushReply = (postId: string, reply: any) =>
    setForum((f) => f.map((p) => (p.id === postId ? { ...p, replies: [...p.replies, reply] } : p)));

  const addPost = (board: string, text: string, tag: string) => {
    const id = 'p' + Date.now();
    setForum((f) => [{ id, board, author: ME, mine: true, tag, text, reactions: { '❤️': 0, '🤗': 0, '💪': 0 }, reacted: [], replies: [] }, ...f]);
    // a kind sample reply arrives a few seconds later so the post never sits unanswered in the demo
    setTimeout(() => {
      const pool = PEER_REPLIES[tag] || PEER_REPLIES.Feelings;
      pushReply(id, { id: 'r' + Date.now(), author: PEER_NAMES[Math.floor(Math.random() * PEER_NAMES.length)], text: pool[Math.floor(Math.random() * pool.length)], likes: 0 });
    }, 3500);
  };
  const react = (postId: string, emoji: string) =>
    setForum((f) => f.map((p) => {
      if (p.id !== postId) return p;
      const reacted = p.reacted || [];
      const has = reacted.includes(emoji);
      return { ...p, reacted: has ? reacted.filter((e: string) => e !== emoji) : [...reacted, emoji], reactions: { ...p.reactions, [emoji]: p.reactions[emoji] + (has ? -1 : 1) } };
    }));
  const addReply = (postId: string, text: string, parent?: string) => {
    pushReply(postId, { id: 'r' + Date.now(), parent, author: ME, mine: true, text, likes: 0 });
    setRepliesSent((n) => n + 1);
    addBadge('Kind Roo');
  };
  const likeReply = (postId: string, replyId: string) =>
    setForum((f) => f.map((p) => p.id !== postId ? p : {
      ...p, replies: p.replies.map((r: any) => r.id !== replyId ? r : { ...r, liked: !r.liked, likes: (r.likes || 0) + (r.liked ? -1 : 1) }),
    }));

  // ---------- anonymous Ask-a-clinician ----------
  const askQuestion = (q: { category: string; text: string; context: string | null; publish: boolean }) => {
    setQuestions((x) => [{ id: 'aq' + Date.now(), ...q, when: nowTime(), status: 'sent' }, ...x]);
    setLedger((l) => [{ id: 'l' + Date.now(), text: `Anonymous question received (${q.category})`, time: nowTime() }, ...l]);
  };
  const answerQuestion = (id: string, text: string, by: string) => {
    const q = questions.find((x) => x.id === id);
    if (!q) return;
    setQuestions((xs) => xs.map((x) => (x.id === id ? { ...x, status: 'answered', answer: { by, text } } : x)));
    if (q.publish) setQaLibrary((l) => [{ id: 'qa' + Date.now(), category: q.category, q: q.text, a: text, by }, ...l]);
    setLedger((l) => [{ id: 'l' + Date.now(), text: `Anonymous question answered (${q.category})${q.publish ? ', shared in the library' : ''}`, time: nowTime() }, ...l]);
  };

  return (
    <Ctx.Provider
      value={{
        stage, user, day, week, c, fs, setFs, themeKey, setThemeKey, language, setLanguage, gentle, setGentle, botMsgs, setBotMsgs, chatTab, setChatTab, clinicianMode, setClinicianMode, overlay, openOverlay: setOverlay, closeOverlay: () => setOverlay(null),
        login, startSignup, finishOnboarding, logout, advanceDay,
        bleeding, moodLog, logMood, bpLog, logBP, removeBP, medLog, checkIns, quests, questDefs, questLog, isDone, claimed, claim, toggleQuest, garden, badges, addBadge, streak, lastCheckInDay, points, owned, redeem, repliesSent,
        toast, showToast,
        submitCheckIn, logBleeding, logMed, unlogMed, addMed, updateMed, removeMed, insights,
        queue, acknowledge, ledger, logLedger, ackForMe, forum, addPost, react, addReply, likeReply, questions, askQuestion, answerQuestion, qaLibrary,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
