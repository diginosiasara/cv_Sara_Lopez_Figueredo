import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Search, X } from 'lucide-react';
import { titulos } from '../data/titulos';
import { useTitulosFilter, facetValue } from '../hooks/useTitulosFilter';
import { Donut } from '../components/Donut';
import { BarList } from '../components/BarList';
import { SectionHead } from '../components/SectionHead';
import { Reveal } from '../components/Reveal';

const PALETTE = ['#2dd4bf', '#f0b84e', '#56b4e9', '#e69f00', '#cc79a7', '#009e73', '#6f8bff', '#d55e00', '#c9d84a', '#8da0cb', '#e07be0', '#999999'];
const cats = [...new Set(titulos.map(t => t.c))].sort();
const colors = Object.fromEntries(cats.map((c, i) => [c, PALETTE[i % PALETTE.length]]));
const kpis: [number, string][] = [[titulos.length, 'cursos y certificados'], [Math.round(titulos.reduce((a, t) => a + t.h, 0)), 'horas de formación'], [cats.length - 1, 'áreas de conocimiento'], [new Set(titulos.map(t => t.i)).size, 'entidades formadoras'], [new Set(titulos.map(t => t.y).filter(Boolean)).size, 'años de formación']];

export function Panel() {
  const { f, results, total, facets, set, reset, active } = useTitulosFilter();
  const [n, setN] = useState(24);
  useEffect(() => setN(24), [f]);
  const shown = useMemo(() => results.slice(0, n), [results, n]);
  return <section id="panel" className="dark sec" aria-labelledby="t-panel"><div className="wrap">
    <SectionHead id="t-panel" kicker="Panel de formación" title="Mi formación en datos, de un vistazo." />
    <ul className="kpis">{kpis.map(([v, l]) => <li key={l} className="card on-dark kpi"><strong aria-label={String(v)}><span className="count" aria-hidden="true" data-suf="" style={{ '--to': v } as CSSProperties} /></strong><span className="muted">{l}</span></li>)}</ul>
    <div role="search" className="psearch"><label className="label" htmlFor="pq">Buscar en mi formación</label><div className="pfield"><Search size={18} aria-hidden="true" /><input id="pq" type="search" className="field" value={f.q} onChange={e => set('q', e.target.value)} placeholder="Power BI, Azure, IA, prevención, docencia…" autoComplete="off" /></div></div>
    <div className="dash">
      <article className="card on-dark"><h3>Por área</h3><Donut data={facets.c} colors={colors} sel={f.c} onSelect={v => set('c', v)} /><BarList label="Filtrar por área" data={facets.c} sel={f.c} onSelect={v => set('c', v)} colors={colors} /></article>
      <div className="stack">
        <article className="card on-dark"><h3>Por año</h3><BarList label="Filtrar por año" data={facets.y} sel={f.y} onSelect={v => set('y', v)} /></article>
        <article className="card on-dark"><h3>Por entidad</h3><BarList label="Filtrar por entidad" data={facets.i} sel={f.i} onSelect={v => set('i', v)} /></article>
      </div>
    </div>
    <div className="row" style={{ justifyContent: 'space-between', margin: '1.5rem 0 1rem' }}>
      <p role="status" className="muted">Mostrando {shown.length} de {results.length} títulos{results.length !== total && ` (de ${total})`}</p>
      {active && <button className="btn btn-ghost" onClick={reset}><X size={16} aria-hidden="true" />Quitar filtros</button>}
    </div>
    <ul className="res">{shown.map(t => <li key={t.t}><article className="card on-dark"><span className="dotc" style={{ background: colors[t.c] }} aria-hidden="true" /><h4>{t.t}</h4><ul className="tags"><li className="tag">{t.c}</li>{t.i && <li className="tag">{t.i}</li>}<li className="tag">{t.y ?? 'Sin fecha'}</li>{t.h > 0 && <li className="tag">{+t.h.toFixed(1)} h</li>}</ul></article></li>)}</ul>
    {!results.length && <div className="empty"><p>Ningún título coincide con estos filtros.</p></div>}
    {n < results.length && <div className="row" style={{ justifyContent: 'center', marginTop: '1.2rem' }}><button className="btn btn-main" onClick={() => setN(n + 24)}>Mostrar más ({results.length - n})</button></div>}
  </div></section>;
}
void facetValue; void Reveal;
