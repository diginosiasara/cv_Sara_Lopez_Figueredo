import type { CSSProperties } from 'react';
import { KINDS, ruta, totalHours } from '../data/ruta';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const kpis: [number, string][] = [[totalHours, 'horas de formación técnica certificada (aprox.)'], [126, 'módulos de Microsoft Learn: Azure, Power BI e IA'], [2, 'certificados de profesionalidad de desarrollo']];
export function Ruta() {
  return <div className="band"><section id="ruta" className="wrap sec" aria-labelledby="t-ruta">
    <SectionHead id="t-ruta" kicker="Ruta técnica" title="Mi recorrido técnico: de los datos al código y a la IA." />
    <ul className="kpis">{kpis.map(([v, l]) => <li key={l} className="card kpi"><strong aria-label={String(v)}><span className="count" aria-hidden="true" data-suf="" style={{ '--to': v } as CSSProperties} /></strong><span className="muted">{l}</span></li>)}</ul>
    <ol className="route">{ruta.map((r, i) => <Reveal as="li" i={i % 3} key={r.t} className={`k-${r.k}`}>
      <span className="yr" aria-hidden="true">{r.y}</span>
      <article className="card"><div className="row" style={{ justifyContent: 'space-between' }}><span className="pill">{KINDS[r.k]}</span>{r.h && <span className="hrs">{r.approx && '≈'}{r.h} h</span>}</div>
        <h3><span className="sr-only">{r.y}. </span>{r.t}</h3><p className="muted">{r.e}</p>
        <ul className="tags" aria-label="Tecnologías">{r.tags.map(t => <li key={t} className="tag">{t}</li>)}</ul></article>
    </Reveal>)}</ol>
  </section></div>;
}
