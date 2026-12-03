import type { Cfg } from './ai';
/** Lectura en voz alta con la API nativa del navegador (sin enviar nada a servidores). */
export const canSpeak = typeof speechSynthesis !== 'undefined';
export const plain = (t: string) => t.replace(/\*\*/g, '').replace(/^[-•] /gm, '').replace(/https?:\/\/\S+/g, 'enlace');
export const getVoices = () => { if (!canSpeak) return []; const v = speechSynthesis.getVoices(); return [...v.filter(x => x.lang.startsWith('es')), ...v.filter(x => !x.lang.startsWith('es'))]; };
export const stopSpeak = () => { if (canSpeak) speechSynthesis.cancel(); };
export function speak(text: string, v: Cfg['voice'], onend: () => void) {
  if (!canSpeak) return onend();
  speechSynthesis.cancel();
  const voice = speechSynthesis.getVoices().find(x => x.name === v.name);
  const parts = plain(text).split(/(?<=[.!?:\n])\s+/).filter(Boolean);
  parts.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = voice?.lang || 'es-ES'; if (voice) u.voice = voice; u.rate = v.rate; u.pitch = v.pitch; u.volume = v.volume;
    if (i === parts.length - 1) u.onend = onend;
    u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') onend(); };
    speechSynthesis.speak(u);
  });
}
