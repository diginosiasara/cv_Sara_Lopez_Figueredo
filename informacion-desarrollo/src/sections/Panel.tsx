import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { titulos } from '../data/titulos';
import { useTitulosFilter } from '../hooks/useTitulosFilter';
import { Donut } from '../components/Donut';
import { BarList } from '../components/BarList';
import { SectionHead } from '../components/SectionHead';

const PALETTE = ['#2dd4bf', '#f0b84e', '#56b4e9', '#e69f00', '#cc79a7', '#009e73', '#6f8bff', '#d55e00', '#c9d84a', '#8da0cb', '#e07be0', '#999999'];
const cats = [...new Set(titulos.map(t => t.c))].sort();
const colors = Object.fromEntries(cats.map((c, i) => [c, PALETTE[i % PALETTE.length]]));
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const kpis: [number, string][] = [[titulos.length, 'cursos y certificados'], [Math.round(titulos.reduce((a, t) => a + t.h, 0)), 'horas de formación'], [cats.length - 1, 'áreas'], [new Set(titulos.map(t => t.i)).size, 'entidades'], [new Set(titulos.map(t => t.y).filter(Boolean)).size, 'años']];

/** Panel desplegable: cada bloque se abre bajo demanda para acortar el scroll. */
function Acc({ title, hint, open, onToggle, children }: { title: string; hint: string; open?: boolean; onToggle?: (o: boolean) => void; children: ReactNode }) {
  return <details className="acc" open={open} onToggle={onToggle ? e => onToggle((e.currentTarget as HTMLDetailsElement).open) : undefined}>
    <summary><span className="acc-t">{title}</span><small>{hint}</small><ChevronDown size={18} aria-hidden="true" /></summary><div className="acc-b">{children}</div></details>;
}
export function Panel() {
  const { f, results, total, facets, set, reset, active } = useTitulosFilter();
  const [n, setN] = useState(12), [list, setList] = useState(false);
  useEffect(() => setN(12), [f]);
  useEffect(() => { if (active) setList(true); }, [active]);
  useEffect(() => {
    const h = (e: Event) => { const d = (e as CustomEvent).detail as { q?: string; c?: string }; set('q', d.q || ''); set('c', cats.find(c => norm(c).includes(norm(d.c || '~'))) || ''); setList(true); };
    addEventListener('sl:panel', h); return () => removeEventListener('sl:panel', h);
  }, [set]);
  const shown = results.slice(0, n), top = facets.i.slice(0, 8);
  return <section id="panel" className="dark sec" aria-labelledby="t-panel"><div className="wrap">
    <SectionHead id="t-panel" kicker="Panel de formación" title="Formación en datos, de un vistazo." />
    <ul className="kpis kpis-s">{kpis.map(([v, l]) => <li key={l} className="card on-dark kpi"><strong><span className="sr-only">{String(v)}</span><span className="count" aria-hidden="true" data-suf="" style={{ '--to': v } as CSSProperties} /></strong><span className="muted">{l}</span></li>)}</ul>
    <div role="search" aria-label="Buscar en formación" className="psearch"><label className="label" htmlFor="pq">Buscar en mi formación</label><div className="pfield"><Search size={18} aria-hidden="true" /><input id="pq" type="search" className="field" value={f.q} onChange={e => set('q', e.target.value)} placeholder="Power BI, Azure, IA, Python…" autoComplete="off" /></div></div>
    <Acc title="Por área" hint={`${facets.c.filter(x => x[1] > 0).length} áreas`} open>
      <div className="acc-2"><Donut data={facets.c} colors={colors} sel={f.c} onSelect={v => set('c', v)} /><BarList label="Filtrar por área" data={facets.c} sel={f.c} onSelect={v => set('c', v)} colors={colors} /></div></Acc>
    <Acc title="Por año y entidad" hint={`${facets.y.length} años · ${facets.i.length} entidades`}>
      <div className="acc-2"><div><h3>Año</h3><BarList label="Filtrar por año" data={facets.y} sel={f.y} onSelect={v => set('y', v)} /></div>
        <div><h3>Entidad</h3><BarList label="Filtrar por entidad" data={top.some(d => d[0] === f.i) || !f.i ? top : [...top, [f.i, 0]]} sel={f.i} onSelect={v => set('i', v)} /></div></div></Acc>
    <Acc title="Cursos y certificados" hint={`${results.length} de ${total}`} open={list} onToggle={setList}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: '.7rem' }}>
        <p role="status" className="muted">Mostrando {shown.length} de {results.length}{results.length !== total && ` (de ${total})`}</p>
        {active && <button className="btn btn-ghost" onClick={reset}><X size={16} aria-hidden="true" />Quitar filtros</button>}</div>
      <ul className="res">{shown.map(t => <li key={t.t}><article className="card on-dark"><span className="dotc" style={{ background: colors[t.c] }} aria-hidden="true" /><h4>{t.t}</h4><ul className="tags"><li className="tag">{t.c}</li>{t.i && <li className="tag">{t.i}</li>}<li className="tag">{t.y ?? 'Sin fecha'}</li>{t.h > 0 && <li className="tag">{+t.h.toFixed(1)} h</li>}</ul></article></li>)}</ul>
      {!results.length && <div className="empty"><p>Ningún título coincide con estos filtros.</p></div>}
      {n < results.length && <div className="row" style={{ justifyContent: 'center', marginTop: '1rem' }}><button className="btn btn-main" onClick={() => setN(n + 12)}>Mostrar más ({results.length - n})</button></div>}
    </Acc>
  </div></section>;
}
