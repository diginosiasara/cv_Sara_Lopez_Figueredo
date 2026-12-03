/* modelo-ia · IA que se ejecuta DENTRO del navegador, sin servidor ni programas aparte:
   · «webllm»: modelos pequeños con WebLLM (WebGPU). La librería y sus .wasm van empaquetados en vendor/web-llm/.
     Los pesos se leen de modelo-ia/modelos/<id>/ si los has empaquetado (scripts/descargar_modelo.py) o, si no, se descargan
     una sola vez de Hugging Face y quedan guardados en el navegador.
   · «chrome»: la IA integrada de Chrome (Prompt API / Gemini Nano), si el navegador la ofrece. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {});
  var M = { _lib: null, _catalogo: null, _engine: null, _engineId: '', _cargando: null };

  function Err(tipo, msg, ayuda) { return NS.Proveedores.ErrorIA(tipo, msg, ayuda); }
  function rutas() { return NS.rutas || { base: '', raiz: '' }; }
  function opciones() { return w.MODELOIA_OPCIONES || {}; }

  /* ---------- compatibilidad ---------- */
  M.soporte = function () {
    var r = { webgpu: false, f16: false, razon: '', gpu: '', seguro: w.isSecureContext !== false };
    if (!r.seguro) { r.razon = 'La IA integrada solo funciona en páginas seguras (https o localhost).'; return Promise.resolve(r); }
    if (!w.navigator || !w.navigator.gpu) { r.razon = 'Este navegador no ofrece WebGPU (prueba con Chrome o Edge actualizados).'; return Promise.resolve(r); }
    return w.navigator.gpu.requestAdapter().then(function (a) {
      if (!a) { r.razon = 'No se ha encontrado una tarjeta gráfica compatible con WebGPU.'; return r; }
      r.webgpu = true; r.f16 = !!(a.features && a.features.has && a.features.has('shader-f16'));
      try { var i = a.info || {}; r.gpu = (i.description || i.device || i.vendor || '').toString(); } catch (e) { /* */ }
      return r;
    }, function () { r.razon = 'WebGPU está desactivado o no se puede usar en este equipo.'; return r; });
  };

  /* ---------- catálogo ---------- */
  M.catalogo = function () {
    if (M._catalogo) return Promise.resolve(M._catalogo);
    var b = rutas().base;
    return fetch(b + 'vendor/web-llm/modelos.json').then(function (r) { if (!r.ok) throw new Error('catálogo'); return r.json(); }).then(function (c) {
      return fetch(b + 'modelos/catalogo.json').then(function (r) { return r.ok ? r.json() : { empaquetados: [] }; }, function () { return { empaquetados: [] }; }).then(function (p) {
        c.empaquetados = (p && p.empaquetados) || []; M._catalogo = c; return c;
      });
    }, function () { throw Err('soporte', 'No se pudo leer el catálogo de modelos de la IA integrada.', 'Esta función necesita que la web se sirva por http(s), no abriendo el archivo directamente.'); });
  };
  /* Devuelve {modelo, variante, id, empaquetado} para el modelo pedido y la compatibilidad del equipo. */
  M.elegir = function (catalogo, modeloBase, sop) {
    var m = catalogo.modelos.filter(function (x) { return x.id === modeloBase || Object.keys(x.variantes).some(function (k) { return x.variantes[k].id === modeloBase; }); })[0]
      || catalogo.modelos.filter(function (x) { return x.recomendado; })[0] || catalogo.modelos[0];
    var v = (sop.f16 && m.variantes.f16) ? m.variantes.f16 : m.variantes.f32;
    if (!v) throw Err('soporte', 'El modelo «' + m.nombre + '» necesita una tarjeta gráfica con soporte f16, que este equipo no tiene.', 'Elige otro modelo de la lista (por ejemplo Llama 3.2 · 1B).');
    return { modelo: m, variante: v, id: v.id, empaquetado: catalogo.empaquetados.indexOf(v.id) > -1 };
  };
  M.appConfig = function (sel) {
    var r = Object.assign({}, sel.variante.registro), b = rutas();
    if (sel.empaquetado) r.model = b.raiz + 'modelo-ia/modelos/' + sel.id + '/resolve/main/';
    if (sel.variante.libLocal) r.model_lib = b.base + 'vendor/web-llm/libs/' + sel.variante.libLocal;
    return { model_list: [r] };
  };

  /* ---------- librería y motor ---------- */
  function importarLib() {
    if (M._lib) return Promise.resolve(M._lib);
    return import(rutas().base + 'vendor/web-llm/index.js').then(function (l) { M._lib = l; return l; }, function (e) {
      if (w.console) w.console.error('modelo-ia: no se pudo importar la librería de IA integrada', e);
      throw Err('soporte', 'No se pudo cargar la librería de IA integrada.', 'Necesita un navegador moderno y que la web se sirva por http(s).');
    });
  }
  function mapear(e) {
    if (e && e.name === 'ErrorIA') return e;
    var t = String((e && (e.message || e)) || '');
    if (/WebGPU|navigator\.gpu|adapter/i.test(t)) return Err('soporte', 'Tu navegador o tu equipo no permite ejecutar la IA integrada (falta WebGPU).', 'Usa Chrome o Edge actualizados en un equipo con tarjeta gráfica compatible. Mientras tanto puedes usar la búsqueda en la web.');
    if (/out of memory|OOM|DeviceLost|Device was lost|allocat|memory/i.test(t)) return Err('memoria', 'El equipo se ha quedado sin memoria gráfica para este modelo.', 'Elige un modelo más pequeño (Qwen 2.5 · 0,5B o Llama 3.2 · 1B) y cierra otras pestañas que usen la GPU.');
    if (/Quota|storage|disk/i.test(t)) return Err('almacenamiento', 'No hay espacio en el navegador para guardar el modelo.', 'Libera espacio o borra modelos que ya no uses desde Ajustes.');
    if (/Failed to fetch|NetworkError|Load failed|fetch/i.test(t)) return Err('red', 'No se pudo descargar el modelo.', 'Comprueba tu conexión. El modelo se descarga una sola vez; si ya lo has empaquetado en la web, revisa que la carpeta modelo-ia/modelos/ esté publicada.');
    return Err('servidor', 'La IA integrada ha fallado: ' + t.slice(0, 200), 'Prueba con otro modelo o vuelve a la búsqueda en la web.');
  }
  M.cargar = function (modeloBase, o) {
    o = o || {};
    return Promise.all([importarLib(), M.catalogo(), M.soporte()]).then(function (r) {
      var lib = r[0], sop = r[2];
      if (!sop.webgpu) throw Err('soporte', 'Tu navegador o tu equipo no permite ejecutar la IA integrada.', sop.razon + ' Mientras tanto puedes usar la búsqueda en la web.');
      var sel = M.elegir(r[1], modeloBase, sop), cfg = { appConfig: M.appConfig(sel), initProgressCallback: function (p) { if (o.onProgreso) o.onProgreso({ progreso: p.progress, texto: p.text, modelo: sel.modelo.nombre, empaquetado: sel.empaquetado }); } };
      if (M._engine && M._engineId === sel.id) return { engine: M._engine, sel: sel, lib: lib };
      if (M._cargando && M._cargando.id === sel.id) return M._cargando.p.then(function (e) { return { engine: e, sel: sel, lib: lib }; });
      var previo = M._engine ? Promise.resolve(M._engine.unload && M._engine.unload()).catch(function () {}) : Promise.resolve();
      M._engine = null; M._engineId = '';
      var crear = previo.then(function () {
        if (!opciones().sinWorker && w.Worker && lib.CreateWebWorkerMLCEngine) {
          var wk; try { wk = new w.Worker(rutas().base + 'vendor/web-llm/worker.js', { type: 'module' }); } catch (e) { wk = null; }
          if (wk) return lib.CreateWebWorkerMLCEngine(wk, sel.id, cfg).catch(function (e) { try { wk.terminate(); } catch (x) { /* */ } if (/WebGPU|memory|Quota|fetch/i.test(String(e && e.message))) throw e; return lib.CreateMLCEngine(sel.id, cfg); });
        }
        return lib.CreateMLCEngine(sel.id, cfg);
      }).then(function (e) { M._engine = e; M._engineId = sel.id; M._cargando = null; return e; }, function (e) { M._cargando = null; throw e; });
      M._cargando = { id: sel.id, p: crear };
      return crear.then(function (e) { return { engine: e, sel: sel, lib: lib }; });
    }).catch(function (e) { throw mapear(e); });
  };

  M.chat = function (o) {
    var perfil = o.perfil, senal = o.senal;
    return M.cargar(perfil.modelo, { onProgreso: o.onProgreso }).then(function (r) {
      var msgs = (o.sistema ? [{ role: 'system', content: o.sistema }] : []).concat(o.mensajes.map(function (m) { return { role: m.rol, content: m.texto }; }));
      var total = '', cancelar = function () { try { r.engine.interruptGenerate(); } catch (e) { /* */ } };
      if (senal) { if (senal.aborted) cancelar(); else senal.addEventListener('abort', cancelar); }
      return Promise.resolve(r.engine.chat.completions.create({ messages: msgs, stream: true, temperature: perfil.temperatura, max_tokens: 700 })).then(function (stream) {
        var it = stream[Symbol.asyncIterator]();
        function paso() {
          return it.next().then(function (x) {
            if (x.done) return;
            var d = x.value && x.value.choices && x.value.choices[0] && x.value.choices[0].delta && x.value.choices[0].delta.content;
            if (d) { total += d; if (o.onTexto) o.onTexto(total); }
            return paso();
          });
        }
        return paso();
      }).then(function () {
        if (senal && senal.aborted) throw Err('cancelado', 'Respuesta detenida.');
        return total;
      });
    }).catch(function (e) { if (e && e.tipo === 'cancelado') throw e; throw mapear(e); });
  };
  M.modelos = function () { return M.catalogo().then(function (c) { return c.modelos.map(function (m) { return m.id; }); }); };
  M.estadoCache = function (modeloBase) {
    return Promise.all([importarLib(), M.catalogo(), M.soporte()]).then(function (r) { var sel = M.elegir(r[1], modeloBase, r[2]); return r[0].hasModelInCache(sel.id, M.appConfig(sel)).then(function (si) { return { enCache: !!si, empaquetado: sel.empaquetado, id: sel.id, modelo: sel.modelo.nombre, vramMB: sel.variante.vramMB }; }); }).catch(function (e) { throw mapear(e); });
  };
  M.borrar = function (modeloBase) {
    return Promise.all([importarLib(), M.catalogo(), M.soporte()]).then(function (r) {
      var sel = M.elegir(r[1], modeloBase, r[2]), pre = (M._engineId === sel.id && M._engine && M._engine.unload) ? Promise.resolve(M._engine.unload()).catch(function () {}) : Promise.resolve();
      if (M._engineId === sel.id) { M._engine = null; M._engineId = ''; }
      return pre.then(function () { return r[0].deleteModelAllInfoInCache(sel.id, M.appConfig(sel)); });
    }).catch(function (e) { throw mapear(e); });
  };

  /* ---------- IA integrada de Chrome (Prompt API) ---------- */
  function apiChrome() { return w.LanguageModel || (w.ai && w.ai.languageModel) || null; }
  var OPC_IDIOMA = { expectedInputs: [{ type: 'text', languages: ['es'] }], expectedOutputs: [{ type: 'text', languages: ['es'] }] };
  M.chromeDisponibilidad = function () {
    var api = apiChrome(); if (!api) return Promise.resolve('no-api');
    var p = api.availability ? api.availability(OPC_IDIOMA) : (api.capabilities ? api.capabilities().then(function (c) { return { readily: 'available', 'after-download': 'downloadable', no: 'unavailable' }[c.available] || 'unavailable'; }) : Promise.resolve('unavailable'));
    return Promise.resolve(p).catch(function () { return 'unavailable'; });
  };
  M.chromeChat = function (o) {
    var api = apiChrome(), senal = o.senal;
    return M.chromeDisponibilidad().then(function (disp) {
      if (disp === 'no-api' || disp === 'unavailable') throw Err('soporte', 'La IA integrada de Chrome no está disponible en este navegador o equipo.', 'Necesitas Chrome reciente de escritorio con la función activada. Mientras tanto puedes usar la búsqueda en la web o la IA integrada con WebGPU.');
      var hist = o.mensajes.slice(0, -1).map(function (m) { return { role: m.rol === 'assistant' ? 'assistant' : 'user', content: m.texto }; });
      var ultima = o.mensajes[o.mensajes.length - 1].texto;
      var base = { initialPrompts: (o.sistema ? [{ role: 'system', content: o.sistema }] : []).concat(hist), signal: senal, monitor: function (mon) { mon.addEventListener('downloadprogress', function (e) { var f = e.loaded <= 1 ? e.loaded : (e.total ? e.loaded / e.total : 0); if (o.onProgreso) o.onProgreso({ progreso: f, texto: 'Descargando el modelo de Chrome', modelo: 'IA de Chrome' }); }); } };
      var crear = Promise.resolve(api.create(Object.assign({}, base, OPC_IDIOMA))).catch(function (e) { if (e && e.name === 'AbortError') throw e; return api.create(base); });
      return crear.then(function (sesion) {
        var total = '';
        var lectura = sesion.promptStreaming(ultima, { signal: senal }), rd = lectura.getReader();
        function paso() {
          return rd.read().then(function (x) {
            if (x.done) return;
            var c = String(x.value); total = (total && c.length >= total.length && c.indexOf(total) === 0) ? c : total + c; // Chrome antiguo devolvía el texto acumulado
            if (o.onTexto) o.onTexto(total); return paso();
          });
        }
        return paso().then(function () { try { sesion.destroy(); } catch (e) { /* */ } return total; }, function (e) { try { sesion.destroy(); } catch (x) { /* */ } throw e; });
      });
    }).catch(function (e) {
      if (e && (e.name === 'AbortError' || (senal && senal.aborted))) throw Err('cancelado', 'Respuesta detenida.');
      if (e && e.name === 'ErrorIA') throw e;
      throw Err('servidor', 'La IA integrada de Chrome ha fallado: ' + String((e && e.message) || e).slice(0, 200), 'Prueba de nuevo o cambia de perfil.');
    });
  };
  M.chromePreparar = function (onProgreso) {
    var api = apiChrome();
    return M.chromeDisponibilidad().then(function (d) {
      if (d === 'no-api' || d === 'unavailable') throw Err('soporte', 'La IA integrada de Chrome no está disponible en este navegador o equipo.', 'Necesitas Chrome reciente de escritorio con la función activada.');
      return Promise.resolve(api.create({ monitor: function (mon) { mon.addEventListener('downloadprogress', function (e) { var f = e.loaded <= 1 ? e.loaded : (e.total ? e.loaded / e.total : 0); if (onProgreso) onProgreso({ progreso: f, texto: 'Descargando el modelo de Chrome' }); }); } })).then(function (ses) { try { ses.destroy(); } catch (e) { /* */ } });
    }).catch(function (e) { if (e && e.name === 'ErrorIA') throw e; throw Err('servidor', 'No se pudo preparar la IA de Chrome: ' + String((e && e.message) || e).slice(0, 200), ''); });
  };

  NS.MotorLocal = M; if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
