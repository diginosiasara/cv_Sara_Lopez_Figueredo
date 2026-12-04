import { BrainCircuit, Building2, Code2, ShieldCheck } from 'lucide-react';
import { profile } from '../data/profile';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const icons = [Code2, Building2, BrainCircuit];
export function Stack() {
  return <section className="wrap sec" aria-labelledby="t-stack">
    <SectionHead id="t-stack" kicker="Stack y buenas prácticas" title="La forma de trabajar también es parte del producto." />
    <ul className="grid">
      {profile.stack.map(([t, d], i) => { const I = icons[i]; return <Reveal as="li" i={i} key={t}><article className="card" style={{ height: '100%' }}><span className="ico"><I aria-hidden="true" /></span><h3>{t}</h3><p className="muted">{d}</p></article></Reveal>; })}
      <Reveal as="li" i={3}><article className="card" style={{ height: '100%' }}><span className="ico"><ShieldCheck aria-hidden="true" /></span><h3>Buenas prácticas</h3><ul className="list">{profile.practices.map(x => <li key={x} className="muted">{x}</li>)}</ul></article></Reveal>
    </ul>
  </section>;
}
