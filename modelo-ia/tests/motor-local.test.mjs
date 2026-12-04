import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
globalThis.MODELOIA_PRESETS = []; const mk = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
globalThis.localStorage = mk(); globalThis.sessionStorage = mk();
const Config = require('../js/config.js'); const P = require('../js/proveedores.js'); const M = require('../js/motor-local.js');
const CATALOGO = JSON.parse(fs.readFileSync(new URL('../vendor/web-llm/modelos.json', import.meta.url), 'utf8'));
const setNav = (o) => Object.defineProperty(globalThis, 'navigator', { value: o, configurable: true, writable: true });
const gpu = (f16) => ({ gpu: { requestAdapter: async () => ({ features: new Set(f16 ? ['shader-f16'] : []), info: { description: 'GPU de prueba' } }) } });
globalThis.ModeloIA.rutas = { base: 'http://x/modelo-ia/', raiz: 'http://x/' };
function fetchCatalogo(empaquetados = []) { globalThis.fetch = async (u) => (String(u).endsWith('modelos.json') ? new Response(JSON.stringify(CATALOGO)) : String(u).endsWith('catalogo.json') ? new Response(JSON.stringify({ empaquetados })) : new Response('', { status: 404 })); M._catalogo = null; }
const perfil = (o) => ({ id: 'w', proveedor: 'webllm', modelo: '', temperatura: 0.3, ...o });
function libFalsa(opts = {}) {
  const reg = { creados: [], unload: 0, interrumpido: 0, borrados: [] };
  const lib = {
    reg,
    CreateMLCEngine: async (id, cfg) => {
      if (opts.falla) throw new Error(opts.falla);
      reg.creados.push({ id, cfg }); cfg.initProgressCallback({ progress: 0.25, text: 'Cargando' }); cfg.initProgressCallback({ progress: 1, text: 'Listo' });
      return { unload: async () => { reg.unload++; }, interruptGenerate: () => { reg.interrumpido++; },
        chat: { completions: { create: async () => ({ [Symbol.asyncIterator]() { const t = opts.trozos || ['Hola', ' ', 'mundo']; let i = 0; return { next: async () => (i < t.length ? (await new Promise((r) => setTimeout(r, opts.retardo || 0)), { done: false, value: { choices: [{ delta: { content: t[i++] } }] } }) : { done: true }) }; } }) } } };
    },
    hasModelInCache: async () => !!opts.enCache, deleteModelAllInfoInCache: async (id) => { reg.borrados.push(id); }
  };
  M._lib = lib; M._engine = null; M._engineId = ''; M._cargando = null; globalThis.MODELOIA_OPCIONES = { sinWorker: true }; return lib;
}

