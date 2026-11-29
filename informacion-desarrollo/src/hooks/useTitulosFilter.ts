import { useMemo, useState } from 'react';
import { titulos, type Titulo } from '../data/titulos';

export type Filters = { q: string; c: string; y: string; i: string };
type Key = 'c' | 'y' | 'i';
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const val = (t: Titulo, k: Key) => k === 'c' ? t.c : k === 'y' ? String(t.y ?? 'Sin fecha') : t.i || 'Sin entidad';

/** Filtrado cruzado: cada gráfico cuenta según los demás filtros, ignorando el suyo propio. */
export function useTitulosFilter() {
  const [f, setF] = useState<Filters>({ q: '', c: '', y: '', i: '' });
  return useMemo(() => {
    const q = norm(f.q.trim());
    const ok = (t: Titulo, skip?: Key) => (!q || norm(`${t.t} ${t.c} ${t.i}`).includes(q))
      && (['c', 'y', 'i'] as Key[]).every(k => k === skip || !f[k] || val(t, k) === f[k]);
    const facet = (k: Key): [string, number][] => {
      const m = new Map<string, number>();
      titulos.forEach(t => { if (!m.has(val(t, k))) m.set(val(t, k), 0); if (ok(t, k)) m.set(val(t, k), m.get(val(t, k))! + 1); });
      return [...m].sort(k === 'y' ? (a, b) => a[0].localeCompare(b[0]) : (a, b) => b[1] - a[1]);
    };
    return {
      f, results: titulos.filter(t => ok(t)), total: titulos.length,
      facets: { c: facet('c'), y: facet('y'), i: facet('i') },
      set: (k: keyof Filters, v: string) => setF(s => ({ ...s, [k]: v })),
      reset: () => setF({ q: '', c: '', y: '', i: '' }), active: Object.values(f).some(Boolean),
    };
  }, [f]);
}
export { val as facetValue };
