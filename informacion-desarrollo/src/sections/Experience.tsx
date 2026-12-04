import { useState, type CSSProperties } from 'react';
import { ShieldCheck } from 'lucide-react';
import { experience, lanes } from '../data/experience';
import { useMore, MoreBtn } from '../components/More';
import { Timeline } from '../components/Timeline';
import { SectionHead } from '../components/SectionHead';
import { Reveal } from '../components/Reveal';

const kpis: [number, string][] = [[19, 'años de trayectoria laboral'], [5, 'destinos en Atención Primaria y hospital'], [60, 'meses certificados en el sistema sanitario público'], [6, 'acciones formativas como docente']];
export function Experience() {
  const [lane, setLane] = useState(-1);
  const list = experience.map((r, i) => [r, i] as const).filter(([r]) => lane < 0 || r.lane === lane);
  const m = useMore(list.length, 4);
  const pick = (i: number) => { m.setAll(true); setTimeout(() => document.getElementById(`exp-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80); };
  return <section id="experiencia" className="wrap sec" aria-labelledby="t-exp">
    <SectionHead id="t-exp" kicker="Experiencia" title="Tecnología, docencia y sanidad: una trayectoria con hilo conductor." />
    <ul className="kpis">{kpis.map(([v, l]) => <li key={l} className="card kpi"><strong><span className="sr-only">{String(v)}</span><span className="count" aria-hidden="true" data-suf="" style={{ '--to': v } as CSSProperties} /></strong><span className="muted">{l}</span></li>)}</ul>
    <Timeline roles={experience} lane={lane} onPick={pick} />
    <div className="chips lt" role="group" aria-label="Filtrar experiencia por ámbito">{['Todas', ...lanes].map((l, i) => <button key={l} className="chip" aria-pressed={lane === i - 1} onClick={() => setLane(i - 1)}>{l}</button>)}</div>
    <p className="muted" role="status" style={{ margin: '.8rem 0 1rem' }}>Mostrando {list.length} de {experience.length} puestos</p>
    <ol className="timeline">{list.slice(0, m.all || lane >= 0 ? 99 : 4).map(([e, i], k) => <Reveal as="li" i={k} key={i}><article id={`exp-${i}`} className="card">
      <span className="dot" aria-hidden="true" />
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="pill">{e.years}</span><span className={`lane-tag l${e.lane}`}>{lanes[e.lane]}</span></div>
      <h3>{e.role}</h3><p style={{ color: 'var(--accent)', fontWeight: 600 }}>{e.org} · {e.place}</p>
      <ul className="list" style={{ marginTop: '1rem' }}>{e.points.map(x => <li key={x} className="muted">{x}</li>)}</ul>
      {e.tools.length > 0 && <ul className="tags" aria-label="Herramientas">{e.tools.map(t => <li key={t} className="tag">{t}</li>)}</ul>}
      {e.projects.length > 0 && <p className="rel"><span>Relación con mis proyectos:</span> {e.projects.map(p => <a key={p} href="#proyectos" className="tag">{p}</a>)}</p>}
    </article></Reveal>)}</ol>
    {lane < 0 && <MoreBtn m={m} label="puestos" />}
    <p className="muted row" style={{ marginTop: '1.5rem' }}><ShieldCheck size={18} aria-hidden="true" />Certificados de funciones y hoja de servicios disponibles bajo petición.</p>
  </section>;
}
