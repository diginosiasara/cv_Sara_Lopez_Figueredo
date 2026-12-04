import { useMemo, useState } from 'react';
import { competencies } from '../data/competencies';
import { useMore, MoreBtn } from '../components/More';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); // tolera tildes
export function Skills() {
  const [q, setQ] = useState('');
  const list = useMemo(() => { const n = norm(q.trim()); return n ? competencies.filter(c => norm(c.title).includes(n) || c.tags.some(t => norm(t).includes(n))) : competencies; }, [q]);
  const m = useMore(list.length, 6);
  return <div className="band"><section id="competencias" className="wrap sec" aria-labelledby="t-comp">
    <SectionHead id="t-comp" kicker="Competencias técnicas" title="Un perfil amplio, con profundidad técnica." />
    <div role="search" aria-label="Buscar en competencias" style={{ maxWidth: '26rem' }}><label className="label" htmlFor="q">Buscar competencia</label><input id="q" type="search" className="field" value={q} onChange={e => setQ(e.target.value)} placeholder="Python, Power BI, accesibilidad…" autoComplete="off" /></div>
    <p className="muted" role="status" style={{ margin: '.8rem 0 1.2rem' }}>{list.length} de {competencies.length} áreas{q && ` para «${q}»`}</p>
    <ul className="grid">{list.slice(0, q || m.all ? 99 : 6).map((c, i) => <Reveal as="li" i={i % 6} key={c.title}><article className="card" style={{ height: '100%' }}><span className="ico"><c.icon size={22} aria-hidden="true" /></span><h3>{c.title}</h3><ul className="tags" aria-label="Tecnologías">{c.tags.map(t => <li key={t} className="tag">{t}</li>)}</ul></article></Reveal>)}</ul>
    {!q && <MoreBtn m={m} label="áreas" />}
    {!list.length && <div className="empty"><p>Sin resultados para esta búsqueda.</p><button className="btn btn-ink" style={{ marginTop: '.8rem' }} onClick={() => setQ('')}>Mostrar todas</button></div>}
  </section></div>;
}
