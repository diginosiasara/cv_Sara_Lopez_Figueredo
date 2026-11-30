import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { profile } from './src/data/profile';
import { experience } from './src/data/experience';
import { projects } from './src/data/projects';
import { ruta } from './src/data/ruta';
import { education } from './src/data/education';

// SEO: HTML semántico dentro de #root. Los buscadores lo leen sin JavaScript; React lo sustituye al arrancar.
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const li = (a: string[]) => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const prerender = () => ({
  name: 'prerender', transformIndexHtml: (html: string) => html.replace('<div id="root"></div>', `<div id="root"><main id="pre" style="font:1rem/1.6 system-ui;max-width:60rem;margin:2rem auto;padding:1rem">
<h1>${esc(profile.name)} · Desarrollo de software, inteligencia artificial y datos</h1><p>${esc(profile.role)}. ${esc(profile.quote)}</p>
<h2>Proyectos</h2>${li(projects.map(p => `${p.name}: ${p.sub}. ${p.desc}`))}<p><a href="${profile.projectsUrl}">Web específica de proyectos</a> · <a href="CV-Sara-Lopez-Figueredo-Desarrolladora.pdf">Descargar CV en PDF</a></p>
<h2>Experiencia</h2>${li(experience.map(e => `${e.role} · ${e.org} (${e.years})`))}
<h2>Ruta técnica</h2>${li(ruta.map(r => `${r.y}: ${r.t}`))}<h2>Formación</h2>${li(education.map(e => `${e.title} (${e.meta})`))}
<h2>Stack</h2>${li(profile.stack.map(s => `${s[0]}: ${s[1]}`))}<p>Palabras clave: ${esc(profile.keywords.join(', '))}.</p>
<h2>Contacto</h2><p><a href="mailto:${profile.email}">${profile.email}</a> · ${profile.links.map(l => `<a href="${l.href}">${esc(l.label)}</a>`).join(' · ')}</p></main></div>`),
});
export default defineConfig({ plugins: [react(), viteSingleFile(), prerender()] });
