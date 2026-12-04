import { useEffect, useRef, type ElementType, type ReactNode } from 'react';
/** Aparición al hacer scroll; el retardo escalonado viene de --i. Sin JS el contenido es visible. */
export function Reveal({ as: T = 'div', i = 0, className = '', children }: { as?: ElementType; i?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.08 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <T ref={ref} className={`reveal ${className}`} style={{ '--i': Math.min(i, 8) } as React.CSSProperties}>{children}</T>;
}
