import { useEffect, useRef, useState } from 'react';
import { Accessibility, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import type { Prefs } from '../hooks/usePrefs';
import { useSpeech } from '../hooks/useSpeech';

type Props = { p: Prefs; set: (k: keyof Prefs, v: Prefs[keyof Prefs]) => void; reset: () => void };
const SEG: { k: keyof Prefs; legend: string; opts: [Prefs[keyof Prefs], string][] }[] = [
  { k: 'theme', legend: 'Tema', opts: [['auto', 'Auto'], ['light', 'Claro'], ['dark', 'Oscuro']] },
  { k: 'size', legend: 'Tamaño de texto', opts: [[0, '100%'], [1, '115%'], [2, '130%'], [3, '150%']] },
  { k: 'space', legend: 'Espaciado de texto', opts: [[0, 'Normal'], [1, 'Amplio'], [2, 'Máximo']] },
];
const SW: [keyof Prefs, string][] = [['dys', 'Tipografía para dislexia'], ['contrast', 'Alto contraste'], ['cb', 'Paleta para daltonismo'], ['motion', 'Animaciones'], ['links', 'Resaltar enlaces'], ['focus', 'Modo lectura simple'], ['ruler', 'Guía de lectura']];

export function A11yPanel({ p, set, reset }: Props) {
  const [open, setOpen] = useState(false);
  const head = useRef<HTMLHeadingElement>(null), btn = useRef<HTMLButtonElement>(null);
  const speech = useSpeech();
  useEffect(() => { if (open) head.current?.focus(); }, [open]);
  useEffect(() => {
    if (!p.ruler) return;
    const mv = (e: PointerEvent) => document.documentElement.style.setProperty('--y', `${e.clientY - 20}px`);
    addEventListener('pointermove', mv); return () => removeEventListener('pointermove', mv);
  }, [p.ruler]);
  const close = () => { setOpen(false); btn.current?.focus(); };
  return <>
    {p.ruler && <div className="ruler" aria-hidden="true" />}
    <button ref={btn} className="btn btn-ink fab" aria-expanded={open} aria-controls="a11y" onClick={() => setOpen(!open)}><Accessibility size={20} aria-hidden="true" />Accesibilidad</button>
    {open && <section id="a11y" className="panel" role="dialog" aria-labelledby="a11y-t" onKeyDown={e => e.key === 'Escape' && close()}>
      <h2 id="a11y-t" ref={head} tabIndex={-1}>Ajustes de accesibilidad</h2>
      {SEG.map(s => <fieldset key={s.k}><legend>{s.legend}</legend><div className="seg">{s.opts.map(([v, l]) => <label key={String(v)}><input type="radio" name={s.k} checked={p[s.k] === v} onChange={() => set(s.k, v)} /><span>{l}</span></label>)}</div></fieldset>)}
      {SW.map(([k, l]) => <label key={k} className="sw"><input type="checkbox" role="switch" checked={!!p[k]} onChange={e => set(k, e.target.checked)} /><span>{l}</span></label>)}
      <div className="row" style={{ marginTop: '.8rem' }}>
        {speech.ok && <button className="btn btn-ink" onClick={speech.toggle}>{speech.on ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}{speech.on ? 'Parar lectura' : 'Leer en voz alta'}</button>}
        <button className="btn btn-ghost" onClick={reset}><RotateCcw size={18} aria-hidden="true" />Restablecer</button>
        <button className="btn btn-ghost" onClick={close}>Cerrar</button>
      </div>
    </section>}
  </>;
}
