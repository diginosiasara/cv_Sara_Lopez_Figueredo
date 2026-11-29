import { useCallback, useRef, useState } from 'react';
import { ask, loadCfg, resolveEngine, type Engine, type Msg } from '../lib/ai';
import { localAnswer } from '../lib/knowledge';

const HELLO: Msg = { r: 'bot', t: '¡Hola! Soy el asistente del portfolio de Sara. Pregúntame por sus proyectos, experiencia, formación o cómo contactar.' };
/** Estado del chat: mensajes, motor activo, envío en streaming y cancelación. */
export function useChat() {
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<Engine | null>(null);
  const ac = useRef<AbortController | null>(null);
  const refresh = useCallback(() => { setEngine(null); resolveEngine(loadCfg(), true).then(setEngine); }, []);
  const patch = (f: (t: string) => string) => setMsgs(m => { const c = [...m]; c[c.length - 1] = { r: 'bot', t: f(c[c.length - 1].t) }; return c; });
  const send = async (q: string) => {
    if (!q.trim() || busy) return;
    const cfg = loadCfg(), hist = msgs; ac.current = new AbortController();
    setMsgs(m => [...m, { r: 'user', t: q }, { r: 'bot', t: '' }]); setBusy(true);
    try {
      const e = await resolveEngine(cfg); setEngine(e);
      await ask(cfg, e, hist, q, tok => patch(t => t + tok), ac.current.signal);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') patch(t => (t ? t + '\n\n' : '') + `⚠ No pude usar el motor de IA (${(err as Error).message}). Respondo con la información del CV:\n\n${localAnswer(q, cfg.adv.k)}`);
    } finally { setBusy(false); }
  };
  return { msgs, busy, engine, send, refresh, stop: () => ac.current?.abort(), clear: () => setMsgs([HELLO]) };
}
