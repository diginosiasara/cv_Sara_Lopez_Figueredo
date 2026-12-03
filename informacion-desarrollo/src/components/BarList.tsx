import type { CSSProperties } from 'react';
/** Lista de botones con barra: sirve de leyenda, de gráfico de barras y de filtro accesible. */
export function BarList({ data, sel, onSelect, label, colors }: { data: [string, number][]; sel: string; onSelect: (k: string) => void; label: string; colors?: Record<string, string> }) {
  const max = Math.max(1, ...data.map(d => d[1]));
  return <ul className="bars" aria-label={label}>{data.map(([k, n]) =>
    <li key={k}><button aria-pressed={sel === k} onClick={() => onSelect(sel === k ? '' : k)} style={{ '--w': `${(n / max) * 100}%`, '--c': colors?.[k] } as CSSProperties}>
      <span className="bl">{colors && <i className="dotc" style={{ background: colors[k] }} />}{k}</span><span className="bt" aria-hidden="true"><i /></span><b>{n}<span className="sr-only"> títulos</span></b>
    </button></li>)}</ul>;
}
