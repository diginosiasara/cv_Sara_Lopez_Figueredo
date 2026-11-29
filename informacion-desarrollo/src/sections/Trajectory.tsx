import { GraduationCap, MapPin } from 'lucide-react';
import { education } from '../data/education';
import { experience } from '../data/experience';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

export function Trajectory() {
  return <div className="wrap sec split">
    <section id="formacion" aria-labelledby="t-form">
      <SectionHead id="t-form" kicker="Formación" title="Aprendizaje continuo, con base y oficio." />
      <ul className="stack">{education.map((e, i) => <Reveal as="li" i={i % 4} key={e.title}><article className="card" style={{ display: 'flex', gap: '1rem' }}><GraduationCap aria-hidden="true" style={{ color: 'var(--accent)' }} /><div><h3 style={{ margin: 0, fontSize: '1.05rem' }}>{e.title} <span className="tag">{e.meta}</span></h3><p className="muted" style={{ marginTop: '.4rem', fontSize: '.92rem' }}>{e.detail}</p></div></article></Reveal>)}</ul>
    </section>
    <section id="experiencia" aria-labelledby="t-exp">
      <SectionHead id="t-exp" kicker="Experiencia" title="Trayectoria en producto, aula y servicios." />
      <ol className="timeline">{experience.map((e, i) => <Reveal as="li" i={i} key={e.role}><article className="card">
        <span className="dot" aria-hidden="true" />
        <div className="row" style={{ justifyContent: 'space-between' }}><span className="pill">{e.years}</span><span className="muted row" style={{ gap: '.25rem', fontSize: '.85rem' }}><MapPin size={14} aria-hidden="true" />{e.place}</span></div>
        <h3>{e.role}</h3><p style={{ color: 'var(--accent)', fontWeight: 600 }}>{e.org}</p>
        <ul className="list" style={{ marginTop: '1rem' }}>{e.points.map(x => <li key={x} className="muted">{x}</li>)}</ul>
      </article></Reveal>)}</ol>
    </section>
  </div>;
}
