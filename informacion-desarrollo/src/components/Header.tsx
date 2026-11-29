import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { nav, profile } from '../data/profile';
import { useActiveSection } from '../hooks/useActiveSection';

const ids = nav.map(n => n[0]);
export function Header() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);
  return <header className="hdr"><div className="wrap">
    <a href="#inicio" className="brand" aria-label={`${profile.name}, ir al inicio`}><span className="logo" aria-hidden="true">SL</span><strong>{profile.name}</strong></a>
    <button className="btn btn-ink menu-btn" aria-expanded={open} aria-controls="nav-principal" onClick={() => setOpen(!open)}>{open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}Menú</button>
    <nav id="nav-principal" aria-label="Principal" className={`nav ${open ? 'open' : ''}`}>
      {nav.map(([id, l]) => <a key={id} className="link" href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>{l}</a>)}
    </nav>
  </div></header>;
}
