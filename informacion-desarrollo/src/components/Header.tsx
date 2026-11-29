import { useEffect, useState } from 'react';
import { Briefcase, Code2, GraduationCap, LayoutDashboard, Mail, Menu, Rocket, Route, Sparkles, X } from 'lucide-react';
import { nav, profile } from '../data/profile';
import { useActiveSection } from '../hooks/useActiveSection';

const ids = nav.map(n => n[0]);
const ICON: Record<string, typeof Menu> = { 'que-hago': Sparkles, competencias: Code2, experiencia: Briefcase, formacion: GraduationCap, ruta: Route, panel: LayoutDashboard, proyectos: Rocket, contacto: Mail };
/** Barra flotante tipo cristal; en móvil se abre como panel a pantalla completa (Esc la cierra). */
export function Header() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);
  useEffect(() => {
    document.body.classList.toggle('lock', open);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); document.body.classList.remove('lock'); };
  }, [open]);
  return <header className="hdr"><div className="bar">
    <a href="#inicio" className="brand" aria-label={`${profile.name}, ir al inicio`}><span className="logo" aria-hidden="true">SL</span><span className="bt-name"><strong>{profile.name}</strong><small>Software · IA · Datos</small></span></a>
    <button className="btn btn-ink menu-btn" aria-expanded={open} aria-controls="nav-principal" onClick={() => setOpen(!open)}>{open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}{open ? 'Cerrar' : 'Menú'}</button>
    <nav id="nav-principal" aria-label="Principal" className={`nav ${open ? 'open' : ''}`}><ul className="nav-list">
      {nav.map(([id, l], i) => { const I = ICON[id]; return <li key={id}><a className={`link ${id === 'contacto' ? 'cta' : ''}`} href={`#${id}`} style={{ '--i': i } as React.CSSProperties} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}><I className="ni" size={20} aria-hidden="true" />{l}</a></li>; })}
    </ul></nav>
  </div></header>;
}
