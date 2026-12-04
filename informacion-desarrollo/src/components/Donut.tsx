import type { CSSProperties } from 'react';
const R = 48, C = 2 * Math.PI * R;
/** Anillo SVG decorativo; la misma información accesible está en la lista de botones de al lado. */
export function Donut({ data, colors, sel, onSelect }: { data: [string, number][]; colors: Record<string, string>; sel: string; onSelect: (k: string) => void }) {
  const sum = data.reduce((a, d) => a + d[1], 0); let off = 0;
  return <div className="donut" aria-hidden="true">
    <svg viewBox="0 0 120 120"><g transform="rotate(-90 60 60)">{data.filter(d => d[1] > 0).map(([k, n]) => {
      const len = (n / sum) * C, el = <circle key={k} cx="60" cy="60" r={R} stroke={colors[k]} strokeDasharray={`${Math.max(len - 1.2, 0)} ${C}`} strokeDashoffset={-off} opacity={sel && sel !== k ? 0.22 : 1} style={{ '--C': C } as CSSProperties} onClick={() => onSelect(sel === k ? '' : k)} />;
      off += len; return el;
    })}</g></svg>
    <div className="mid"><strong>{sum}</strong><small>títulos</small></div>
  </div>;
}
