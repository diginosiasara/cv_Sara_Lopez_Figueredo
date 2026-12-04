import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
/** Botón «Volver arriba»: aparece al bajar y evita recorrer toda la página a mano. */
export function ToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => { const f = () => setShow(scrollY > 900); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return show ? <button className="btn btn-ink to-top" aria-label="Volver arriba" onClick={() => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}><ArrowUp size={18} aria-hidden="true" /></button> : null;
}
