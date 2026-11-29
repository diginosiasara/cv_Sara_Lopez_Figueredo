import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Mic, RotateCcw, Send, Settings, Square, X } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { Md } from './Md';
import avatar from '../assets/sara-ia.webp';

const IDEAS = ['¿Qué proyectos ha hecho?', '¿Qué experiencia tiene en sanidad?', '¿Qué sabe de IA y datos?', '¿Cuál es su ruta técnica?', '¿Qué formación tiene?', '¿Cómo puedo contactar?'];
const SR = typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;
export function ChatBot() {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [mic, setMic] = useState(false);
  const { msgs, busy, engine, send, stop, refresh, clear } = useChat();
  const head = useRef<HTMLHeadingElement>(null), btn = useRef<HTMLButtonElement>(null), log = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) { head.current?.focus(); refresh(); } }, [open, refresh]);
  useEffect(() => { log.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs]);
  const close = () => { setOpen(false); btn.current?.focus(); };
  const go = (t: string) => { send(t); setQ(''); };
  const dictate = () => {
    const r = new SR(); r.lang = 'es-ES'; r.onresult = (e: any) => setQ(e.results[0][0].transcript); r.onend = () => setMic(false); r.onerror = () => setMic(false); r.start(); setMic(true);
  };
  const ideas = IDEAS.filter(i => !msgs.some(m => m.t === i)).slice(0, 3);
  const live = engine && engine.kind !== 'local';
  return <>
    <button ref={btn} className="btn btn-main fab-chat" aria-expanded={open} aria-controls="chat" onClick={() => setOpen(!open)}><MessageCircle size={20} aria-hidden="true" />Asistente IA</button>
    {open && <section id="chat" className="chat" role="dialog" aria-labelledby="chat-t" onKeyDown={e => e.key === 'Escape' && close()}>
      <header>
        <img className="av" src={avatar} alt="" width={40} height={40} />
        <div style={{ flex: 1, minWidth: 0 }}><h2 id="chat-t" ref={head} tabIndex={-1}>Asistente de Sara</h2>
          <small><i className={`st ${live ? 'on' : ''}`} aria-hidden="true" />{engine ? `${live ? 'IA conectada' : 'Modo CV'} · ${engine.label}${engine.model ? ' · ' + engine.model : ''}` : 'Detectando motor…'}</small></div>
        <button className="icon-btn" onClick={clear} aria-label="Nueva conversación"><RotateCcw size={18} aria-hidden="true" /></button>
        <a className="icon-btn" href="modelos-ia/index.html" target="_blank" rel="noopener noreferrer" aria-label="Configurar modelos de IA (se abre en una pestaña nueva)"><Settings size={18} aria-hidden="true" /></a>
        <button className="icon-btn" onClick={close} aria-label="Cerrar asistente"><X size={18} aria-hidden="true" /></button>
      </header>
      <div className="log" role="log" aria-live="polite" aria-label="Conversación" ref={log}>
        {msgs.map((m, i) => <div key={i} className={`msg ${m.r === 'user' ? 'u' : 'b'}`}>{m.t ? (m.r === 'user' ? m.t : <Md text={m.t} />) : <span className="dots" aria-label="Escribiendo"><span /><span /><span /></span>}</div>)}
      </div>
      {!busy && <div className="chips-q" aria-label="Preguntas sugeridas">{ideas.map(i => <button key={i} onClick={() => go(i)}>{i}</button>)}</div>}
      <form onSubmit={e => { e.preventDefault(); go(q); }}>
        <label className="sr-only" htmlFor="cq">Tu pregunta</label>
        <input id="cq" className="field" value={q} onChange={e => setQ(e.target.value)} placeholder="Escribe o dicta tu pregunta…" autoComplete="off" />
        {SR && <button type="button" className={`btn btn-ink ${mic ? 'rec' : ''}`} onClick={dictate} aria-label="Dictar pregunta por voz" aria-pressed={mic}><Mic size={16} aria-hidden="true" /></button>}
        {busy ? <button type="button" className="btn btn-ink" onClick={stop} aria-label="Parar respuesta"><Square size={16} aria-hidden="true" /></button> : <button type="submit" className="btn btn-main" aria-label="Enviar"><Send size={16} aria-hidden="true" /></button>}
      </form>
      <p className="note">Tus preguntas se envían solo al motor que elijas en Ajustes; en modo CV no salen del navegador.</p>
    </section>}
  </>;
}
