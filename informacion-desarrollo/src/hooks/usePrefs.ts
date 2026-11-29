import { useCallback, useEffect, useState } from 'react';

export type Prefs = {
  theme: 'auto' | 'light' | 'dark'; size: number; space: number;
  dys: boolean; contrast: boolean; cb: boolean; motion: boolean; links: boolean; focus: boolean; ruler: boolean;
};
const KEY = 'sl-prefs';
const mq = (q: string) => typeof matchMedia !== 'undefined' && matchMedia(q).matches;
const defaults = (): Prefs => ({
  theme: 'auto', size: 0, space: 0, dys: false, cb: false, links: false, focus: false, ruler: false,
  contrast: mq('(prefers-contrast: more)'), motion: !mq('(prefers-reduced-motion: reduce)'),
});
const load = (): Prefs => { try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return defaults(); } };

/** Estado de accesibilidad persistente. Se refleja en <html data-*>, y el CSS hace el resto. */
export function usePrefs() {
  const [p, setP] = useState<Prefs>(load);
  useEffect(() => {
    const d = document.documentElement.dataset, dark = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      d.theme = p.theme === 'auto' ? (dark.matches ? 'dark' : 'light') : p.theme;
      d.size = String(p.size); d.space = String(p.space); d.js = '1';
      (['dys', 'contrast', 'cb', 'motion', 'links', 'focus'] as const).forEach(k => { d[k] = p[k] ? 'on' : 'off'; });
    };
    apply(); dark.addEventListener('change', apply);
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* almacenamiento no disponible */ }
    return () => dark.removeEventListener('change', apply);
  }, [p]);
  const set = useCallback((k: keyof Prefs, v: Prefs[keyof Prefs]) => setP(s => ({ ...s, [k]: v })), []);
  const reset = useCallback(() => setP(defaults()), []);
  return { p, set, reset };
}
