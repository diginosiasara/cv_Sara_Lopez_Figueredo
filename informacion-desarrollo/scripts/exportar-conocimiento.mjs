#!/usr/bin/env node
/**
 * Exporta el conocimiento del portfolio de desarrollo (src/data/*.ts) a JSON plano
 * para que el generador común de índice (modelo-ia/scripts/construir_indice.py) lo incorpore.
 *
 * Uso (desde la raíz del proyecto):
 *   node informacion-desarrollo/scripts/exportar-conocimiento.mjs
 * Requiere Node >= 22.13 (module.stripTypeScriptTypes). No necesita npm install.
 *
 * IMPORTANTE: las plantillas de texto reproducen las de src/lib/knowledge.ts (constante `docs`).
 * Si cambias esa lista, cambia también ESTE fichero (ver doc/04-conocimiento-ia.md).
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(RAIZ, 'informacion-desarrollo/src/data');
const SALIDA = path.join(RAIZ, 'modelo-ia/data/fuentes/desarrollo.json');

function cargar(nombre) {
  let codigo = fs.readFileSync(path.join(DATA, nombre + '.ts'), 'utf8');
  // Los iconos de lucide-react no aportan texto: se sustituyen por null.
  const stubs = [];
  codigo = codigo.replace(/^import\s*\{([^}]*)\}\s*from\s*'lucide-react';?\s*$/gm, (_, n) => {
    n.split(',').map(s => s.trim()).filter(Boolean).forEach(s => stubs.push(s)); return '';
  });
  codigo = codigo.replace(/^import .*$/gm, '');
  const nombres = [...codigo.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
  codigo = codigo.replace(/^export (const|function) /gm, '$1 ');
  const js = stripTypeScriptTypes(codigo, { mode: 'strip' });
  const pre = stubs.length ? `const ${stubs.map(s => s + '=null').join(',')};\n` : '';
  const ctx = { module: { exports: {} } };
  vm.runInNewContext(`${pre}${js}\nmodule.exports={${nombres.join(',')}};`, ctx);
  return ctx.module.exports;
}

const { profile: p } = cargar('profile');
const { experience } = cargar('experience');
const { projects } = cargar('projects');
const { competencies } = cargar('competencies');
const { education } = cargar('education');
const { ruta } = cargar('ruta');
const { titulos } = cargar('titulos');

const byCat = new Map();
titulos.forEach(t => byCat.set(t.c, [...(byCat.get(t.c) || []), t.t]));

const docs = [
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

// Misma correspondencia texto → sección que SECMAP en src/lib/knowledge.ts
const SEC = [[/^Proyecto/, 'proyectos', 'Proyectos'], [/^Experiencia/, 'experiencia', 'Experiencia'], [/^Formación técnica/, 'ruta', 'Ruta técnica'],
  [/^Formación/, 'formacion', 'Formación'], [/^Competencias/, 'competencias', 'Competencias'], [/^Contacto/, 'contacto', 'Contacto']];
const fragmentos = docs.map(t => {
  const s = SEC.find(([r]) => r.test(t));
  return { t: t.replace(/\s+/g, ' ').trim(), h: s ? s[2] : 'Perfil', a: s ? s[1] : 'que-hago' };
}).filter(f => f.t.length > 40);

fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
fs.writeFileSync(SALIDA, JSON.stringify({
  v: 1, origen: 'informacion-desarrollo/src/data/*.ts', titulo: 'CV de desarrollo · DigiNOSIA',
  url: 'informacion-desarrollo/', descripcion: String(p.quote).slice(0, 220), fragmentos,
}, null, 1) + '\n');
console.log(`${fragmentos.length} fragmentos → ${path.relative(RAIZ, SALIDA)}`);
