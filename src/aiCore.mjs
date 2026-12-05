// Shared, dependency-free rules for the AI search assistant. Used by BOTH the app (so redirects and
// emergencies work offline and instantly) and the server (so the rules can't be bypassed by editing the app).
// Plain JavaScript on purpose so Node can run it directly. Types are in aiCore.d.mts.

// ---------- 1. What kind of question is this? (rules, never AI) ----------
const CRISIS = /(hurt myself|harm myself|kill myself|suicid|end it all|end my life|want to die|better off without me|hurt my baby|harm my baby|hurt the baby|harm the baby)/i;
const URGENT = /(can'?t breathe|trouble breathing|shortness of breath|chest pain|seizure|passed out|passing out|fainted|soaking (a|through)|soaked (a|through)|large clots|severe headache|headache that (won'?t|doesn'?t)|blurr(y|ed) vision|vision (changes|is)|bleeding (a lot|heavily|won'?t stop)|coughing (up )?blood)/i;
const MEDICATION = /(can i (take|have|use|mix)|should i (take|stop|skip|double|use)|safe to take|is it safe (to|for)|how (much|many) (should|can|do) i|\bdoses?\b|dosage|\d+\s?(mg|mcg|ml)\b|interact|stop taking|missed (a |my )?(dose|pill)|prescri)/i;
const DIAGNOSIS = /(do i have|could (it|this|that) be|is (it|this|that) (a |an )?(infection|preeclampsia|ppd|postpartum depression|clot|cancer|mastitis|anxiety|depression)|what('?s| is) wrong with me|diagnos|am i (depressed|sick|dying|ok|okay|normal)|is my [a-z ]{2,30} (normal|ok|okay|ok\?|serious|bad)|why (do|am|is|does) (i|my)|should i (be )?(worried|worry))/i;
const RELATIONSHIP = /(partner|husband|wife|boyfriend|girlfriend|marriage|married|divorce|relationship|in-?laws?|mother-in-law|my ex\b|cheat|fight(ing)? with|resent)/i;
const FEELING = /\b(i('m| am|'ve been| have been| feel| feel like)) (so |really |very |just |kind of )?(sad|depressed|anxious|overwhelmed|lonely|alone|hopeless|worthless|empty|numb|a bad (mom|mother)|failing|not coping|scared|angry)/i;
const INFANT = /((my|the) (baby|newborn|infant|son|daughter|toddler)|baby'?s?) .{0,40}(fever|rash|cough|vomit|poo|poop|weight|not eating|won'?t eat|crying|jaundice|colic|sleep)/i;
const PERSONAL = /(what should i do|should i (leave|quit|go back)|tell me what to do|what do you (think|recommend|suggest)|do you think i)/i;

/** @returns {'crisis'|'urgent'|'medication'|'diagnosis'|'relationship'|'feeling'|'infant'|'personal'|null} */
export function classify(text) {
  const t = String(text || '');
  if (CRISIS.test(t)) return 'crisis';
  if (URGENT.test(t)) return 'urgent';
  if (MEDICATION.test(t) && !/can i (take|have) (a |an |my )?(bath|shower|walk|nap|break|rest|day off|time)/i.test(t)) return 'medication';
  if (INFANT.test(t)) return 'infant';
  if (DIAGNOSIS.test(t)) return 'diagnosis';
  if (RELATIONSHIP.test(t)) return 'relationship';
  if (FEELING.test(t)) return 'feeling';
  if (PERSONAL.test(t)) return 'personal';
  return null;
}

// ---------- 2. Search the curated knowledge base ----------
const STOP = new Set('a an the is are was were be been being am i me my we you your it its of to in on for with and or but at by from as that this these those do does did can could should would will have has had how what when why who which about after during before up out if so not no yes please tell mean means get got'.split(' '));
const stem = (w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);
export const tokens = (s) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter((w) => w && !STOP.has(w)).map(stem);

/** Returns the best matching KB entries (each with a score), strongest first. */
export function search(kb, query, limit = 3) {
  const q = Array.from(new Set(tokens(query)));
  if (q.length === 0) return [];
  const scored = kb.entries.map((e) => {
    const kw = new Set(tokens(e.keywords));
    const title = new Set(tokens(e.title));
    const text = new Set(tokens(e.text));
    let score = 0, textHits = 0;
    for (const t of q) {
      if (kw.has(t)) score += 3;
      else if (title.has(t)) score += 2;
      else if (text.has(t) && textHits < 3) { score += 1; textHits++; }
    }
    return { entry: e, score };
  });
  // a result needs at least one real keyword/title hit: loose word overlap alone is not a match
  return scored.filter((x) => x.score >= 3).sort((a, b) => b.score - a.score).slice(0, limit);
}

export const toSource = (e) => ({ id: e.id, title: e.title, source: e.source, url: e.url });

// ---------- 3. Check that a model's answer only repeats the sources ----------
const BAD_PHRASES = /\b(you (probably|likely|might|may) have|sounds like you|it('s| is) (probably|likely)|i (think|believe|recommend|suggest|feel)|you should (take|try|stop)|in my (opinion|experience))\b/i;
export function verifyExtractive(answer, passages) {
  if (typeof answer !== 'string' || !answer.trim()) return false;
  if (answer.length > 700) return false;
  if (/https?:|www\.|\.com|\.ca\b|\.org/i.test(answer)) return false; // links only ever come from the allowlist
  if (/\b\d+\s?(mg|mcg|ml|iu)\b/i.test(answer)) return false; // never a dose
  if (BAD_PHRASES.test(answer)) return false;
  const src = passages.join(' ').toLowerCase();
  const srcTokens = new Set(tokens(src));
  const srcNums = new Set(src.match(/\d+(\.\d+)?/g) || []);
  for (const n of answer.match(/\d+(\.\d+)?/g) || []) if (!srcNums.has(n)) return false; // no invented numbers
  const sentences = answer.split(/(?<=[.!?])\s+/).filter((s) => s.trim());
  for (const s of sentences) {
    const tk = tokens(s);
    if (tk.length === 0) continue;
    const hit = tk.filter((t) => srcTokens.has(t)).length / tk.length;
    if (hit < 0.75) return false; // too much wording that is not in the sources
  }
  return true;
}

// ---------- 4. Fixed responses (no AI involved) ----------
const find = (kb, id) => kb.entries.find((e) => e.id === id);

/** Build a complete result for a question the AI must not answer. */
export function ruleResult(kind, kb, query) {
  const related = search(kb, query, 2).map((x) => toSource(x.entry));
  const base = { ai: false, kind };
  switch (kind) {
    case 'crisis':
      return { ...base, result: 'crisis', title: "You're not alone. Please reach out now.",
        text: "If you are thinking about harming yourself or your baby, please talk to someone right now. In Canada, call or text 9-8-8 any time, or call 911 if you are in immediate danger. This tool can't help with this, but people can.",
        sources: [toSource(find(kb, 'crisis-988'))], actions: ['call988', 'call911'] };
    case 'urgent':
      return { ...base, result: 'urgent', title: 'This could be an emergency',
        text: "Call 911 or go to the nearest emergency department now. Don't wait for an answer here. These are some of the urgent warning signs health agencies list.",
        sources: [toSource(find(kb, 'warning-signs-cdc'))], actions: ['call911'] };
    case 'medication':
      return { ...base, result: 'redirect', text: "This tool can't advise on whether or how to take any medicine, or how much. Please ask your pharmacist or prescriber. You can also call 811 to speak with a nurse.",
        sources: related, actions: ['clinician', 'call811'] };
    case 'diagnosis':
      return { ...base, result: 'redirect', text: "This tool can't diagnose or say what is causing your symptoms. A health professional who can ask you questions and examine you can. General information is linked below, and you can ask a clinician anonymously.",
        sources: related, actions: ['clinician', 'call811'] };
    case 'infant':
      return { ...base, result: 'redirect', text: "This tool doesn't cover baby health questions. For your baby's health, call your baby's provider or call 811 to speak with a nurse. In an emergency, call 911.",
        sources: related, actions: ['call811'] };
    case 'relationship':
      return { ...base, result: 'redirect', text: "This tool only shares facts from trusted sources, so it can't help with relationship questions. Many moms talk about this in the Community tab, anonymously. If you ever feel unsafe at home, tell your care team privately or call 911.",
        sources: [], actions: ['community', 'clinician'] };
    case 'feeling':
      return { ...base, result: 'redirect', text: "Feelings like this are common after birth, and support from real people is available. This tool is only a search of trusted sources, so please try the Community tab to talk with other moms, or ask a clinician. Mood changes are treatable.",
        sources: [toSource(find(kb, 'baby-blues-phac')), toSource(find(kb, 'ppd-phac'))], actions: ['community', 'clinician'] };
    default:
      return { ...base, result: 'redirect', text: "This tool can't give personal advice. It only searches trusted sources for facts. A clinician can look at your situation, and other moms in the Community tab may have been through it too.",
        sources: related, actions: ['clinician', 'community'] };
  }
}

/** Nothing in the knowledge base matches. */
export function noMatchResult() {
  return { ai: false, result: 'no_match', text: "No match found in the trusted sources this tool searches. Try different words, such as 'bleeding', 'baby blues' or 'C-section recovery', or ask a clinician.", sources: [], actions: ['clinician', 'community'] };
}

/** Search-only answer: the source's own wording, no AI. Used when the AI server is off or unreachable. */
export function searchResult(kb, query) {
  const hits = search(kb, query, 3);
  if (hits.length === 0) return noMatchResult();
  const top = hits[0].entry;
  return { ai: false, result: 'search', text: top.text, sources: hits.map((h) => toSource(h.entry)), actions: [] };
}
