import type { CSSProperties } from 'react';
import { lanes, type Role } from '../data/experience';
const A = 2007, B = 2027, NOW = 2026.9, TICKS = [2010, 2015, 2020, 2025];
const pct = (y: number) => `${((y - A) / (B - A)) * 100}%`;
/** Línea del tiempo por carriles; cada barra enlaza a su tarjeta (#exp-n). */
export function Timeline({ roles, lane }: { roles: Role[]; lane: number }) {
  return <div className="tl" role="group" aria-label="Línea del tiempo laboral 2007 a 2026">
    <div className="tl-axis" aria-hidden="true">{TICKS.map(t => <span key={t} style={{ left: pct(t) }}>{t}</span>)}<span className="tl-now-l" style={{ left: pct(NOW) }}>hoy</span></div>
    {lanes.map((l, li) => <div key={l} className={`tl-lane l${li}`} data-dim={lane >= 0 && lane !== li}>
      <span className="tl-name">{l}</span>
      <div className="tl-track">{TICKS.map(t => <i key={t} className="tl-grid" style={{ left: pct(t) }} />)}<i className="tl-now" style={{ left: pct(NOW) }} />
        {roles.map((r, ri) => r.lane === li && <a key={ri} href={`#exp-${ri}`} className="tl-bar" aria-label={`${r.role}, ${r.years}`} style={{ left: pct(r.from), width: `max(${((r.to - r.from) / (B - A)) * 100}%, .8rem)` } as CSSProperties} />)}
      </div></div>)}
  </div>;
}
