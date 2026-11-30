import { useState } from 'react';
/** «Ver más / Ver menos» para acortar el scroll en listas largas. */
export function useMore(total: number, n: number) { const [all, setAll] = useState(false); return { all, setAll, hidden: Math.max(0, total - n) }; }
export function MoreBtn({ m, label }: { m: ReturnType<typeof useMore>; label: string }) {
  if (m.hidden <= 0) return null;
  return <div className="row more"><button className="btn btn-ghost" aria-expanded={m.all} onClick={() => m.setAll(!m.all)}>{m.all ? 'Ver menos' : `Ver ${m.hidden} ${label} más`}</button></div>;
}
