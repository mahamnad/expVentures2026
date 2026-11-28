import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react';
import { PERSONAS, Persona, PersonaId, Profile, buildPersona } from './data';
import { FORUM_POSTS, ForumPost, Intent, PUBLIC_QA, QA, Question, ReactionKey, Reply, newHandle } from './forum';
import { Bleeding, CheckIn, TriageResult, triage } from './triage';

type NewCheckIn = { mood: number; pain: number; bleeding: Bleeding; symptoms: string[]; note: string };
type NewQuestion = { category: string; text: string; context: string | null; publish: boolean };
type ActiveId = PersonaId | 'custom';

type AppState = {
  persona: Persona;
  hasCustom: boolean;
  onboarded: boolean;
  completeOnboarding: (p: Profile) => void;
  startDemo: (id: PersonaId) => void;
  restartOnboarding: () => void;
  setPersonaId: (id: ActiveId) => void;
  gentle: boolean;
  setGentle: (v: boolean) => void;
  checkIns: CheckIn[]; // newest first
  submitCheckIn: (input: NewCheckIn) => { entry: CheckIn; result: TriageResult };
  respond: (id: string, message: string) => void;

  // community forum
  handle: string;
  shuffleHandle: () => void;
  posts: ForumPost[];
  myReacts: Record<string, ReactionKey | null>;
  addPost: (topicId: string, text: string, intent: Intent) => void;
  addReply: (postId: string, text: string) => void;
  react: (itemId: string, key: ReactionKey) => void;
  flagItem: (itemId: string) => void;

  // anonymous questions to clinicians
  questions: Question[]; // newest first
  qaLibrary: QA[];
  askQuestion: (q: NewQuestion) => void;
  answerQuestion: (id: string, text: string, by: string) => void;
};

const Ctx = createContext<AppState | null>(null);

