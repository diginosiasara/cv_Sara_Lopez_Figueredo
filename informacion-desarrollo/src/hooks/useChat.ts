import { useCallback, useEffect, useRef, useState } from 'react';
import { ask, loadCfg, resolveEngine, type Engine, type Msg } from '../lib/ai';
import { sources } from '../lib/knowledge';
import { speak, stopSpeak } from '../lib/speech';
import { parseCalls, planLocal, runCall, stripActions } from '../lib/agent';

const HELLO: Msg = { r: 'bot', t: '¡Hola! Soy el asistente del portfolio de Sara. Pregúntame por sus proyectos, experiencia, formación o cómo contactar. También puedo llevarte a una sección, filtrar sus cursos o ajustar la accesibilidad.' };
const SAVED = 'sl-chat';
const init = (): Msg[] => { try { if (loadCfg().adv.persist) { const m = JSON.parse(localStorage.getItem(SAVED) || 'null'); if (Array.isArray(m) && m.length) return m; } } catch { /* sin historial */ } return [HELLO]; };
/** Estado del chat: mensajes, motor, bucle agéntico (hasta 2 pasos con observación), regenerar y lectura en voz alta. */
export function useChat() {
  const [msgs, setMsgs] = useState<Msg[]>(init);
  const [busy, setBusy] = useState(false), [reading, setReading] = useState(-1);
  const [engine, setEngine] = useState<Engine | null>(null);
  const ac = useRef<AbortController | null>(null);
  useEffect(() => { try { if (loadCfg().adv.persist) localStorage.setItem(SAVED, JSON.stringify(msgs.slice(-30))); else localStorage.removeItem(SAVED); } catch { /* ignorar */ } }, [msgs]);
  useEffect(() => () => stopSpeak(), []);
  const refresh = useCallback(() => { setEngine(null); resolveEngine(loadCfg(), true).then(setEngine); }, []);
  const stopRead = () => { stopSpeak(); setReading(-1); };
  const read = (i: number) => { if (reading === i) return stopRead(); setReading(i); speak(stripActions(msgs[i].t), loadCfg().voice, () => setReading(-1)); };
  const patch = (f: (t: string) => string) => setMsgs(m => { const c = [...m]; c[c.length - 1] = { ...c[c.length - 1], t: f(c[c.length - 1].t) }; return c; });
  const send = async (q: string, base?: Msg[]) => {
    if (!q.trim() || busy) return;
    stopRead();
    const cfg = loadCfg(), hist = base ?? msgs; ac.current = new AbortController();
    if (cfg.adv.tools) { const plan = planLocal(q); if (plan.length) { setMsgs([...hist, { r: 'user', t: q }, { r: 'bot', t: 'Hecho. Esto es lo que he ejecutado:', acts: plan.map(runCall) }]); return; } }
    setMsgs([...hist, { r: 'user', t: q }, { r: 'bot', t: '', src: cfg.adv.useCV ? sources(q, cfg.adv.k) : [] }]); setBusy(true);
    let full = '', turn = hist, prompt = q, acts: string[] = [];
    try {
      const e = await resolveEngine(cfg); setEngine(e);
      for (let step = 0; step < 2; step++) {            // bucle agéntico: pensar → actuar → observar → responder
        let acc = '';
        await ask(cfg, e, turn, prompt, tok => { acc += tok; full += tok; patch(t => t + tok); }, ac.current.signal);
        const calls = cfg.adv.tools && e.kind !== 'local' ? parseCalls(acc) : [];
        if (!calls.length || step === 1) { if (calls.length) acts = [...acts, ...calls.map(runCall)]; break; }
        const res = calls.map(runCall); acts = [...acts, ...res];
        turn = [...turn, { r: 'user', t: prompt }, { r: 'bot', t: stripActions(acc) }];
        prompt = `[Resultado de las herramientas: ${res.join('; ')}] Responde ahora en una o dos frases confirmando lo hecho.`;
        patch(t => stripActions(t) + '\n\n'); full += '\n\n';
      }
      if (acts.length) setMsgs(m => { const c = [...m]; c[c.length - 1] = { ...c[c.length - 1], acts }; return c; });
      if (cfg.voice.auto && full) { setReading(hist.length + 1); speak(stripActions(full), cfg.voice, () => setReading(-1)); }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') patch(t => (t ? stripActions(t) + '\n\n' : '') + `⚠ No pude usar el motor de IA (${(err as Error).message}). Revisa los ajustes (engranaje) o usa el modo CV.`);
    } finally { setBusy(false); }
  };
  const regen = () => { const i = msgs.map(m => m.r).lastIndexOf('user'); if (i >= 0 && !busy) send(msgs[i].t, msgs.slice(0, i)); };
  return { msgs, busy, engine, reading, send, regen, refresh, read, stopRead, stop: () => ac.current?.abort(), clear: () => { stopRead(); setMsgs([HELLO]); } };
}
