import { TOOLS_DOC } from './agent';
import { buildContext, localAnswer } from './knowledge';

export type Cfg = {
  mode: 'auto' | 'ollama' | 'openai' | 'anthropic' | 'local';
  ollama: { url: string; model: string }; openai: { url: string; key: string; model: string }; anthropic: { key: string; model: string };
  adv: { temp: number; maxTokens: number; system: string; useCV: boolean; stream: boolean; k: number; timeout: number; remember: boolean; style: 'breve' | 'normal' | 'detallada'; hist: number; persist: boolean; tools: boolean };
  voice: { auto: boolean; name: string; rate: number; pitch: number; volume: number };
};
export type Engine = { kind: 'ollama' | 'openai' | 'anthropic' | 'local'; label: string; model?: string };
export type Msg = { r: 'user' | 'bot'; t: string; acts?: string[]; src?: { label: string; sec: string }[] };
export const KEY = 'sl-ai'; // misma clave que usa /modelos-ia/modelos.js
export const defaults: Cfg = {
  mode: 'auto', ollama: { url: 'http://localhost:11434', model: '' }, openai: { url: 'http://localhost:1234/v1', key: '', model: '' }, anthropic: { key: '', model: 'claude-haiku-5-5' },
  voice: { auto: false, name: '', rate: 1, pitch: 1, volume: 1 },
  adv: { style: 'normal', hist: 6, persist: false, tools: true, temp: 0.4, maxTokens: 700, useCV: true, stream: true, k: 4, timeout: 60, remember: true,
    system: 'Eres el asistente del portfolio de Sara López-Figueredo Sainz. Responde en español, breve y amable, usando solo el contexto aportado. Si no sabes algo, dilo y sugiere contactar por email.' },
};
const rd = (s: Storage, k: string) => { try { return JSON.parse(s.getItem(k) || '{}'); } catch { return {}; } };
export function loadCfg(): Cfg {
  const a = rd(localStorage, KEY), k = rd(sessionStorage, KEY + '-keys');
  return { ...defaults, ...a, ollama: { ...defaults.ollama, ...a.ollama }, openai: { ...defaults.openai, ...a.openai, ...k.openai }, anthropic: { ...defaults.anthropic, ...a.anthropic, ...k.anthropic }, adv: { ...defaults.adv, ...a.adv }, voice: { ...defaults.voice, ...a.voice } };
}
const LOCAL: Engine = { kind: 'local', label: 'Modo local (solo CV, sin IA)' };
let cache: Engine | null = null;
const ping = async (u: string) => { const r = await fetch(u, { signal: AbortSignal.timeout(1500) }); if (!r.ok) throw new Error(); return r.json(); };

/** Elige el motor. En "auto" prueba Ollama, luego un servidor compatible local, luego claves API y, si no hay nada, responde solo con el CV. */
export async function resolveEngine(c: Cfg, force = false): Promise<Engine> {
  if (c.mode === 'local') return LOCAL;
  if (c.mode === 'anthropic') return { kind: 'anthropic', label: 'Claude (API)', model: c.anthropic.model };
  if (c.mode === 'openai') return { kind: 'openai', label: 'API compatible OpenAI', model: c.openai.model };
  if (c.mode === 'ollama') {
    let model = c.ollama.model; if (!model) { try { model = (await ping(c.ollama.url + '/api/tags')).models?.[0]?.name; } catch { /* sin servidor */ } }
    return { kind: 'ollama', label: 'Ollama', model };
  }
  if (cache && !force) return cache;
  try { const m = c.ollama.model || (await ping(c.ollama.url + '/api/tags')).models?.[0]?.name; if (m) return (cache = { kind: 'ollama', label: 'Ollama (auto)', model: m }); } catch { /* siguiente */ }
  try { const m = c.openai.model || (await ping(c.openai.url + '/models')).data?.[0]?.id; if (m) return (cache = { kind: 'openai', label: 'Servidor local (auto)', model: m }); } catch { /* siguiente */ }
  if (c.anthropic.key) return (cache = { kind: 'anthropic', label: 'Claude (auto)', model: c.anthropic.model });
  if (c.openai.key) return (cache = { kind: 'openai', label: 'API (auto)', model: c.openai.model });
  return (cache = LOCAL);
}
async function* lines(r: Response) {
  const rd = r.body!.getReader(), dec = new TextDecoder(); let buf = '';
  for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); const p = buf.split('\n'); buf = p.pop()!; for (const l of p) if (l.trim()) yield l; }
  if (buf.trim()) yield buf;
}
const STYLE = { breve: '\nResponde en un máximo de 2 o 3 frases.', normal: '', detallada: '\nResponde con detalle, estructurando la información en listas cuando ayude.' };
export function saveCfg(c: Cfg) {
  const o = structuredClone(c);
  if (!c.adv.remember) { sessionStorage.setItem(KEY + '-keys', JSON.stringify({ openai: { key: c.openai.key }, anthropic: { key: c.anthropic.key } })); o.openai.key = o.anthropic.key = ''; } else sessionStorage.removeItem(KEY + '-keys');
  localStorage.setItem(KEY, JSON.stringify(o));
}
export async function ask(c: Cfg, e: Engine, hist: Msg[], q: string, on: (t: string) => void, sig: AbortSignal) {
  if (e.kind === 'local') {
    for (const w of localAnswer(q, c.adv.k).split(/(?<=\s)/)) { if (sig.aborted) return; on(w); await new Promise(r => setTimeout(r, 16)); }
    return;
  }
  const system = c.adv.system + STYLE[c.adv.style] + (c.adv.tools ? '\n\n' + TOOLS_DOC : '') + (c.adv.useCV ? '\n\nCONTEXTO DEL PORTFOLIO:\n' + buildContext(q, c.adv.k) : '');
  const msgs = [...hist.filter(m => m.t).slice(-Math.max(0, c.adv.hist)).map(m => ({ role: m.r === 'user' ? 'user' : 'assistant', content: m.t })), { role: 'user', content: q }];
  const signal = (AbortSignal as any).any?.([sig, AbortSignal.timeout(c.adv.timeout * 1000)]) ?? sig;
  const post = async (url: string, headers: Record<string, string>, body: object) => {
    const r = await fetch(url, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`); return r;
  };
  if (e.kind === 'ollama') {
    const r = await post(c.ollama.url + '/api/chat', {}, { model: e.model, stream: c.adv.stream, messages: [{ role: 'system', content: system }, ...msgs], options: { temperature: c.adv.temp, num_predict: c.adv.maxTokens } });
    if (!c.adv.stream) return on((await r.json()).message.content);
    for await (const l of lines(r)) on(JSON.parse(l).message?.content || '');
  } else if (e.kind === 'openai') {
    const r = await post(c.openai.url + '/chat/completions', c.openai.key ? { Authorization: 'Bearer ' + c.openai.key } : {}, { model: e.model, stream: c.adv.stream, temperature: c.adv.temp, max_tokens: c.adv.maxTokens, messages: [{ role: 'system', content: system }, ...msgs] });
    if (!c.adv.stream) return on((await r.json()).choices[0].message.content);
    for await (const l of lines(r)) { if (!l.startsWith('data:')) continue; const d = l.slice(5).trim(); if (d === '[DONE]') break; on(JSON.parse(d).choices?.[0]?.delta?.content || ''); }
  } else {
    const r = await post('https://api.anthropic.com/v1/messages', { 'x-api-key': c.anthropic.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, { model: e.model, max_tokens: c.adv.maxTokens, temperature: c.adv.temp, system, messages: msgs });
    on((await r.json()).content?.[0]?.text || '');
  }
}
