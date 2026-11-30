import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { filters, projects } from '../data/projects';
import { profile } from '../data/profile';
import { useMore, MoreBtn } from '../components/More';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { ExtLink } from '../components/ExtLink';

const teaser = (d: string) => d.split('. ')[0] + '.'; // primera frase: menos carga cognitiva
export function Projects() {
  const [f, setF] = useState('Todos');
  const list = useMemo(() => f === 'Todos' ? projects : projects.filter(p => p.cat === f), [f]);
  const m = useMore(list.length, 4);
  return <section id="proyectos" className="dark sec" aria-labelledby="t-proy"><div className="wrap">
    <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <SectionHead id="t-proy" kicker="Proyectos independientes" title="Trabajo que ya funciona en manos de personas." />
      <div className="row"><ExtLink href={profile.projectsUrl} className="btn btn-main">Web de proyectos</ExtLink><ExtLink href={profile.links[0].href} className="btn btn-ghost">GitHub</ExtLink></div>
    </div>
    <div className="chips" role="group" aria-label="Filtrar proyectos por categoría">{filters.map(x => <button key={x} className="chip" aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>)}</div>
    <p className="muted" role="status" style={{ margin: '1rem 0' }}>Mostrando {list.length} de {projects.length} proyectos</p>
    <ul className="grid">{list.slice(0, m.all || f !== 'Todos' ? 99 : 4).map((p, i) => <Reveal as="li" i={i} key={p.name}><article className="card on-dark" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="winbar" aria-hidden="true" style={{ margin: '-1.4rem -1.4rem 1.1rem', borderRadius: 'var(--r) var(--r) 0 0' }}><i /><i /><i /><span>{p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md</span></div>
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="pill" style={{ background: 'var(--accent-2)', color: '#052a28' }}>{p.cat}</span><span className="muted" style={{ fontSize: '.8rem' }}>{p.metric} · {p.metric2}</span></div>
      <h3 style={{ fontSize: '1.7rem' }}>{p.name}</h3><p style={{ color: 'var(--accent-2)', fontWeight: 600 }}>{p.sub}</p>
      <p className="muted" style={{ marginTop: '.7rem' }}>{teaser(p.desc)}</p>
      <details style={{ marginTop: '.5rem' }}><summary>Descripción completa<ChevronDown size={16} aria-hidden="true" /><span className="sr-only"> de {p.name}</span></summary><p className="muted">{p.desc}</p></details>
      <ul className="tags" aria-label="Tecnologías" style={{ marginTop: 'auto', paddingTop: '1rem' }}>{p.stack.map(s => <li key={s} className="tag">{s}</li>)}</ul>
    </article></Reveal>)}</ul>
    {f === 'Todos' && <MoreBtn m={m} label="proyectos" />}
  </div></section>;
}
