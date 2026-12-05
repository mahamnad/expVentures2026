import kbData from './kb.json';
import { classify, ruleResult, searchResult, type BotResult, type KB } from './aiCore.mjs';

const kb = kbData as KB;

// Set EXPO_PUBLIC_AI_URL (see AI_SETUP.md) to turn on AI summaries. Without it the bot is a plain
// search of trusted sources, which still works offline and costs nothing.
const URL = process.env.EXPO_PUBLIC_AI_URL;

export const AI_ENABLED = !!URL;
export const KB_INFO = { version: kb.version, reviewed: kb.reviewed };

export async function askBot(message: string): Promise<BotResult> {
  const text = message.trim().slice(0, 300);

  // 1. Rules run on the phone first: emergencies and redirects are instant, free and work offline.
  const kind = classify(text);
  if (kind) return ruleResult(kind, kb, text);

  // 2. Otherwise ask the AI server. Anything that goes wrong falls back to plain search.
  if (URL) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(`${URL}/chat`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text }), signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as BotResult;
        if (data && typeof data.result === 'string' && Array.isArray(data.sources)) return data;
      }
    } catch {
      /* fall through to search */
    }
  }
  return searchResult(kb, text);
}
