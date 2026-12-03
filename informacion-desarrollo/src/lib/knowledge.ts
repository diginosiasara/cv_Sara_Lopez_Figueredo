import { profile as p } from '../data/profile';
import { experience } from '../data/experience';
import { projects } from '../data/projects';
import { competencies } from '../data/competencies';
import { education } from '../data/education';
import { ruta } from '../data/ruta';
import { titulos } from '../data/titulos';

/** Base de conocimiento del asistente: pasajes del propio CV, buscables por palabras clave. */
const byCat = new Map<string, string[]>();
titulos.forEach(t => byCat.set(t.c, [...(byCat.get(t.c) || []), t.t]));
const docs: string[] = [
  `Perfil: ${p.role}. ${p.quote}`, `Palabras clave: ${p.keywords.join(', ')}.`, `Aporta: ${p.value.join('; ')}.`, `Buenas prácticas: ${p.practices.join('; ')}.`,
  `Contacto: email ${p.email}. ${p.links.map(l => `${l.label} ${l.text}`).join('. ')}. Vive en Madrid.`,
  ...p.stack.map(([t, d]) => `${t}: ${d}`),
  ...experience.map(e => `Experiencia: ${e.role} en ${e.org} (${e.years}). ${e.points.join('. ')}. ${e.tools.length ? 'Herramientas: ' + e.tools.join(', ') : ''}`),
  ...projects.map(x => `Proyecto ${x.name} (${x.sub}, ${x.cat}): ${x.desc} Tecnologías: ${x.stack.join(', ')}`),
  ...competencies.map(c => `Competencias en ${c.title}: ${c.tags.join(', ')}`),
  ...education.map(e => `Formación: ${e.title} (${e.meta}). ${e.detail}`),
  ...ruta.map(r => `Formación técnica ${r.y}: ${r.t} (${r.e})${r.h ? ', ' + r.h + ' h' : ''}. ${r.tags.join(', ')}`),
  ...[...byCat].map(([c, l]) => `Formación complementaria en ${c}: ${l.length} títulos, por ejemplo ${l.slice(0, 5).join('; ')}`),
];
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const STOP = new Set('el la los las un una de del y o en a que es son con por para su sus se al lo como cual tiene tienes hace haces esta ahora usa hecho sara dime cuentame sobre hay'.split(' '));
const ndocs = docs.map(norm);
function rank(q: string, k: number): [number, string][] {
  const toks = norm(q).split(/[^a-z0-9]+/).filter(t => t.length > 2 && !STOP.has(t)).map(t => t.slice(0, Math.max(4, t.length - 2)));
  if (!toks.length) return [];
  return ndocs.map((d, i) => [toks.filter(t => d.includes(t)).length, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, k).map(x => [x[0], docs[x[1]]] as [number, string]);
}
export const search = (q: string, k: number): string[] => rank(q, k).map(x => x[1]);
export const buildContext = (q: string, k: number) => {
  const base = [docs[0], docs[3]]; // perfil y contacto siempre presentes
  return [...base, ...search(q, k).filter(d => !base.includes(d))].map(d => '- ' + d).join('\n');
};
const list = (a: string[]) => a.map(x => '- ' + x).join('\n');
const INTENTS: [RegExp, () => string][] = [
  [/tecnolog.*proyect|stack.*proyect/, () => `**Tecnologías de sus proyectos**\n${list(projects.map(x => `**${x.name}**: ${x.stack.join(', ')}`))}`],
  [/cursando|en curso|actualmente estudia|esta estudiando/, () => `**Formación en curso**\n${list(education.filter(e => e.meta === 'En curso').map(e => `**${e.title}**`))}`],
  [/contact|email|correo|escrib|llam|linkedin|github/, () => `**Contacto**\n${list([`Email: ${p.email}`, ...p.links.map(l => `${l.label}: ${l.text}`)])}\n\nTambién puedes enviarle un mensaje desde el formulario de la sección Contacto, sin abrir tu gestor de correo.`],
  [/proyect|portfolio|has hecho|ha hecho|aplicacion|plataforma/, () => `**Proyectos destacados**\n${list(projects.map(x => `**${x.name}**: ${x.sub}`))}\n\nTodos los proyectos en su web específica: ${p.projectsUrl}\n\nPregúntame por uno concreto para ver su detalle.`],
  [/experien|trabaj|sanidad|sanitari|sermas|laboral|puesto|atencion primaria/, () => `**Experiencia**\n${list(experience.filter(e => e.lane !== 2).map(e => `**${e.role}** · ${e.org} (${e.years})`))}`],
  [/formaci|estudi|titulo|certific|curso|master|mba/, () => `**Formación**\n${list(education.slice(0, 6).map(e => `**${e.title}**`))}\n\nAdemás: ${titulos.length} cursos y ${Math.round(titulos.reduce((a, t) => a + t.h, 0)).toLocaleString('es-ES')} h de formación continua (mira el panel de formación).`],
  [/ruta|recorrido|aprend/, () => `**Ruta técnica (últimos hitos)**\n${list(ruta.filter(r => r.k !== 'docencia').slice(-8).map(r => `${r.y}: ${r.t}`))}`],
  [/skill|competenc|tecnolog|stack|sabe|lenguaje|program|python|sql|\bia\b/, () => `**Competencias**\n${list(competencies.slice(0, 6).map(c => `**${c.title}**: ${c.tags.slice(0, 5).join(', ')}`))}`],
  [/quien|perfil|presenta|resumen|sobre sara|se dedica/, () => `**${p.name}**\n${p.role}\n\n${p.quote}`],
];
export function localAnswer(q: string, k: number): string {
  const n = norm(q);
  if (/^(hola|buenas|hey|buenos)/.test(n.trim())) return '¡Hola! Pregúntame por proyectos, experiencia, formación, competencias o contacto.';
  const hit = INTENTS.find(([rx]) => rx.test(n));
  if (hit) return hit[1]();
  const r = search(q, Math.min(k, 3));
  return r.length ? `**Esto es lo que encuentro:**\n${list(r.map(d => d.length > 260 ? d.slice(0, 260) + '…' : d))}` : `No encuentro ese dato en el portfolio. Puedes preguntarme por proyectos, experiencia, formación o escribir a ${p.email}.`;
}
const SECMAP: [RegExp, string][] = [[/^Proyecto/, 'proyectos'], [/^Experiencia/, 'experiencia'], [/^Formación técnica/, 'ruta'], [/^Formación/, 'formacion'], [/^Competencias/, 'competencias'], [/^Contacto/, 'contacto']];
const ISEC = [['Proyectos', 'proyectos'], ['Formación', 'formacion'], ['Contacto', 'contacto'], ['Proyectos', 'proyectos'], ['Experiencia', 'experiencia'], ['Formación', 'formacion'], ['Ruta técnica', 'ruta'], ['Competencias', 'competencias'], ['Perfil', 'que-hago']]; // mismo orden que INTENTS
const label = (d: string) => /^(Proyecto|Competencias en|Formación técnica|Formación complementaria en)/.test(d) ? d.split(/[:(]/)[0].trim().slice(0, 38) : d.slice(d.indexOf(': ') + 2).split(/ en | \(|\. /)[0].trim().slice(0, 38);
/** Secciones de la web relacionadas con la pregunta (enlaces «Ver en la web»): primero por intención, si no por coincidencia fuerte. */
export function sources(q: string, k: number): { label: string; sec: string }[] {
  const i = INTENTS.findIndex(([rx]) => rx.test(norm(q)));
  if (i >= 0) return [{ label: ISEC[i][0], sec: ISEC[i][1] }];
  return rank(q, Math.min(k, 3)).filter(x => x[0] >= 2).map(([, d]) => ({ label: label(d), sec: SECMAP.find(([r]) => r.test(d))?.[1] || 'que-hago' }));
}
