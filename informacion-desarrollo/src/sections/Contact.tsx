import { Mail } from 'lucide-react';
import { profile as p } from '../data/profile';
import { ContactForm } from '../components/ContactForm';
import { ExtLink } from '../components/ExtLink';

export function Contact() {
  return <footer id="contacto" className="dark sec" aria-labelledby="t-cont"><div className="wrap">
    <div className="split">
      <div className="stack">
        <p className="kicker">Contacto</p><h2 id="t-cont" style={{ fontSize: 'clamp(3rem,8vw,5.5rem)' }}>¿Hablamos?</h2>
        <p className="muted" style={{ fontSize: '1.15rem' }}>Si buscas una desarrolladora que convierta una idea en un producto real, documentado y probado, empecemos la conversación.</p>
        <div className="row"><a className="btn btn-main" href={`mailto:${p.email}`}><Mail size={18} aria-hidden="true" />{p.email}</a></div>
        <address className="card on-dark" style={{ fontStyle: 'normal' }}>
        <strong>{p.name}</strong><p className="muted">Madrid, España</p>
        <ul className="stack" style={{ marginTop: '1rem' }}>{p.links.map(l => <li key={l.href}><ExtLink href={l.href} className="link">{l.label}: {l.text}</ExtLink></li>)}</ul>
      </address>
      </div>
      <ContactForm />
    </div>
    <p className="muted kw"><span className="sr-only">Palabras clave: </span>{p.keywords.join(' · ')}</p>
    <div className="foot-bar row" style={{ justifyContent: 'space-between' }}><small>© {new Date().getFullYear()} {p.name} · Madrid</small><a className="link" href="#inicio">Volver arriba ↑</a></div>
  </div></footer>;
}
