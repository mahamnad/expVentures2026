// Tiny API for the app's AI search. Holds the API key so it never ships inside the app.
//   Start:  npm run ai-server        (reads server/.env)
import { createServer } from 'node:http';
import { handleChat, kb } from './handler.mjs';

const PORT = Number(process.env.PORT || 8787);
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-5-5';
const ENABLED = process.env.AI_ENABLED !== 'false'; // kill switch
const MAX_PER_MIN = Number(process.env.MAX_PER_MIN || 15); // per device
const MAX_PER_DAY = Number(process.env.MAX_PER_DAY || 500); // whole server: a hard cost cap

async function callModel(system, user) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, temperature: 0, system, messages: [{ role: 'user', content: user }] }),
      signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(`model API ${r.status}`);
    const j = await r.json();
    return j.content?.[0]?.text ?? '';
  } finally {
    clearTimeout(timer);
  }
}

const perMin = new Map();
let day = new Date().toDateString();
let dayCount = 0;
function allowed(ip) {
  const now = Date.now();
  if (new Date().toDateString() !== day) { day = new Date().toDateString(); dayCount = 0; }
  const recent = (perMin.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= MAX_PER_MIN || dayCount >= MAX_PER_DAY) return false;
  recent.push(now); perMin.set(ip, recent); dayCount++;
  return true;
}

const send = (res, code, obj) => {
  res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' });
  res.end(JSON.stringify(obj));
};

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true, model: KEY ? MODEL : null, kb: kb.version, reviewed: kb.reviewed });
  if (req.method !== 'POST' || req.url !== '/chat') return send(res, 404, { error: 'not found' });

  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 2000) return send(res, 413, { error: 'too large' }); }
  let body; try { body = JSON.parse(raw); } catch { return send(res, 400, { error: 'bad json' }); }

  // Emergencies and redirects never need the model, so they are never rate-limited.
  const ip = req.socket.remoteAddress || 'x';
  const canCallModel = ENABLED && !!KEY && allowed(ip);
  // NOTE: the question text is never logged or stored.
  const result = await handleChat(body, { callModel: canCallModel ? callModel : undefined, enabled: canCallModel });
  console.log(new Date().toISOString(), result.result, result.ai ? 'ai' : 'no-ai');
  send(res, 200, result);
}).listen(PORT, () => console.log(`AI search server on :${PORT} (${KEY && ENABLED ? 'model ' + MODEL : 'search-only: no API key or disabled'})`));
