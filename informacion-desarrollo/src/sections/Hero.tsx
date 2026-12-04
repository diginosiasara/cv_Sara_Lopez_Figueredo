import { useState, type CSSProperties } from 'react';
import { ArrowDown, Check, Download, Sparkles } from 'lucide-react';
import { profile as p } from '../data/profile';
import { buildCV, downloadText } from '../lib/cv';
import foto from '../assets/sara-ia.webp';
import { ECG } from '../components/Pulse';
import { ExtLink } from '../components/ExtLink';

const SYM = ['{ }', '</>', 'SELECT', '01', 'AI', '∑', '=>', '♥', '[ ]', 'SQL', '10', '#'];
export function Hero() {
  const [done, setDone] = useState(false);
  return <section id="inicio" className="hero dark" aria-labelledby="h1">
    <span className="aurora" aria-hidden="true" /><span className="nodes" aria-hidden="true" />
    <span className="rain" aria-hidden="true">{SYM.map((t, i) => <i key={i} style={{ '--x': `${(i * 13 + 5) % 95}%`, '--d': `${(i % 5) * -3}s`, '--t': `${14 + (i % 4) * 4}s` } as CSSProperties}>{t}</i>)}</span>
    <div className="wrap hero-grid">
      <div className="stack">
        <p className="kicker"><Sparkles size={16} aria-hidden="true" />Madrid · Disponible para nuevos proyectos</p>
        <h1 id="h1">Sara López-Figueredo <span className="shine">Sainz</span></h1>
        <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{p.role}</p>
        <p className="muted" style={{ fontSize: '1.1rem' }}>{p.quote}</p>
        <div className="row">
          <a className="btn btn-main" href="#contacto">Contacto</a>
          <a className="btn btn-ghost" href="#proyectos">Ver proyectos<ArrowDown size={16} aria-hidden="true" /></a>
          <a className="btn btn-light" href="CV-Sara-Lopez-Figueredo-Desarrolladora.pdf" download onClick={() => setDone(true)}><Download size={17} aria-hidden="true" />Descargar CV (PDF)</a>
          <button className="btn btn-ghost" onClick={() => { downloadText('CV-Sara-Lopez-Figueredo-Sainz.txt', buildCV()); setDone(true); }}>Versión .txt</button>
        </div>
        <p role="status" className="row" style={{ minHeight: '1.5rem', color: 'var(--accent-2)' }}>{done && <><Check size={16} aria-hidden="true" />Descarga iniciada.</>}</p>
        <ul className="chips" aria-label="Ámbitos">{p.badges.map(b => <li key={b} className="tag">{b}</li>)}</ul>
        <ul className="hashtags" aria-label="Hashtags">{p.hashtags.map(h => <li key={h}>#{h}</li>)}</ul>
      </div>
      <aside className="card on-dark" aria-label="Resumen">
        <div className="photo-wrap">
          <span className="ring" aria-hidden="true" />
          <img src={foto} width={640} height={640} fetchPriority="high" alt="Ilustración de Sara López-Figueredo Sainz sonriendo, rodeada de iconos de IA, código, bases de datos y nube" />
        </div>
        <div className="term" aria-hidden="true"><div className="winbar"><i /><i /><i /><span>sara.ts</span></div><p>$ sara --perfil</p><p>&gt; software · IA · datos · salud</p><p>&gt; producto real, probado, accesible<b className="caret" /></p></div>
        <dl className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', textAlign: 'center', margin: '1.2rem 0' }}>{p.facts.map(([n, l]) => <div key={l}><dt className="sr-only">{l}</dt><dd><strong style={{ fontSize: '1.4rem' }}><span className="sr-only">{n}</span><span className="count" aria-hidden="true" data-suf={n.replace(/[0-9]/g, '')} style={{ '--to': parseInt(n) } as CSSProperties} /></strong><br /><small className="muted">{l}</small></dd></div>)}</dl>
        <ul className="stack">{p.links.map(l => <li key={l.href}><ExtLink href={l.href} className="btn btn-ghost"><span>{l.label}:&nbsp;{l.text}</span></ExtLink></li>)}</ul>
      </aside>
    </div>
    <svg className="ecg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path className="ecg-base" d={ECG} /><path className="ecg-pulse" pathLength={1} d={ECG} /></svg>
  </section>;
}
