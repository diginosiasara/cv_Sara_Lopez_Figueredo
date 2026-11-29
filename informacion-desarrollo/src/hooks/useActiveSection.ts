import { useEffect, useState } from 'react';
/** Scrollspy: devuelve el id de la sección visible para marcar aria-current en el menú. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(i => { const el = document.getElementById(i); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  return active;
}
