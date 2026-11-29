import { usePrefs } from './hooks/usePrefs';
import { Header } from './components/Header';
import { A11yPanel } from './components/A11yPanel';
import { Pulse } from './components/Pulse';
import { ChatBot } from './components/ChatBot';
import { Marquee } from './components/Marquee';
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
  return <>
    <a className="skip" href="#contenido">Saltar al contenido principal</a>
    <div className="progress" aria-hidden="true" />
    <Header />
    <main id="contenido" tabIndex={-1}><Hero /><Marquee /><About /><Skills /><Pulse /><Experience /><Trajectory /><Ruta /><Panel /><Projects /><Pulse /><Stack /></main>
    <Contact />
    <ChatBot />
    <A11yPanel p={p} set={set} reset={reset} />
  </>;
}
