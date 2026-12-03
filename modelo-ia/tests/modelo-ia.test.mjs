import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);

globalThis.MODELOIA_PRESETS = [{ id: 'local', nombre: 'L', proveedor: 'local' }, { id: 'ollama', nombre: 'O', proveedor: 'ollama', url: 'http://localhost:11434/' }];
const store = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
globalThis.localStorage = store(); globalThis.sessionStorage = store();
const Config = require('../js/config.js'); const P = require('../js/proveedores.js'); const Rag = require('../js/rag.js'); const MD = require('../js/markdown.js'); const Voz = require('../js/voz.js');

const enc = new TextEncoder();
function flujo(trozos, status = 200) { // Response con cuerpo en streaming (los trozos pueden cortar líneas a mitad)
  let i = 0; const rs = new ReadableStream({ pull(c) { if (i < trozos.length) c.enqueue(enc.encode(trozos[i++])); else c.close(); } });
  return new Response(rs, { status });
}
const perfil = (o) => ({ id: 'x', proveedor: 'ollama', url: 'http://localhost:11434', modelo: 'llama3', temperatura: 0.3, ...o });

test('Ollama: acumula el texto en streaming aunque las líneas lleguen cortadas', async () => {
  const nd = (t, d) => JSON.stringify({ message: { content: t }, done: !!d }) + '\n';
  const partes = [nd('Hol'), nd('a ').slice(0, 10), nd('a ').slice(10) + nd('mundo', true)];
  let enviado; globalThis.fetch = async (u, init) => { enviado = { u, b: JSON.parse(init.body) }; return flujo(partes); };
  const vistos = []; const t = await P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'Hola' }], sistema: 'SYS', onTexto: (x) => vistos.push(x) });
  assert.equal(t, 'Hola mundo'); assert.deepEqual(vistos, ['Hol', 'Hola ', 'Hola mundo']);
  assert.equal(enviado.u, 'http://localhost:11434/api/chat'); assert.equal(enviado.b.stream, true); assert.equal(enviado.b.messages[0].role, 'system'); assert.equal(enviado.b.options.temperature, 0.3);
});
test('OpenAI-compatible: SSE, cabecera Authorization y [DONE]', async () => {
  const sse = (t) => 'data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n';
  let cab; globalThis.fetch = async (u, init) => { cab = init.headers; assert.equal(u, 'http://localhost:1234/v1/chat/completions'); return flujo([sse('A'), sse('B'), 'data: [DONE]\n\n']); };
  const t = await P.chat({ perfil: perfil({ proveedor: 'openai', url: 'http://localhost:1234/v1/' }), clave: 'sk-1', mensajes: [{ rol: 'user', texto: 'q' }], sistema: '' });
  assert.equal(t, 'AB'); assert.equal(cab.Authorization, 'Bearer sk-1');
});
test('Gemini: roles user/model, systemInstruction, clave en cabecera (no en la URL)', async () => {
  const sse = (t) => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + '\n\n';
  let r; globalThis.fetch = async (u, init) => { r = { u, h: init.headers, b: JSON.parse(init.body) }; return flujo([sse('Ho'), sse('la')]); };
  const t = await P.chat({ perfil: perfil({ proveedor: 'gemini', url: 'https://generativelanguage.googleapis.com', modelo: 'gemini-x' }), clave: 'K', mensajes: [{ rol: 'user', texto: 'a' }, { rol: 'assistant', texto: 'b' }, { rol: 'user', texto: 'c' }], sistema: 'SYS' });
  assert.equal(t, 'Hola'); assert.ok(!r.u.includes('K') && r.h['x-goog-api-key'] === 'K'); assert.deepEqual(r.b.contents.map((c) => c.role), ['user', 'model', 'user']); assert.equal(r.b.systemInstruction.parts[0].text, 'SYS');
  await assert.rejects(P.chat({ perfil: perfil({ proveedor: 'gemini', modelo: 'g' }), clave: '', mensajes: [] }), (e) => e.tipo === 'auth');
});
test('errores: 403 Ollama = origen; 401 = auth; 404 = modelo; 429 = cuota; red = ayuda específica', async () => {
  const casos = [[403, 'ollama', 'origen'], [401, 'openai', 'auth'], [404, 'ollama', 'modelo'], [429, 'openai', 'cuota'], [500, 'openai', 'servidor']];
  for (const [st, prov, tipo] of casos) {
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'detalle' } }), { status: st });
    await assert.rejects(P.chat({ perfil: perfil({ proveedor: prov, url: 'http://x/v1' }), clave: 'k', mensajes: [{ rol: 'user', texto: 'q' }] }), (e) => e.name === 'ErrorIA' && e.tipo === tipo, `${st}`);
  }
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'q' }] }), (e) => e.tipo === 'red' && /OLLAMA_ORIGINS/.test(e.ayuda));
});
test('cancelar con AbortController devuelve tipo «cancelado»', async () => {
  globalThis.fetch = (u, init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(new DOMException('abort', 'AbortError'))));
  const c = new AbortController(); const p = P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'q' }], senal: c.signal }); setTimeout(() => c.abort(), 20);
  await assert.rejects(p, (e) => e.tipo === 'cancelado');
});
test('validar perfil y listar modelos (Ollama, OpenAI, Gemini)', async () => {
  assert.match(P.validar(perfil({ url: '' })), /dirección/); assert.match(P.validar(perfil({ modelo: '' })), /modelo/); assert.equal(P.validar(perfil()), null); assert.equal(P.validar({ proveedor: 'local' }), null);
  globalThis.fetch = async (u) => new Response(JSON.stringify(u.endsWith('/api/tags') ? { models: [{ name: 'llama3:latest' }, { name: 'qwen2' }] } : u.includes('/v1beta/models') ? { models: [{ name: 'models/g1', supportedGenerationMethods: ['generateContent'] }, { name: 'models/emb', supportedGenerationMethods: ['embedContent'] }] } : { data: [{ id: 'm1' }, { id: 'm2' }] }));
  assert.deepEqual(await P.modelos(perfil(), ''), ['llama3:latest', 'qwen2']);
  assert.deepEqual(await P.modelos(perfil({ proveedor: 'openai', url: 'http://h/v1' }), ''), ['m1', 'm2']);
  assert.deepEqual(await P.modelos(perfil({ proveedor: 'gemini', url: 'https://g' }), 'K'), ['g1']);
  const ok = await P.probar(perfil({ modelo: 'inexistente' }), ''); assert.ok(ok.ok && /no aparece/.test(ok.mensaje));
  globalThis.fetch = async () => { throw new TypeError('x'); }; const mal = await P.probar(perfil(), ''); assert.equal(mal.ok, false); assert.ok(mal.ayuda);
});

