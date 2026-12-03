import { useEffect, useState } from 'react';
/** Lectura en voz alta del <main> con la API nativa; trocea por líneas para evitar cortes. */
export function useSpeech() {
  const ok = typeof speechSynthesis !== 'undefined';
  const [on, setOn] = useState(false);
  const stop = () => { if (ok) speechSynthesis.cancel(); setOn(false); };
  const toggle = () => {
    if (on) return stop();
    const parts = (document.querySelector('main')?.innerText || '').split(/\n+/).filter(Boolean);
    parts.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = 0.95;
      if (i === parts.length - 1) u.onend = () => setOn(false);
      speechSynthesis.speak(u);
    });
    setOn(true);
  };
  useEffect(() => () => { if (ok) speechSynthesis.cancel(); }, [ok]);
  return { ok, on, toggle };
}
