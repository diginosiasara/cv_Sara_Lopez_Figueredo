import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Check, Copy, Headphones, Maximize2, MessageCircle, Mic, Minimize2, RefreshCw, RotateCcw, Send, Settings, Square, Volume2, X } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { Md } from './Md';
import { ChatSettings } from './ChatSettings';
import { loadCfg, saveCfg } from '../lib/ai';
import { runCall, stripActions } from '../lib/agent';
import { canSpeak, plain } from '../lib/speech';
import avatar from '../assets/sara-ia.webp';

const IDEAS = ['¿Qué proyectos ha hecho?', '¿Qué experiencia tiene en sanidad?', '¿Qué sabe de IA y datos?', '¿Cuál es su ruta técnica?', '¿Qué formación tiene?', '¿Cómo puedo contactar?'];
const FOLLOW: Record<string, string[]> = { proyectos: ['¿Qué tecnologías usa en sus proyectos?', 'Abre la web de proyectos'], experiencia: ['Llévame a la experiencia', '¿Qué está cursando ahora?'], ruta: ['Muéstrame los cursos de Python', '¿Qué está cursando ahora?'], formacion: ['Muéstrame los cursos de Python', '¿Qué está cursando ahora?'], competencias: ['¿Qué tecnologías usa en sus proyectos?', 'Muéstrame los cursos de Power BI'] };
const SR = typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;
export function ChatBot() {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [mic, setMic] = useState(false);
  const { msgs, busy, engine, reading, send, regen, stop, refresh, clear, read } = useChat();
  const [stick, setStick] = useState(true), [big, setBig] = useState(false);
  const [settings, setSettings] = useState(false), [auto, setAuto] = useState(() => loadCfg().voice.auto), [copied, setCopied] = useState(-1);
  const toggleAuto = () => { const c = loadCfg(); c.voice.auto = !auto; saveCfg(c); setAuto(!auto); };
  const copy = (i: number) => { navigator.clipboard?.writeText(plain(stripActions(msgs[i].t))); setCopied(i); setTimeout(() => setCopied(-1), 1500); };
  const head = useRef<HTMLHeadingElement>(null), btn = useRef<HTMLButtonElement>(null), log = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) { head.current?.focus(); refresh(); } }, [open, refresh]);
  useEffect(() => { if (stick) log.current?.scrollTo({ top: 1e6, behavior: busy ? 'auto' : 'smooth' }); }, [msgs, stick, busy]);
  const onScroll = () => { const el = log.current; if (el) setStick(el.scrollHeight - el.scrollTop - el.clientHeight < 60); };
  const close = () => { setOpen(false); btn.current?.focus(); };
  const go = (t: string) => { setStick(true); send(t); setQ(''); };
  const dictate = () => {
    const r = new SR(); r.lang = 'es-ES'; r.onresult = (e: any) => setQ(e.results[0][0].transcript); r.onend = () => setMic(false); r.onerror = () => setMic(false); r.start(); setMic(true);
  };
  const sec = msgs[msgs.length - 1]?.src?.[0]?.sec || '';
  const ideas = [...(FOLLOW[sec] || []), ...IDEAS].filter(i => !msgs.some(m => m.t === i)).slice(0, 3);
  const live = engine && engine.kind !== 'local';
  return <>
    <button ref={btn} className="btn btn-main fab-chat" aria-expanded={open} aria-controls="chat" onClick={() => setOpen(!open)}><MessageCircle size={20} aria-hidden="true" />Asistente IA</button>
    {open && <section id="chat" className={`chat ${big ? 'big' : ''}`} role="dialog" aria-labelledby="chat-t" onKeyDown={e => e.key === 'Escape' && close()}>
      <header>
        <img className="av" src={avatar} alt="" width={40} height={40} />
        <div style={{ flex: 1, minWidth: 0 }}><h2 id="chat-t" ref={head} tabIndex={-1}>Asistente de Sara</h2>
          <small><i className={`st ${live ? 'on' : ''}`} aria-hidden="true" />{engine ? `${live ? 'IA conectada' : 'Modo CV'} · ${engine.label}${engine.model ? ' · ' + engine.model : ''}` : 'Detectando motor…'}</small></div>
        <button className="icon-btn hide-sm" aria-pressed={big} onClick={() => setBig(!big)} aria-label="Ampliar el chat">{big ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}</button>
        <button className="icon-btn" onClick={clear} aria-label="Nueva conversación"><RotateCcw size={18} aria-hidden="true" /></button>
        {canSpeak && <button className="icon-btn" aria-pressed={auto} onClick={toggleAuto} aria-label="Modo lector de pantalla: leer las respuestas en voz alta"><Headphones size={18} aria-hidden="true" /></button>}
        <button className="icon-btn" aria-pressed={settings} aria-expanded={settings} onClick={() => setSettings(!settings)} aria-label="Ajustes del asistente"><Settings size={18} aria-hidden="true" /></button>
        <button className="icon-btn" onClick={close} aria-label="Cerrar asistente"><X size={18} aria-hidden="true" /></button>
      </header>
      {settings ? <ChatSettings onSaved={e => { setAuto(loadCfg().voice.auto); if (e) refresh(); }} /> : <>
      <div className="log" role="log" aria-live="polite" aria-label="Conversación" ref={log} onScroll={onScroll}>
        {msgs.map((m, i) => <div key={i} className={`msg ${m.r === 'user' ? 'u' : 'b'}`}>{m.t ? (m.r === 'user' ? m.t : <><Md text={stripActions(m.t)} />{!!m.acts?.length && <ul className="acts-done" aria-label="Acciones realizadas">{m.acts.map(a => <li key={a}>✓ {a}</li>)}</ul>}{!!m.src?.length && <div className="srcs"><span>Ver en la web:</span>{m.src.map(s => <button key={s.label} onClick={() => runCall({ tool: 'ir', args: { id: s.sec } })}>{s.label}</button>)}</div>}</>) : <span className="dots" aria-label="Escribiendo"><span /><span /><span /></span>}
          {m.r === 'bot' && m.t && !(busy && i === msgs.length - 1) && <div className="acts">
            {canSpeak && <button onClick={() => read(i)} aria-pressed={reading === i}>{reading === i ? <Square size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}{reading === i ? 'Detener' : 'Escuchar'}<span className="sr-only"> esta respuesta</span></button>}
            <button onClick={() => copy(i)}>{copied === i ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{copied === i ? 'Copiado' : 'Copiar'}</button>{i === msgs.length - 1 && msgs[i - 1]?.r === 'user' && <button onClick={regen}><RefreshCw size={14} aria-hidden="true" />Regenerar</button>}</div>}</div>)}
      </div>
      {!stick && <button className="to-bottom" onClick={() => setStick(true)}><ArrowDown size={14} aria-hidden="true" />Ir al final</button>}
      {!busy && <div className="chips-q" aria-label="Preguntas sugeridas">{ideas.map(i => <button key={i} onClick={() => go(i)}>{i}</button>)}</div>}
      <form onSubmit={e => { e.preventDefault(); go(q); }}>
        <label className="sr-only" htmlFor="cq">Tu pregunta</label>
        <input id="cq" className="field" value={q} onChange={e => setQ(e.target.value)} placeholder="Escribe o dicta tu pregunta…" autoComplete="off" />
        {SR && <button type="button" className={`btn btn-ink ${mic ? 'rec' : ''}`} onClick={dictate} aria-label="Dictar pregunta por voz" aria-pressed={mic}><Mic size={16} aria-hidden="true" /></button>}
        {busy ? <button type="button" className="btn btn-ink" onClick={stop} aria-label="Parar respuesta"><Square size={16} aria-hidden="true" /></button> : <button type="submit" className="btn btn-main" aria-label="Enviar"><Send size={16} aria-hidden="true" /></button>}
      </form></>}
      <p className="note">Tus preguntas se envían solo al motor que elijas en Ajustes; en modo CV no salen del navegador.</p>
    </section>}
  </>;
}
