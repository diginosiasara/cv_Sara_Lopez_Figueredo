import { Award, BrainCircuit, Check, Code2, Workflow } from 'lucide-react';
import { profile } from '../data/profile';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const what = [
  { I: Code2, t: 'Desarrollo producto real', d: 'Apps y plataformas funcionales, de idea a uso.' },
  { I: Workflow, t: 'Arquitectura con criterio', d: 'Modular, cliente-servidor, MCP, APIs, pruebas.' },
  { I: BrainCircuit, t: 'IA + datos integrados', d: 'VLM, OCR, RAG, Ollama, estadística, datasets.' },
];
export function About() {
  return <section id="que-hago" className="wrap sec" aria-labelledby="t-hago">
    <SectionHead id="t-hago" kicker="Qué hago" title="Producto funcional, decisiones con criterio y tecnología útil." />
    <ul className="grid">{what.map(({ I, t, d }, i) => <Reveal as="li" i={i} key={t}><article className="card" style={{ height: '100%' }}><span className="ico"><I aria-hidden="true" /></span><h3>{t}</h3><p className="muted">{d}</p></article></Reveal>)}</ul>
    <Reveal><div className="card aporta" style={{ marginTop: '1.5rem', padding: 'clamp(1.4rem,4vw,2.2rem)' }}>
      <h3 className="row"><Award aria-hidden="true" style={{ color: 'var(--accent-2)' }} />Lo que aporto a un equipo</h3>
      <ul className="grid" style={{ marginTop: '1.2rem' }}>{profile.value.map(v => <li key={v} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}><Check size={20} aria-hidden="true" style={{ color: 'var(--accent-2)', marginTop: '.3rem' }} />{v}</li>)}</ul>
    </div></Reveal>
  </section>;
}
