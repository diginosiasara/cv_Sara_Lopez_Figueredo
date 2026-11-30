import { useEffect } from 'react';
import { usePrefs, type Prefs } from './hooks/usePrefs';
import { Header } from './components/Header';
import { A11yPanel } from './components/A11yPanel';
import { Pulse } from './components/Pulse';
import { ChatBot } from './components/ChatBot';
import { Marquee } from './components/Marquee';
import { ToTop } from './components/ToTop';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Skills } from './sections/Skills';
import { Experience } from './sections/Experience';
import { Trajectory } from './sections/Trajectory';
import { Ruta } from './sections/Ruta';
import { Panel } from './sections/Panel';
import { Projects } from './sections/Projects';
import { Stack } from './sections/Stack';
import { Contact } from './sections/Contact';

/** Solo composición: orden de secciones y estado global de accesibilidad. */
export default function App() {
  const { p, set, reset } = usePrefs();
  useEffect(() => {
    const m: Record<string, keyof Prefs> = { contraste: 'contrast', dislexia: 'dys', daltonismo: 'cb', animaciones: 'motion', lectura_simple: 'focus', guia_lectura: 'ruler', enlaces: 'links' };
    const h = (e: Event) => {
      const { clave, valor } = (e as CustomEvent).detail as { clave: string; valor: string };
      if (clave === 'tema') set('theme', (['light', 'dark'].includes(valor) ? valor : 'auto') as Prefs['theme']);
      else if (clave === 'texto') set('size', Math.min(3, Math.max(0, +valor || 0)));
      else if (m[clave]) set(m[clave], !['off', 'false', 'no', '0'].includes(String(valor).toLowerCase()));
    };
    addEventListener('sl:pref', h); return () => removeEventListener('sl:pref', h);
  }, [set]);
  return <>
    <a className="skip" href="#contenido">Saltar al contenido principal</a>
    <div className="progress" aria-hidden="true" />
    <Header />
    <main id="contenido" tabIndex={-1}><Hero /><Marquee /><About /><Skills /><Pulse /><Experience /><Trajectory /><Ruta /><Panel /><Projects /><Pulse /><Stack /></main>
    <Contact />
    <ToTop />
    <ChatBot />
    <A11yPanel p={p} set={set} reset={reset} />
  </>;
}
