import { GraduationCap } from 'lucide-react';
import { education } from '../data/education';
import { useMore, MoreBtn } from '../components/More';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

export function Trajectory() {
  const m = useMore(education.length, 4);
  return <section id="formacion" className="wrap sec" aria-labelledby="t-form">
    <SectionHead id="t-form" kicker="Formación reglada" title="Aprendizaje continuo, con base y oficio." />
    <ul className="grid">{education.slice(0, m.all ? 99 : 4).map((e, i) => <Reveal as="li" i={i % 4} key={e.title}><article className="card" style={{ display: 'flex', gap: '1rem', height: '100%' }}><GraduationCap aria-hidden="true" style={{ color: 'var(--accent)' }} /><div><h3 style={{ margin: 0, fontSize: '1.05rem' }}>{e.title} <span className="tag">{e.meta}</span></h3><p className="muted" style={{ marginTop: '.4rem', fontSize: '.92rem' }}>{e.detail}</p></div></article></Reveal>)}</ul>
    <MoreBtn m={m} label="títulos" />
  </section>;
}