test('compatibilidad: WebGPU con y sin f16, y sin WebGPU', async () => {
  setNav(gpu(true)); let s = await M.soporte(); assert.ok(s.webgpu && s.f16 && s.gpu === 'GPU de prueba');
  setNav(gpu(false)); s = await M.soporte(); assert.ok(s.webgpu && !s.f16);
  setNav({}); s = await M.soporte(); assert.ok(!s.webgpu && /WebGPU/.test(s.razon));
  setNav({ gpu: { requestAdapter: async () => null } }); s = await M.soporte(); assert.ok(!s.webgpu && /tarjeta gráfica/.test(s.razon));
});
test('elige la variante f16/f32, usa los pesos y la librería empaquetados si existen', async () => {
  fetchCatalogo(['Llama-3.2-1B-Instruct-q4f16_1-MLC']); const c = await M.catalogo();
  let sel = M.elegir(c, '', { f16: true }); assert.equal(sel.id, 'Llama-3.2-1B-Instruct-q4f16_1-MLC'); assert.ok(sel.empaquetado);
  let cfg = M.appConfig(sel).model_list[0]; assert.equal(cfg.model, 'http://x/modelo-ia/modelos/Llama-3.2-1B-Instruct-q4f16_1-MLC/resolve/main/'); assert.match(cfg.model_lib, /^http:\/\/x\/modelo-ia\/vendor\/web-llm\/libs\/.+\.wasm$/);
  sel = M.elegir(c, 'llama-3.2-1b', { f16: false }); assert.equal(sel.id, 'Llama-3.2-1B-Instruct-q4f32_1-MLC'); assert.ok(!sel.empaquetado); assert.match(M.appConfig(sel).model_list[0].model, /^https:\/\/huggingface\.co\//);
  assert.throws(() => M.elegir(c, 'gemma-3-1b', { f16: false }), (e) => e.tipo === 'soporte' && /f16/.test(e.message));
  sel = M.elegir(c, 'llama-3.2-3b', { f16: true }); assert.match(M.appConfig(sel).model_list[0].model_lib, /^https:\/\/raw\.githubusercontent\.com\//); // sin .wasm empaquetado: se usa la URL original
});
test('chat en streaming: progreso, reutiliza el motor y cambia de modelo descargando el anterior', async () => {
  setNav(gpu(true)); fetchCatalogo(); const lib = libFalsa(); const prog = [], vistos = [];
  const t = await P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'hola' }], sistema: 'S', onTexto: (x) => vistos.push(x), onProgreso: (p) => prog.push(p) });
  assert.equal(t, 'Hola mundo'); assert.deepEqual(vistos, ['Hola', 'Hola ', 'Hola mundo']); assert.deepEqual(prog.map((p) => p.progreso), [0.25, 1]); assert.equal(prog[0].modelo, 'Llama 3.2 · 1B');
  await P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'otra' }] }); assert.equal(lib.reg.creados.length, 1, 'no vuelve a cargar el modelo');
  await P.chat({ perfil: perfil({ modelo: 'qwen-2.5-0.5b' }), mensajes: [{ rol: 'user', texto: 'x' }] }); assert.equal(lib.reg.creados.length, 2); assert.equal(lib.reg.unload, 1);
});
test('detener: interrumpe la generación y devuelve «cancelado» conservando lo recibido', async () => {
  setNav(gpu(true)); fetchCatalogo(); const lib = libFalsa({ trozos: ['a', 'b', 'c', 'd', 'e', 'f'], retardo: 15 }); const c = new AbortController(); const vistos = [];
  const pr = P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'x' }], senal: c.signal, onTexto: (x) => vistos.push(x) }); setTimeout(() => c.abort(), 40);
  await assert.rejects(pr, (e) => e.tipo === 'cancelado'); assert.ok(lib.reg.interrumpido >= 1 && vistos.length >= 1);
});
test('errores comprensibles: sin WebGPU, memoria, almacenamiento, red y fallo genérico', async () => {
  fetchCatalogo(); setNav({}); libFalsa();
  await assert.rejects(P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'x' }] }), (e) => e.tipo === 'soporte' && /búsqueda/.test(e.ayuda));
  setNav(gpu(true));
  for (const [msg, tipo] of [['Out of memory while allocating', 'memoria'], ['QuotaExceededError: disk full', 'almacenamiento'], ['Failed to fetch', 'red'], ['algo raro', 'servidor']]) {
    libFalsa({ falla: msg }); await assert.rejects(P.chat({ perfil: perfil(), mensajes: [{ rol: 'user', texto: 'x' }] }), (e) => e.name === 'ErrorIA' && e.tipo === tipo, msg);
  }
});
test('caché: estado del modelo y borrado', async () => {
  setNav(gpu(true)); fetchCatalogo(); const lib = libFalsa({ enCache: true });
  const e = await M.estadoCache('llama-3.2-1b'); assert.ok(e.enCache && e.vramMB === 879 && e.modelo === 'Llama 3.2 · 1B');
  await M.borrar('llama-3.2-1b'); assert.deepEqual(lib.reg.borrados, ['Llama-3.2-1B-Instruct-q4f16_1-MLC']);
  assert.equal((await P.probar(perfil(), '')).ok, true);
  setNav({}); assert.equal((await P.probar(perfil(), '')).ok, false);
});
test('IA integrada de Chrome: texto por trozos o acumulado, progreso de descarga, no disponible y cancelar', async () => {
  const flujo = (partes) => ({ getReader: () => { let i = 0; return { read: async () => (i < partes.length ? { done: false, value: partes[i++] } : { done: true }) }; } });
  const api = (partes, disp = 'available') => ({ availability: async () => disp, create: async (o) => { if (o.monitor) o.monitor({ addEventListener: (_, f) => f({ loaded: 0.5 }) }); api.ult = o; return { promptStreaming: () => flujo(partes), destroy: () => { api.destruida = true; } }; } });
  const prog = []; globalThis.LanguageModel = api(['Hola', ' qué', ' tal']);
  assert.equal(await P.chat({ perfil: perfil({ proveedor: 'chrome' }), mensajes: [{ rol: 'user', texto: 'a' }, { rol: 'assistant', texto: 'b' }, { rol: 'user', texto: 'c' }], sistema: 'S', onProgreso: (p) => prog.push(p) }), 'Hola qué tal');
  assert.equal(prog[0].progreso, 0.5);
  globalThis.LanguageModel = api(['Hola', 'Hola qué', 'Hola qué tal']); assert.equal(await P.chat({ perfil: perfil({ proveedor: 'chrome' }), mensajes: [{ rol: 'user', texto: 'a' }] }), 'Hola qué tal'); assert.ok(api.destruida);
  globalThis.LanguageModel = api([], 'unavailable'); await assert.rejects(P.chat({ perfil: perfil({ proveedor: 'chrome' }), mensajes: [{ rol: 'user', texto: 'a' }] }), (e) => e.tipo === 'soporte');
  delete globalThis.LanguageModel; await assert.rejects(P.chat({ perfil: perfil({ proveedor: 'chrome' }), mensajes: [{ rol: 'user', texto: 'a' }] }), (e) => e.tipo === 'soporte');
  assert.equal((await P.probar(perfil({ proveedor: 'chrome' }), '')).ok, false);
  const c = new AbortController(); globalThis.LanguageModel = { availability: async () => 'available', create: async () => ({ promptStreaming: () => ({ getReader: () => ({ read: async () => { const e = new Error('x'); e.name = 'AbortError'; throw e; } }) }), destroy() {} }) };
  c.abort(); await assert.rejects(P.chat({ perfil: perfil({ proveedor: 'chrome' }), mensajes: [{ rol: 'user', texto: 'a' }], senal: c.signal }), (e) => e.tipo === 'cancelado');
});
test('validación: los perfiles integrados no necesitan URL ni modelo', () => { assert.equal(P.validar(perfil()), null); assert.equal(P.validar(perfil({ proveedor: 'chrome' })), null); assert.equal(Config.guardar({ id: 'z', nombre: 'Z', proveedor: 'webllm' }).proveedor, 'webllm'); });