test('RAG: recupera fragmentos relevantes con el índice real y cuenta cursos', () => {
  globalThis.window = globalThis; const js = fs.readFileSync(new URL('../data/indice.js', import.meta.url), 'utf8'); (0, eval)(js); Rag.preparar(globalThis.ASISTENTE_INDICE); Rag.base = 'https://x/';
  const c = Rag.contexto('teleasistencia', 4); assert.ok(c.fragmentos.length >= 2 && c.fragmentos[0].n === 1); assert.ok(c.fragmentos.every((f) => f.url.startsWith('https://x/')));
  assert.ok(Rag.contexto('cursos de Power BI', 3).cursos.length >= 60); assert.equal(Rag.contexto('zzzzxq', 3).fragmentos.length, 0);
  assert.match(Rag.textoContexto(c.fragmentos), /^\[1\] /);
});
test('Markdown: nada de HTML del modelo, enlaces peligrosos fuera y citas reconocidas', () => {
  const b = MD.parse('<img src=x onerror=alert(1)> **negrita** [mal](javascript:alert(1)) y [1].');
  const txt = JSON.stringify(b); assert.ok(txt.includes('<img src=x onerror=alert(1)>')); // queda como texto (se pinta con textContent)
  assert.equal(MD.urlSegura('javascript:alert(1)'), null); assert.ok(txt.includes('"cita"')); assert.equal(MD.parse('[a](https://x.es/a_(b))')[0].c[0].href, 'https://x.es/a_(b)');
});
test('Voz: limpia Markdown y trocea sin perder signos ni pasarse del máximo', () => {
  assert.equal(Voz.limpiar('**Hola** [1], mira https://x.es y `code`.'), 'Hola, mira enlace y code.');
  const t = Voz.trocear('Frase larga, con comas, que sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue. ¿Funciona? Sí.', 50); assert.ok(t.every((x) => x.length <= 50)); assert.ok(t.join(' ').includes('¿Funciona?'));
  assert.equal(Voz.disponible(), false);
});
test('Config: claves solo en sesión por defecto; exportación sin claves; límites de ajustes', () => {
  const p = Config.nuevo('ollama'); Config.claveGuardar(p.id, 'secreta', false);
  assert.ok(sessionStorage.getItem('modeloia:v1:claves').includes('secreta')); assert.ok(!localStorage.getItem('modeloia:v1:claves').includes('secreta')); assert.ok(!Config.exportar().includes('secreta'));
  assert.equal(Config.guardar({ ...p, temperatura: 99, contexto: 99 }).temperatura, 1.5); assert.equal(Config.perfiles().find((x) => x.id === p.id).contexto, 8);
});

test('RAG: prioriza el área de la página actual sin limitar el resto del conocimiento', () => {
  globalThis.window = globalThis; const js = fs.readFileSync(new URL('../data/indice.js', import.meta.url), 'utf8'); (0, eval)(js);
  const I = Rag.preparar(globalThis.ASISTENTE_INDICE); Rag.base = 'https://x/';
  const primera = (ruta, q) => { Rag.ruta = ruta; I._areas = null; return Rag.contexto(q, 4).fragmentos[0]; };
  assert.equal(primera('/cv/informacion-desarrollo/', 'experiencia').tipo, 'Desarrollo');
  assert.equal(primera('/cv/Sanitario-Administrativo/', 'experiencia').tipo, 'CV sanitario');
  assert.equal(primera('/cv/docencia/', 'experiencia').tipo, 'Docencia');
  Rag.ruta = '/cv/informacion-desarrollo/'; I._areas = null;
  assert.deepEqual(Rag.areasActuales(I), ['desarrollo']);
  const otra = Rag.contexto('codificación CIE-10', 4).fragmentos; /* consulta de otra área: sigue habiendo resultados */
  assert.ok(otra.length >= 3 && otra.every((f) => /cie/i.test(f.texto + f.titulo + f.url)));
  Rag.ruta = '/cv/blog/tema/teleasistencia/'; I._areas = null; assert.deepEqual(Rag.areasActuales(I), ['social']);
  Rag.ruta = ''; I._areas = null; assert.deepEqual(Rag.areasActuales(I), []);
});
