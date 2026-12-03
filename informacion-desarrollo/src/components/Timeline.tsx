import type { CSSProperties } from 'react';
import { lanes, type Role } from '../data/experience';
import { ruta } from '../data/ruta';
const A = 2007, B = 2027, NOW = 2026.9, TICKS = [2010, 2015, 2020, 2025];
const pct = (y: number) => `${((y - A) / (B - A)) * 100}%`;
const FORM = ruta.filter(r => r.k !== 'docencia');
/** Línea del tiempo: barras = experiencia profesional; rombos = formación (curso o certificado). */
export function Timeline({ roles, lane, onPick }: { roles: Role[]; lane: number; onPick?: (i: number) => void }) {
  return <div className="tl" role="group" aria-label="Línea del tiempo de experiencia profesional y formación, 2007 a 2026">
    <ul className="tl-legend" aria-label="Leyenda">
      <li><i className="sw bar" /><b className="kd ex">Experiencia profesional</b> barras</li>
      <li><i className="sw dia" /><b className="kd fo">Formación</b> curso o certificado (rombos)</li>
      <li><i className="sw dia live" />En curso</li></ul>
    <div className="tl-axis" aria-hidden="true">{TICKS.map(t => <span key={t} style={{ left: pct(t) }}>{t}</span>)}<span className="tl-now-l" style={{ left: pct(NOW) }}>hoy</span></div>
    {[...lanes, 'Cursos y certificados'].map((l, li) => <div key={l} className={`tl-lane l${li}`} data-dim={lane >= 0 && lane !== li}>
      <span className="tl-name"><b className={`kd ${li < 3 ? 'ex' : 'fo'}`}>{li < 3 ? 'Experiencia profesional' : 'Formación'}</b> {l}</span>
      <div className="tl-track">{TICKS.map(t => <i key={t} className="tl-grid" style={{ left: pct(t) }} />)}<i className="tl-now" style={{ left: pct(NOW) }} />
        {li < 3 && roles.map((r, ri) => r.lane === li && <a key={ri} href={`#exp-${ri}`} className="tl-bar" aria-label={`Experiencia profesional: ${r.role}, ${r.years}`} onClick={e => { if (onPick) { e.preventDefault(); onPick(ri); } }} style={{ left: pct(r.from), width: `max(${((r.to - r.from) / (B - A)) * 100}%, .8rem)` } as CSSProperties} />)}
        {li === 3 && FORM.map((r, k) => <a key={k} href="#ruta" className={`tl-mark ${r.live ? 'live' : ''}`} aria-label={`Formación: ${r.t}, ${r.y}${r.live ? ', en curso' : ''}`} title={`${r.y} · ${r.t}`} style={{ left: pct(+r.y + 0.5) }} />)}
      </div></div>)}
  </div>;
}
