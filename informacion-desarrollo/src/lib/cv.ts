import { profile as p } from '../data/profile';
import { education } from '../data/education';
import { experience } from '../data/experience';
import { projects } from '../data/projects';
import { competencies } from '../data/competencies';

/** Genera el CV en texto plano (legible con cualquier lector de pantalla). */
export function buildCV(): string {
  const L = (t: string) => `\n${t.toUpperCase()}\n${'-'.repeat(t.length)}`;
  return [
    p.name.toUpperCase(), p.role, `${p.email} · ${p.links.map(l => l.text).join(' · ')}`, '', p.quote,
    L('Experiencia'), ...experience.map(e => `${e.years} · ${e.role} — ${e.org}\n${e.points.map(x => '  • ' + x).join('\n')}`),
    L('Formación'), ...education.map(e => `• ${e.title}: ${e.detail}`),
    L('Competencias'), ...competencies.map(c => `• ${c.title}: ${c.tags.join(', ')}`),
    L('Proyectos'), ...projects.map(x => `• ${x.name} (${x.sub}): ${x.desc}`),
  ].join('\n');
}
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