const nowLabel = () => `Today, ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;

// Earlier check-ins for the demo personas so "What's changed" has something to compare against.
function seed(p: Persona): CheckIn[] {
  if (p.isCustom) return [];
  const base = { patientName: p.name, personaId: p.id, note: '' };
  if (p.id === 'natural') {
    return [{ ...base, id: 'seed-n', day: p.day - 1, when: 'Yesterday', mood: 4, pain: 3, bleeding: 'moderate', symptoms: [], level: 'monitor', flags: [], status: 'reviewed' }];
  }
  if (p.id === 'csection') {
    return [{ ...base, id: 'seed-c', day: p.day - 1, when: 'Yesterday', mood: 4, pain: 4, bleeding: 'light', symptoms: [], level: 'monitor', flags: [], status: 'reviewed' }];
  }
  return [{
    ...base, id: 'seed-p', day: p.day - 1, when: 'Yesterday', mood: 2, pain: 2, bleeding: 'light',
    symptoms: ['low_mood'], level: 'urgent', flags: ['Low mood'], status: 'reviewed',
    response: 'Thank you for telling us. A nurse will call you tomorrow morning.',
  }];
}

// Adjusts reaction counts when a mom taps a reaction (or taps it again to undo).
const adjust = (r: ForumPost['reactions'], prev: ReactionKey | null, next: ReactionKey) => {
  const out = { ...r };
  if (prev) out[prev] = Math.max(0, out[prev] - 1);
  if (prev !== next) out[next] += 1;
  return out;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeId, setActiveId] = useState<ActiveId>('natural');
  const [custom, setCustom] = useState<Persona | null>(null);
  const [onboarded, setOnboarded] = useState(false);

  const persona: Persona = activeId === 'custom' && custom ? custom : PERSONAS[activeId === 'custom' ? 'natural' : activeId];

  const [gentle, setGentle] = useState(false);
  const [checkIns, setCheckIns] = useState<CheckIn[]>(() => seed(PERSONAS.natural));

  const [handle, setHandle] = useState(() => newHandle());
  const [posts, setPosts] = useState<ForumPost[]>(FORUM_POSTS);
  const [myReacts, setMyReacts] = useState<Record<string, ReactionKey | null>>({});
  const [questions, setQuestions] = useState<Question[]>([]);

  const switchTo = useCallback((id: ActiveId, p: Persona) => {
    setActiveId(id);
    setGentle(p.gentleDefault);
    setCheckIns(seed(p));
    setQuestions([]);
  }, []);

  const completeOnboarding = useCallback(
    (profile: Profile) => {
      const p = buildPersona(profile);
      setCustom(p);
      switchTo('custom', p);
      setOnboarded(true);
    },
    [switchTo]
  );

  const startDemo = useCallback(
    (id: PersonaId) => {
      switchTo(id, PERSONAS[id]);
      setOnboarded(true);
    },
    [switchTo]
  );

  const setPersonaId = useCallback(
    (id: ActiveId) => {
      if (id === 'custom') {
        if (custom) switchTo('custom', custom);
      } else {
        switchTo(id, PERSONAS[id]);
      }
    },
    [custom, switchTo]
  );

  const restartOnboarding = useCallback(() => setOnboarded(false), []);

  const submitCheckIn = useCallback(
    (input: NewCheckIn) => {
      const result = triage({ ...input, risks: persona.risks });
      const entry: CheckIn = {
        ...input,
        id: `ci-${Date.now()}`,
        personaId: persona.id,
        patientName: persona.name,
        day: persona.day,
        when: nowLabel(),
        level: result.level,
        flags: result.flags,
        status: 'sent',
      };
      setCheckIns((prev) => [entry, ...prev]);
      return { entry, result };
    },
    [persona]
  );

  const respond = useCallback((id: string, message: string) => {
    setCheckIns((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'reviewed', response: message } : c)));
  }, []);

  // ---------- community ----------
  const shuffleHandle = useCallback(() => setHandle(newHandle()), []);

  const addPost = useCallback(
    (topicId: string, text: string, intent: Intent) => {
      const p: ForumPost = {
        id: `me-${Date.now()}`,
        topicId,
        author: handle,
        intent,
        when: 'Just now',
        text,
        reactions: { love: 0, metoo: 0, helped: 0 },
        replies: [],
        mine: true,
      };
      setPosts((prev) => [p, ...prev]);
    },
    [handle]
  );

  const addReply = useCallback(
    (postId: string, text: string) => {
      const r: Reply = {
        id: `mer-${Date.now()}`,
        author: handle,
        text,
        reactions: { love: 0, metoo: 0, helped: 0 },
        mine: true,
      };
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, replies: [...p.replies, r] } : p)));
    },
    [handle]
  );

  const react = useCallback(
    (itemId: string, key: ReactionKey) => {
      const prevKey = myReacts[itemId] ?? null;
      setMyReacts((m) => ({ ...m, [itemId]: prevKey === key ? null : key }));
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === itemId) return { ...p, reactions: adjust(p.reactions, prevKey, key) };
          return {
            ...p,
            replies: p.replies.map((r) => (r.id === itemId ? { ...r, reactions: adjust(r.reactions, prevKey, key) } : r)),
          };
        })
      );
    },
    [myReacts]
  );

  const flagItem = useCallback((itemId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === itemId
          ? { ...p, flagged: true }
          : { ...p, replies: p.replies.map((r) => (r.id === itemId ? { ...r, flagged: true } : r)) }
      )
    );
  }, []);

  // ---------- anonymous questions ----------
  const askQuestion = useCallback((q: NewQuestion) => {
    const entry: Question = { ...q, id: `q-${Date.now()}`, when: nowLabel(), status: 'sent' };
    setQuestions((prev) => [entry, ...prev]);
  }, []);

  const answerQuestion = useCallback((id: string, text: string, by: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, status: 'answered', answer: { by, text } } : q)));
  }, []);

  // Answers a mom agreed to share (with her question, still anonymous) join the public library.
  const qaLibrary = useMemo<QA[]>(() => {
    const shared: QA[] = questions
      .filter((q) => q.publish && q.status === 'answered' && q.answer)
      .map((q) => ({ id: q.id, category: q.category, q: q.text, a: q.answer!.text, by: q.answer!.by }));
    return [...shared, ...PUBLIC_QA];
  }, [questions]);

  const value = useMemo(
    () => ({
      persona,
      hasCustom: !!custom,
      onboarded,
      completeOnboarding,
      startDemo,
      restartOnboarding,
      setPersonaId,
      gentle,
      setGentle,
      checkIns,
      submitCheckIn,
      respond,
      handle,
      shuffleHandle,
      posts,
      myReacts,
      addPost,
      addReply,
      react,
      flagItem,
      questions,
      qaLibrary,
      askQuestion,
      answerQuestion,
    }),
    [
      persona, custom, onboarded, completeOnboarding, startDemo, restartOnboarding, setPersonaId, gentle, checkIns,
      submitCheckIn, respond, handle, shuffleHandle, posts, myReacts, addPost, addReply, react, flagItem, questions,
      qaLibrary, askQuestion, answerQuestion,
    ]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
