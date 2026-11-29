// Genera modelo-ia/vendor/web-llm/modelos.json a partir del catálogo que trae la propia librería.
// Uso (desde la raíz del proyecto):  node modelo-ia/scripts/exportar_catalogo_webllm.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const vendor = path.join(aqui, '..', 'vendor', 'web-llm');
const lib = await import(pathToFileURL(path.join(vendor, 'index.js')).href);
const lista = lib.prebuiltAppConfig.model_list;
const libsLocales = new Set(fs.existsSync(path.join(vendor, 'libs')) ? fs.readdirSync(path.join(vendor, 'libs')) : []);

// Selección pensada para un portfolio: modelos pequeños que se manejan razonablemente en español.
const MODELOS = [
  { id: 'llama-3.2-1b', base: 'Llama-3.2-1B-Instruct', nombre: 'Llama 3.2 · 1B', nota: 'Recomendado: equilibrio entre calidad en español y peso.', recomendado: true },
  { id: 'gemma-3-1b', base: 'gemma3-1b-it', nombre: 'Gemma 3 · 1B', nota: 'Multilingüe y ligero (necesita una tarjeta gráfica con soporte f16).' },
  { id: 'qwen-2.5-0.5b', base: 'Qwen2.5-0.5B-Instruct', nombre: 'Qwen 2.5 · 0,5B', nota: 'El más ligero: arranca antes, pero responde de forma más simple.' },
  { id: 'qwen-2.5-1.5b', base: 'Qwen2.5-1.5B-Instruct', nombre: 'Qwen 2.5 · 1,5B', nota: 'Más capaz; necesita más memoria gráfica.' },
  { id: 'llama-3.2-3b', base: 'Llama-3.2-3B-Instruct', nombre: 'Llama 3.2 · 3B', nota: 'El más capaz de la lista; necesita bastante memoria gráfica.' }
];
const salida = { generadoCon: 'web-llm ' + (lib.modelVersion || ''), modelos: [] };
for (const m of MODELOS) {
  const variantes = {};
  for (const [clave, sufijo] of [['f16', 'q4f16_1-MLC'], ['f32', 'q4f32_1-MLC']]) {
    const r = lista.find((x) => x.model_id === `${m.base}-${sufijo}`);
    if (!r) continue;
    const archivo = r.model_lib.split('/').pop();
    variantes[clave] = { id: r.model_id, vramMB: Math.round(r.vram_required_MB || 0), hf: r.model, lib: r.model_lib, libLocal: libsLocales.has(archivo) ? archivo : '', requiere: r.required_features || [], bajoRecurso: !!r.low_resource_required, registro: r };
  }
  if (Object.keys(variantes).length) salida.modelos.push({ id: m.id, nombre: m.nombre, nota: m.nota, recomendado: !!m.recomendado, variantes });
}
fs.writeFileSync(path.join(vendor, 'modelos.json'), JSON.stringify(salida, null, 1));
console.log(`modelos.json: ${salida.modelos.length} modelos`, salida.modelos.map((m) => `${m.id}[${Object.keys(m.variantes).join('/')}]`).join(' · '));
