import { useEffect, useState } from 'react';
import { canSpeak, getVoices, speak } from '../lib/speech';
import { loadCfg, saveCfg, type Cfg } from '../lib/ai';

/** Ajustes rápidos dentro del chat. Comparten almacenamiento con /modelos-ia/. */
export function ChatSettings({ onSaved }: { onSaved: (engineChanged: boolean) => void }) {
  const [c, setC] = useState<Cfg>(loadCfg), [vs, setVs] = useState(getVoices());
  useEffect(() => { if (!canSpeak) return; const f = () => setVs(getVoices()); speechSynthesis.addEventListener('voiceschanged', f); return () => speechSynthesis.removeEventListener('voiceschanged', f); }, []);
  const upd = (f: (n: Cfg) => void, engine = false) => { const n = structuredClone(c); f(n); setC(n); saveCfg(n); onSaved(engine); };
  const pk = c.mode === 'openai' ? 'openai' : c.mode === 'anthropic' ? 'anthropic' : 'ollama';
  return <div className="cs">
    <fieldset><legend>Motor de IA</legend>
      <label>Motor<select value={c.mode} onChange={e => upd(n => { n.mode = e.target.value as Cfg['mode']; }, true)}>
        <option value="auto">Automático (recomendado)</option><option value="ollama">Ollama (local)</option><option value="openai">Compatible OpenAI</option><option value="anthropic">Claude (API)</option><option value="local">Solo CV (sin IA)</option></select></label>
      {c.mode !== 'local' && <label>Modelo {c.mode === 'auto' && '(opcional)'}<input value={c[pk].model} onChange={e => upd(n => { n[pk].model = e.target.value; }, true)} placeholder="vacío = primero disponible" /></label>}
      <label>Estilo de respuesta<select value={c.adv.style} onChange={e => upd(n => { n.adv.style = e.target.value as Cfg['adv']['style']; })}><option value="breve">Breve</option><option value="normal">Normal</option><option value="detallada">Detallada</option></select></label>
      <label>Creatividad: {c.adv.temp}<input type="range" min="0" max="1.5" step="0.1" value={c.adv.temp} onChange={e => upd(n => { n.adv.temp = +e.target.value; })} /></label>
      <label className="chk"><input type="checkbox" checked={c.adv.stream} onChange={e => upd(n => { n.adv.stream = e.target.checked; })} />Mostrar la respuesta mientras se escribe</label>
      <label className="chk"><input type="checkbox" checked={c.adv.persist} onChange={e => upd(n => { n.adv.persist = e.target.checked; })} />Recordar la conversación</label>
      <label className="chk"><input type="checkbox" checked={c.adv.tools} onChange={e => upd(n => { n.adv.tools = e.target.checked; })} />Modo agente: puede ejecutar acciones en la página</label>
    </fieldset>
    {canSpeak && <fieldset><legend>Lectura en voz alta</legend>
      <label className="chk"><input type="checkbox" checked={c.voice.auto} onChange={e => upd(n => { n.voice.auto = e.target.checked; })} />Modo lector de pantalla: leer cada respuesta</label>
      <label>Voz<select value={c.voice.name} onChange={e => upd(n => { n.voice.name = e.target.value; })}><option value="">Predeterminada</option>{vs.map(v => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}</select></label>
      <label>Velocidad: {c.voice.rate}×<input type="range" min="0.5" max="2" step="0.1" value={c.voice.rate} onChange={e => upd(n => { n.voice.rate = +e.target.value; })} /></label>
      <button type="button" className="btn btn-ink" onClick={() => speak('Hola, así sonará la lectura de las respuestas.', c.voice, () => {})}>▶ Probar voz</button>
      <p className="note" style={{ padding: 0, marginTop: '.5rem' }}>Si ya usas un lector de pantalla (NVDA, JAWS, VoiceOver), deja esta opción desactivada para que no hablen a la vez.</p>
    </fieldset>}
    <a className="btn btn-ghost" href="modelos-ia/index.html" target="_blank" rel="noopener noreferrer">Todas las opciones y claves API<span className="sr-only"> (pestaña nueva)</span></a>
  </div>;
}
