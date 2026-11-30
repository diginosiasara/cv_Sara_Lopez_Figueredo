import { profile } from '../data/profile';
/** Capa agéntica: herramientas que el asistente puede ejecutar sobre la página (por reglas o decididas por el modelo). */
export type Call = { tool: string; args: Record<string, string> };
export const TOOLS_DOC = `HERRAMIENTAS: puedes actuar sobre la página escribiendo, en una línea aparte, <accion>{"tool":"nombre","args":{...}}</accion>.
- ir {id}: lleva a una sección (que-hago, competencias, experiencia, formacion, ruta, panel, proyectos, contacto).
- filtrar_formacion {q, area}: filtra el panel de formación por texto y/o área.
- preferencia {clave, valor}: tema(auto|light|dark), contraste, dislexia, daltonismo, animaciones, lectura_simple, guia_lectura (on|off), texto(0-3).
- descargar_cv {}: descarga el CV en PDF.  - abrir_proyectos {}: abre la web específica de proyectos.
Úsalas solo si la persona lo pide o ayuda claramente, y después explica en una frase qué has hecho.`;
export const stripActions = (t: string) => t.replace(/<accion>[\s\S]*?<\/accion>/g, '').replace(/<accion>[\s\S]*$/, '').replace(/<a(c(c(i(o(n)?)?)?)?)?$/, '').trim();
export function parseCalls(t: string): Call[] { const c: Call[] = []; t.replace(/<accion>([\s\S]*?)<\/accion>/g, (_, j) => { try { c.push(JSON.parse(j)); } catch { /* ignorar */ } return ''; }); return c; }
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const LABEL: Record<string, string> = { 'que-hago': 'Qué hago', competencias: 'Skills', experiencia: 'Experiencia', formacion: 'Formación', ruta: 'Ruta técnica', panel: 'Panel de formación', proyectos: 'Proyectos', contacto: 'Contacto', inicio: 'Inicio' };
const emit = (t: string, d: unknown) => dispatchEvent(new CustomEvent('sl:' + t, { detail: d }));
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
export function runCall(c: Call): string {
  const a = c.args || {};
  switch (c.tool) {
    case 'ir': if (!document.getElementById(a.id)) return `No encuentro la sección «${a.id}»`; go(a.id); return `Te llevo a «${LABEL[a.id] || a.id}»`;
    case 'filtrar_formacion': emit('panel', { q: a.q || '', c: a.area || '' }); go('panel'); return `Filtro el panel de formación${a.q ? ` por «${a.q}»` : ''}${a.area ? ` (área ${a.area})` : ''}`;
    case 'preferencia': emit('pref', { clave: a.clave, valor: a.valor }); return `Ajuste «${a.clave}»: ${a.valor}`;
    case 'descargar_cv': Object.assign(document.createElement('a'), { href: 'CV-Sara-Lopez-Figueredo-Desarrolladora.pdf', download: '' }).click(); return 'Descargo el CV en PDF';
    case 'abrir_proyectos': window.open(profile.projectsUrl, '_blank', 'noopener'); return 'Abro la web específica de proyectos';
    default: return `Herramienta desconocida: ${c.tool}`;
  }
}
const SEC: [RegExp, string][] = [[/proyect/, 'proyectos'], [/experien|trabaj/, 'experiencia'], [/ruta|recorrido/, 'ruta'], [/panel|dashboard|cursos/, 'panel'], [/formaci|titulo/, 'formacion'], [/skill|competenc|tecnolog/, 'competencias'], [/contact/, 'contacto'], [/que hago|inicio|arriba|principio/, 'que-hago']];
const PREF: [RegExp, string][] = [[/contraste/, 'contraste'], [/dislexi/, 'dislexia'], [/daltoni/, 'daltonismo'], [/animaci|movimiento/, 'animaciones'], [/lectura simple|modo simple|menos distrac/, 'lectura_simple'], [/guia de lectura|regla de lectura/, 'guia_lectura']];
/** Planificador por reglas: órdenes explícitas se ejecutan al instante, sin necesitar un modelo. */
export function planLocal(q: string): Call[] {
  const n = norm(q), calls: Call[] = [];
  if (/descarg\w*.*(cv|curricul|pdf)|(cv|curricul).*(pdf|descarg)/.test(n)) calls.push({ tool: 'descargar_cv', args: {} });
  if (/(web|pagina|sitio)\s+(de\s+)?(todos los\s+)?proyectos|todos los proyectos/.test(n)) calls.push({ tool: 'abrir_proyectos', args: {} });
  const f = n.match(/(?:filtra|busca|muestrame|mostrar|ensename)\w*\s+(?:los\s+)?(?:cursos|titulos|formacion|certificados)\s+(?:de|sobre|en|con)\s+(.+)/);
  if (f) calls.push({ tool: 'filtrar_formacion', args: { q: f[1].trim() } });
  if (/(activa|pon|quita|desactiva|apaga|enciende|cambia)/.test(n)) {
    const v = /(quita|desactiva|apaga|sin )/.test(n) ? 'off' : 'on';
    PREF.forEach(([rx, k]) => rx.test(n) && calls.push({ tool: 'preferencia', args: { clave: k, valor: v } }));
    if (/oscuro/.test(n)) calls.push({ tool: 'preferencia', args: { clave: 'tema', valor: 'dark' } });
    else if (/\bclaro\b/.test(n)) calls.push({ tool: 'preferencia', args: { clave: 'tema', valor: 'light' } });
    if (/texto (mas )?grande|aumenta/.test(n)) calls.push({ tool: 'preferencia', args: { clave: 'texto', valor: '2' } });
  }
  if (!calls.length && /(llevame|ir a|ve a|vamos a|ensename|muestrame|abre|navega|salta)/.test(n)) { const s = SEC.find(([r]) => r.test(n)); if (s) calls.push({ tool: 'ir', args: { id: s[1] } }); }
  return calls;
}
