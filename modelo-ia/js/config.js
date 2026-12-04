/* modelo-ia · configuración, perfiles y almacenamiento (todo queda en este navegador). */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {});
  var K = { perfiles: 'modeloia:v1:perfiles', activo: 'modeloia:v1:activo', voz: 'modeloia:v1:voz', ui: 'modeloia:v1:ui', claves: 'modeloia:v1:claves', conv: 'modeloia:v1:conv' };

  var PROMPT = [
    'Eres el asistente de la web profesional de Sara López-Figueredo Sainz (sanidad, documentación clínica, docencia, tecnología e IA aplicada).',
    'Responde siempre en español, con frases cortas y claras.',
    'Usa ÚNICAMENTE la información de los fragmentos de contexto que se te facilitan. Si el contexto no contiene la respuesta, dilo con sinceridad y sugiere dónde mirar en la web; no inventes datos, fechas, cifras ni titulaciones.',
    'Cuando uses un fragmento, cítalo al final de la frase con su número entre corchetes, por ejemplo [1].',
    'No des consejos médicos ni diagnósticos: orienta hacia profesionales sanitarios.'
  ].join('\n');

  var PROMPT_LIBRE = 'Eres un asistente amable. Responde siempre en español, con frases cortas y claras. Si no estás seguro de algo, dilo; no inventes datos. No des consejos médicos ni diagnósticos.';

  var memoria = {};   // respaldo si el navegador bloquea el almacenamiento
  function area(tipo) { try { return w[tipo]; } catch (e) { return null; } }
  function leer(tipo, k) { var a = area(tipo); try { if (a) return a.getItem(k); } catch (e) { /* */ } return memoria[tipo + k] == null ? null : memoria[tipo + k]; }
  function escribir(tipo, k, v) { var a = area(tipo); try { if (a) { a.setItem(k, v); return; } } catch (e) { /* */ } memoria[tipo + k] = v; }
  function borrar(tipo, k) { var a = area(tipo); try { if (a) a.removeItem(k); } catch (e) { /* */ } delete memoria[tipo + k]; }
  function json(tipo, k, def) { try { var v = JSON.parse(leer(tipo, k)); return v == null ? def : v; } catch (e) { return def; } }

  function presets() { return (w.MODELOIA_PRESETS || []).map(function (p) { return Object.assign({}, p); }); }
  function id() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function limpiarPerfil(p) {
    var proveedores = ['local', 'webllm', 'chrome', 'ollama', 'openai', 'gemini'];
    return {
      id: String(p.id || id()), nombre: String(p.nombre || 'Perfil sin nombre').slice(0, 80),
      proveedor: proveedores.indexOf(p.proveedor) > -1 ? p.proveedor : 'local',
      url: String(p.url || '').trim().replace(/\/+$/, '').slice(0, 300), modelo: String(p.modelo || '').trim().slice(0, 200),
      temperatura: Math.min(1.5, Math.max(0, Number(p.temperatura) || 0)), contexto: Math.min(8, Math.max(1, parseInt(p.contexto, 10) || 4)),
      usarWeb: p.usarWeb !== false, memoria: Math.min(20, Math.max(0, p.memoria == null ? 6 : (parseInt(p.memoria, 10) || 0))),
      prompt: String(p.prompt || '').slice(0, 4000), nota: String(p.nota || '').slice(0, 400), recordarClave: !!p.recordarClave
    };
  }

  var Config = {
    PROMPT: PROMPT, PROMPT_LIBRE: PROMPT_LIBRE, presets: presets,
    perfiles: function () {
      var l = json('localStorage', K.perfiles, null);
      if (!Array.isArray(l) || !l.length) { l = [limpiarPerfil(presets()[0] || { id: 'local', nombre: 'Búsqueda en la web (sin IA)', proveedor: 'local' })]; escribir('localStorage', K.perfiles, JSON.stringify(l)); }
      return l.map(limpiarPerfil);
    },
    guardarTodos: function (l) { escribir('localStorage', K.perfiles, JSON.stringify(l.map(limpiarPerfil))); },
    activoId: function () { var a = leer('localStorage', K.activo), l = Config.perfiles(); return l.some(function (p) { return p.id === a; }) ? a : l[0].id; },
    activo: function () { var a = Config.activoId(); return Config.perfiles().filter(function (p) { return p.id === a; })[0]; },
    activar: function (idp) { escribir('localStorage', K.activo, idp); },
    guardar: function (p) { var l = Config.perfiles(), q = limpiarPerfil(p), i = -1; l.forEach(function (x, j) { if (x.id === q.id) i = j; }); if (i < 0) l.push(q); else l[i] = q; Config.guardarTodos(l); return q; },
    nuevo: function (presetId, nombre) {
      var base = presets().filter(function (p) { return p.id === presetId; })[0] || presets()[0] || { proveedor: 'local' };
      var p = limpiarPerfil(Object.assign({}, base, { id: id(), nombre: nombre || base.nombre })); Config.guardar(p); Config.activar(p.id); return p;
    },
    duplicar: function (idp) { var o = Config.perfiles().filter(function (p) { return p.id === idp; })[0]; if (!o) return null; var p = limpiarPerfil(Object.assign({}, o, { id: id(), nombre: o.nombre + ' (copia)' })); Config.guardar(p); Config.activar(p.id); return p; },
    eliminar: function (idp) {
      var l = Config.perfiles().filter(function (p) { return p.id !== idp; });
      if (!l.length) return false; Config.guardarTodos(l); Config.claveBorrar(idp); if (!l.some(function (p) { return p.id === Config.activoId(); })) Config.activar(l[0].id); return true;
    },
    exportar: function () { return JSON.stringify({ tipo: 'modelo-ia-perfiles', version: 1, perfiles: Config.perfiles() }, null, 2); }, // nunca incluye claves
    importar: function (texto) {
      var d; try { d = JSON.parse(texto); } catch (e) { throw new Error('El archivo no es un JSON válido.'); }
      if (!d || d.tipo !== 'modelo-ia-perfiles' || !Array.isArray(d.perfiles)) throw new Error('El archivo no parece una exportación de perfiles de DigiNOSIA.');
      var n = 0; d.perfiles.slice(0, 20).forEach(function (p) { Config.guardar(limpiarPerfil(Object.assign({}, p, { id: id(), recordarClave: false }))); n++; }); return n;
    },
    /* Claves API: por defecto solo en esta pestaña (sessionStorage); si la persona lo pide, en este navegador. */
    clave: function (idp) { var s = json('sessionStorage', K.claves, {}), l = json('localStorage', K.claves, {}); return s[idp] || l[idp] || ''; },
    claveGuardar: function (idp, valor, recordar) {
      var s = json('sessionStorage', K.claves, {}), l = json('localStorage', K.claves, {});
      delete s[idp]; delete l[idp];
      if (valor) { if (recordar) l[idp] = valor; else s[idp] = valor; }
      escribir('sessionStorage', K.claves, JSON.stringify(s)); escribir('localStorage', K.claves, JSON.stringify(l));
    },
    claveBorrar: function (idp) { Config.claveGuardar(idp, '', false); },
    voz: function () { return Object.assign({ auto: false, voz: '', velocidad: 1 }, json('localStorage', K.voz, {})); },
    vozGuardar: function (v) { escribir('localStorage', K.voz, JSON.stringify({ auto: !!v.auto, voz: String(v.voz || ''), velocidad: Math.min(1.6, Math.max(0.6, Number(v.velocidad) || 1)) })); },
    ui: function () { return Object.assign({ tamano: 100, fuentes: true }, json('localStorage', K.ui, {})); },
    uiGuardar: function (u) { escribir('localStorage', K.ui, JSON.stringify({ tamano: Math.min(160, Math.max(85, parseInt(u.tamano, 10) || 100)), fuentes: u.fuentes !== false })); },
    conversacion: function () { var c = json('sessionStorage', K.conv, []); return Array.isArray(c) ? c.filter(function (m) { return m && (m.rol === 'user' || m.rol === 'assistant') && typeof m.texto === 'string'; }) : []; },
    conversacionGuardar: function (c) { escribir('sessionStorage', K.conv, JSON.stringify(c.slice(-40))); },
    conversacionBorrar: function () { borrar('sessionStorage', K.conv); },
    borrarTodo: function () { Object.keys(K).forEach(function (k) { borrar('localStorage', K[k]); borrar('sessionStorage', K[k]); }); memoria = {}; }
  };
  NS.Config = Config;
  if (typeof module !== 'undefined' && module.exports) module.exports = Config;
})(typeof window !== 'undefined' ? window : globalThis);
