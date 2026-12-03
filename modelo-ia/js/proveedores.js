/* modelo-ia · conexión con los motores: Ollama, compatibles con OpenAI (LM Studio, llama.cpp, OpenRouter…) y Google Gemini.
   Todas las llamadas salen directamente del navegador de la persona hacia el motor que ella configure. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {});

  function ErrorIA(tipo, mensaje, ayuda) { var e = new Error(mensaje); e.name = 'ErrorIA'; e.tipo = tipo; e.ayuda = ayuda || ''; return e; }

  var AYUDA = {
    ollamaRed: 'No se ha podido conectar con Ollama. Comprueba que está en marcha (abre http://localhost:11434 en el navegador: debe decir «Ollama is running»), que has permitido el origen de esta web con la variable OLLAMA_ORIGINS (mira modelo-ia/local/) y, si el navegador te pregunta por el acceso a la red local, acéptalo. Safari bloquea estas conexiones: usa Chrome, Edge o Firefox.',
    ollamaOrigen: 'Ollama ha rechazado el origen de esta web (error 403). Reinícialo con OLLAMA_ORIGINS=<dirección de esta web> (mira modelo-ia/local/).',
    openaiRed: 'No se ha podido conectar con el servidor. Comprueba la dirección, que el servidor está en marcha y que permite peticiones desde esta web (CORS; en LM Studio, «Enable CORS»).',
    clave: 'La clave API no es válida o falta. Revísala en Ajustes.',
    geminiRed: 'No se ha podido conectar con la API de Gemini. Comprueba tu conexión y tu clave.'
  };

  function ayudaRed(p) { return p === 'ollama' ? AYUDA.ollamaRed : p === 'gemini' ? AYUDA.geminiRed : AYUDA.openaiRed; }
  function sinBarra(u) { return String(u || '').trim().replace(/\/+$/, ''); }

  function fetchConTiempo(url, init, senal, ms) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort('tiempo'); }, ms || 120000), cancelado = false;
    if (senal) { if (senal.aborted) ctl.abort('usuario'); else senal.addEventListener('abort', function () { cancelado = true; ctl.abort('usuario'); }); }
    init = Object.assign({}, init, { signal: ctl.signal });
    return fetch(url, init).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw { e: e, ctl: ctl, cancelado: cancelado || (senal && senal.aborted) }; });
  }
  function envolverError(x, perfil) {
    if (x && x.cancelado) return ErrorIA('cancelado', 'Respuesta detenida.');
    var e = x && x.e ? x.e : x;
    if (x && x.ctl && x.ctl.signal && x.ctl.signal.reason === 'tiempo') return ErrorIA('tiempo', 'El modelo tardó demasiado en responder.', 'Los modelos locales pueden tardar en cargarse la primera vez. Inténtalo de nuevo o prueba un modelo más pequeño.');
    if (e && e.name === 'ErrorIA') return e;
    return ErrorIA('red', 'No se pudo conectar con el motor de IA.', ayudaRed(perfil.proveedor));
  }
  function errorHttp(r, perfil, cuerpo) {
    var detalle = ''; try { var j = JSON.parse(cuerpo); detalle = (j.error && (j.error.message || j.error)) || j.message || ''; if (typeof detalle !== 'string') detalle = JSON.stringify(detalle); } catch (e) { detalle = String(cuerpo || '').slice(0, 200); }
    detalle = detalle.slice(0, 240);
    if (r.status === 403 && perfil.proveedor === 'ollama') return ErrorIA('origen', 'Ollama ha rechazado esta web (403).', AYUDA.ollamaOrigen);
    if (r.status === 401 || r.status === 403) return ErrorIA('auth', 'El motor ha rechazado la clave API (' + r.status + ').', AYUDA.clave);
    if (r.status === 404) return ErrorIA('modelo', 'Modelo o ruta no encontrados' + (detalle ? ': ' + detalle : '.'), perfil.proveedor === 'ollama' ? 'Descarga el modelo con «ollama pull <nombre>» o elige uno de la lista con «Detectar modelos».' : 'Revisa el nombre del modelo y la dirección del servidor.');
    if (r.status === 429) return ErrorIA('cuota', 'Demasiadas peticiones o cuota agotada (429).', 'Espera un momento o revisa el plan de tu proveedor.');
    return ErrorIA('servidor', 'Error del motor (' + r.status + ')' + (detalle ? ': ' + detalle : '') + '.', '');
  }

  /* ---- lectores de flujo ---- */
  function leerFlujo(resp, trozo) {
    if (!resp.body || !resp.body.getReader) return resp.text().then(function (t) { trozo(t, true); });
    var rd = resp.body.getReader(), dec = new TextDecoder('utf-8'), buf = '';
    function paso() {
      return rd.read().then(function (x) {
        if (x.done) { buf += dec.decode(); trozo(buf, true); return; }
        buf += dec.decode(x.value, { stream: true }); buf = trozo(buf, false) || ''; return paso();
      });
    }
    return paso();
  }
  function lineas(cb) { // devuelve función (buf, fin) -> resto
    return function (buf, fin) {
      var partes = buf.split(/\r?\n/), resto = partes.pop();
      partes.forEach(cb); if (fin && resto) { cb(resto); resto = ''; } return resto;
    };
  }

  /* ---- Ollama ---- */
  var ollama = {
    modelos: function (p, clave, senal) {
      return fetchConTiempo(sinBarra(p.url) + '/api/tags', { method: 'GET' }, senal, 12000).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw errorHttp(r, p, t); });
        return r.json().then(function (j) { return (j.models || []).map(function (m) { return m.name || m.model; }).filter(Boolean); });
      });
    },
    chat: function (p, clave, mensajes, sistema, senal, onTexto) {
      var msgs = (sistema ? [{ role: 'system', content: sistema }] : []).concat(mensajes.map(function (m) { return { role: m.rol, content: m.texto }; }));
      var total = '';
      return fetchConTiempo(sinBarra(p.url) + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: p.modelo, messages: msgs, stream: true, options: { temperature: p.temperatura } }) }, senal, 180000).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw errorHttp(r, p, t); });
        return leerFlujo(r, lineas(function (l) {
          l = l.trim(); if (!l) return; var j; try { j = JSON.parse(l); } catch (e) { return; }
          if (j.error) throw ErrorIA('servidor', String(j.error).slice(0, 240));
          var c = j.message && j.message.content; if (c) { total += c; onTexto(total); }
        })).then(function () { return total; });
      });
    }
  };

  /* ---- Compatible con OpenAI ---- */
  function cabecerasOpenAI(clave) { var h = { 'Content-Type': 'application/json' }; if (clave) h.Authorization = 'Bearer ' + clave; return h; }
  var openai = {
    modelos: function (p, clave, senal) {
      return fetchConTiempo(sinBarra(p.url) + '/models', { method: 'GET', headers: clave ? { Authorization: 'Bearer ' + clave } : {} }, senal, 12000).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw errorHttp(r, p, t); });
        return r.json().then(function (j) { return (j.data || j.models || []).map(function (m) { return m.id || m.name; }).filter(Boolean); });
      });
    },
    chat: function (p, clave, mensajes, sistema, senal, onTexto) {
      var msgs = (sistema ? [{ role: 'system', content: sistema }] : []).concat(mensajes.map(function (m) { return { role: m.rol, content: m.texto }; })), total = '';
      var cuerpo = { model: p.modelo, messages: msgs, stream: true, temperature: p.temperatura };
      return fetchConTiempo(sinBarra(p.url) + '/chat/completions', { method: 'POST', headers: cabecerasOpenAI(clave), body: JSON.stringify(cuerpo) }, senal, 180000).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw errorHttp(r, p, t); });
        return leerFlujo(r, lineas(function (l) {
          l = l.trim(); if (l.indexOf('data:') !== 0) return; l = l.slice(5).trim(); if (!l || l === '[DONE]') return;
          var j; try { j = JSON.parse(l); } catch (e) { return; }
          if (j.error) throw ErrorIA('servidor', String(j.error.message || j.error).slice(0, 240));
          var d = j.choices && j.choices[0] && j.choices[0].delta; var c = d && d.content; if (c) { total += c; onTexto(total); }
        })).then(function () { return total; });
      });
    }
  };

  /* ---- Google Gemini ---- */
  var gemini = {
    base: function (p) { return sinBarra(p.url) || 'https://generativelanguage.googleapis.com'; },
    modelos: function (p, clave, senal) {
      if (!clave) return Promise.reject(ErrorIA('auth', 'Falta la clave API.', AYUDA.clave));
      return fetchConTiempo(gemini.base(p) + '/v1beta/models?pageSize=200', { method: 'GET', headers: { 'x-goog-api-key': clave } }, senal, 15000).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw errorHttp(r, p, t); });
        return r.json().then(function (j) { return (j.models || []).filter(function (m) { return !m.supportedGenerationMethods || m.supportedGenerationMethods.indexOf('generateContent') > -1; }).map(function (m) { return String(m.name).replace(/^models\//, ''); }); });
      });
    },
    chat: function (p, clave, mensajes, sistema, senal, onTexto) {
      if (!clave) return Promise.reject(ErrorIA('auth', 'Falta la clave API.', AYUDA.clave));
      var cuerpo = { contents: mensajes.map(function (m) { return { role: m.rol === 'assistant' ? 'model' : 'user', parts: [{ text: m.texto }] }; }), generationConfig: { temperature: p.temperatura } };
      if (sistema) cuerpo.systemInstruction = { parts: [{ text: sistema }] };
      var total = '';
      return fetchConTiempo(gemini.base(p) + '/v1beta/models/' + encodeURIComponent(p.modelo) + ':streamGenerateContent?alt=sse', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave }, body: JSON.stringify(cuerpo) }, senal, 120000).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw errorHttp(r, p, t); });
        return leerFlujo(r, lineas(function (l) {
          l = l.trim(); if (l.indexOf('data:') !== 0) return; l = l.slice(5).trim(); if (!l) return;
          var j; try { j = JSON.parse(l); } catch (e) { return; }
          if (j.error) throw ErrorIA('servidor', String(j.error.message || '').slice(0, 240));
          var c = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts;
          var t = c ? c.map(function (x) { return x.text || ''; }).join('') : ''; if (t) { total += t; onTexto(total); }
          if (j.promptFeedback && j.promptFeedback.blockReason) throw ErrorIA('servidor', 'Gemini ha bloqueado la petición (' + j.promptFeedback.blockReason + ').');
        })).then(function () { return total; });
      });
    }
  };

  /* ---- IA dentro del navegador (ver motor-local.js) ---- */
  var webllm = {
    modelos: function () { return NS.MotorLocal.modelos(); },
    chat: function (p, clave, mensajes, sistema, senal, onTexto, onProgreso) { return NS.MotorLocal.chat({ perfil: p, mensajes: mensajes, sistema: sistema, senal: senal, onTexto: onTexto, onProgreso: onProgreso }); }
  };
  var chrome = {
    modelos: function () { return Promise.resolve([]); },
    chat: function (p, clave, mensajes, sistema, senal, onTexto, onProgreso) { return NS.MotorLocal.chromeChat({ mensajes: mensajes, sistema: sistema, senal: senal, onTexto: onTexto, onProgreso: onProgreso }); }
  };
  var MOTORES = { ollama: ollama, openai: openai, gemini: gemini, webllm: webllm, chrome: chrome };
  var Proveedores = {
    ErrorIA: ErrorIA, ayudaRed: ayudaRed,
    usaClave: function (p) { return p === 'gemini' || p === 'openai'; },
    validar: function (p) {
      if (p.proveedor === 'local' || p.proveedor === 'webllm' || p.proveedor === 'chrome') return null;
      if (!/^https?:\/\//i.test(p.url || '') && !(p.proveedor === 'gemini' && !p.url)) return 'Escribe la dirección del servidor (empieza por http:// o https://).';
      if (!p.modelo) return 'Elige un modelo (pulsa «Detectar modelos» o escribe su nombre).';
      return null;
    },
    modelos: function (p, clave, senal) {
      var m = MOTORES[p.proveedor]; if (!m) return Promise.resolve([]);
      return m.modelos(p, clave, senal).catch(function (x) { throw envolverError(x, p); });
    },
    probar: function (p, clave) {
      if (p.proveedor === 'local') return Promise.resolve({ ok: true, mensaje: 'La búsqueda en la web no necesita conexión.', modelos: [] });
      if (p.proveedor === 'webllm') return NS.MotorLocal.soporte().then(function (s) { return s.webgpu ? { ok: true, modelos: [], mensaje: 'Este equipo puede ejecutar la IA integrada (WebGPU' + (s.f16 ? ' con f16' : ', sin f16: se usarán variantes de 32 bits') + (s.gpu ? ' · ' + s.gpu : '') + ').' } : { ok: false, modelos: [], mensaje: 'Este equipo no puede ejecutar la IA integrada.', ayuda: s.razon, tipo: 'soporte' }; });
      if (p.proveedor === 'chrome') return NS.MotorLocal.chromeDisponibilidad().then(function (d) { return d === 'available' ? { ok: true, modelos: [], mensaje: 'La IA integrada de Chrome está lista.' } : d === 'downloadable' || d === 'downloading' ? { ok: true, modelos: [], mensaje: 'La IA de Chrome está disponible, pero el navegador tiene que descargar su modelo la primera vez que la uses.' } : { ok: false, modelos: [], mensaje: 'La IA integrada de Chrome no está disponible en este navegador o equipo.', ayuda: 'Necesitas Chrome reciente de escritorio con la función activada.', tipo: 'soporte' }; });
      return Proveedores.modelos(p, clave).then(function (l) {
        var m = p.modelo; var ok = !m || l.indexOf(m) > -1 || l.indexOf(m + ':latest') > -1;
        return { ok: true, modelos: l, mensaje: 'Conexión correcta: ' + l.length + (l.length === 1 ? ' modelo disponible.' : ' modelos disponibles.') + (m && !ok ? ' Ojo: «' + m + '» no aparece en la lista.' : '') };
      }, function (e) { return { ok: false, modelos: [], mensaje: e.message, ayuda: e.ayuda, tipo: e.tipo }; });
    },
    /* mensajes: [{rol:'user'|'assistant', texto}] ; onTexto(textoAcumulado) */
    chat: function (o) {
      var p = o.perfil, m = MOTORES[p.proveedor];
      if (!m) return Promise.reject(ErrorIA('config', 'Este perfil no usa un modelo de IA.'));
      var v = Proveedores.validar(p); if (v) return Promise.reject(ErrorIA('config', v));
      return m.chat(p, o.clave, o.mensajes, o.sistema, o.senal, o.onTexto || function () {}, o.onProgreso).catch(function (x) { throw envolverError(x, p); });
    }
  };
  NS.Proveedores = Proveedores; if (typeof module !== 'undefined' && module.exports) module.exports = Proveedores;
})(typeof window !== 'undefined' ? window : globalThis);
