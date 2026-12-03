/* modelo-ia · chat: conversación con streaming, lectura en voz alta, dictado, fuentes y gestión de errores. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {}), Config = NS.Config, Prov = NS.Proveedores, Voz = NS.Voz, Rag = NS.Rag, MD = NS.Markdown;
  var SUG = ['¿Qué experiencia tiene Sara?', 'Cursos de Power BI', 'Artículos sobre teleasistencia', '¿Qué es Rutas del Alma?', '¿Cómo puedo contactar?'];

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function btn(c, txt, label) { var b = el('button', c, txt); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; }
  function norm(t) { return Rag.norm(t); }
  function recorte(texto, qt) {
    var max = 220; if (texto.length <= max) return texto;
    var n = norm(texto), pos = -1; (qt || []).some(function (x) { var i = n.indexOf(x); if (i > -1) { pos = i; return true; } });
    var ini = Math.max(0, (pos < 0 ? 0 : pos) - 60), s = texto.slice(ini, ini + max);
    return (ini > 0 ? '… ' : '') + s.replace(/\s+\S*$/, '') + ' …';
  }
  function resaltar(texto, qt) {
    var f = document.createDocumentFragment();
    texto.split(/(\s+)/).forEach(function (p) { var t = Rag.tokens(p)[0]; if (t && qt && qt.indexOf(t) > -1) f.appendChild(el('mark', '', p)); else f.appendChild(document.createTextNode(p)); });
    return f;
  }

  function montar(o) {
    var pagina = o.modo === 'pagina', base = o.base, raiz = o.raiz;
    Rag.base = raiz; Rag.ruta = w.location.pathname; NS.rutas = { base: base, raiz: raiz };
    var root = el('div', 'mi-root'); root.id = 'mi-root';
    var panel = el('section', 'mi-panel' + (pagina ? ' mi-pagina' : '')); panel.id = 'mi-panel';
    panel.setAttribute('role', pagina ? 'region' : 'dialog'); panel.setAttribute('aria-labelledby', 'mi-t'); if (!pagina) { panel.setAttribute('aria-modal', 'false'); panel.hidden = true; }

    /* ---- cabecera ---- */
    var head = el('div', 'mi-head'), av = el('img'); av.src = base + 'data/avatar.webp'; av.alt = ''; av.width = 44; av.height = 44;
    var ht = el('div', 'mi-ht'), tt = el(pagina ? 'h1' : 'h2', 'mi-title', 'Asistente DigiNOSIA'); tt.id = 'mi-t';
    var estadoBtn = btn('mi-estado', '', ''); ht.appendChild(tt); ht.appendChild(estadoBtn);
    var acc = el('div', 'mi-hacc');
    var bNueva = btn('mi-ib', '↺', 'Nueva conversación'); bNueva.title = 'Nueva conversación';
    var bAjustes = btn('mi-ib', '⚙', 'Abrir ajustes del asistente'); bAjustes.title = 'Ajustes';
    var bMax = btn('mi-ib', '⤢', 'Ampliar el chat'); bMax.title = 'Ampliar'; bMax.setAttribute('aria-pressed', 'false');
    var bCerrar = btn('mi-ib', '×', 'Cerrar el asistente'); bCerrar.title = 'Cerrar';
    acc.appendChild(bNueva); acc.appendChild(bAjustes); if (!pagina) { acc.appendChild(bMax); acc.appendChild(bCerrar); }
    head.appendChild(av); head.appendChild(ht); head.appendChild(acc);

    /* ---- vista chat ---- */
    var vChat = el('div', 'mi-vista'), log = el('div', 'mi-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'off'); log.setAttribute('aria-label', 'Conversación con el asistente'); log.tabIndex = 0;
    var chips = el('div', 'mi-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Preguntas de ejemplo');
    var form = el('form', 'mi-form'); form.setAttribute('role', 'search');
    var lab = el('label', 'mi-vh', 'Escribe tu pregunta'); lab.htmlFor = 'mi-q';
    var ta = el('textarea'); ta.id = 'mi-q'; ta.rows = 1; ta.maxLength = 1000; ta.placeholder = 'Pregunta sobre la web…'; ta.setAttribute('enterkeyhint', 'send');
    var bMic = btn('mi-ib mi-mic', '🎤', 'Dictar la pregunta con la voz'); bMic.setAttribute('aria-pressed', 'false'); bMic.title = 'Dictar con la voz'; if (!Voz.dictado.disponible()) bMic.hidden = true;
    var bEnviar = btn('mi-enviar', 'Enviar', 'Enviar la pregunta'); bEnviar.type = 'submit';
    form.appendChild(lab); form.appendChild(ta); form.appendChild(bMic); form.appendChild(bEnviar);
    var nota = el('p', 'mi-nota', 'Intro envía · Mayús+Intro, salto de línea · Esc cierra.');
    var avisoIA = el('p', 'mi-nota mi-aviso-ia', 'Asistente con inteligencia artificial: puede equivocarse. No escribas datos de pacientes ni información sanitaria identificable. Si conectas un proveedor externo (Gemini, OpenRouter…), tus mensajes se envían a ese proveedor.'); avisoIA.id = 'mi-aviso-ia';
    vChat.appendChild(log); vChat.appendChild(chips); vChat.appendChild(form); vChat.appendChild(avisoIA); vChat.appendChild(nota);

    /* ---- ajustes y avisos ---- */
    var sr = el('div', 'mi-vh'); sr.setAttribute('role', 'status'); sr.setAttribute('aria-live', 'polite');
    var aj = NS.Ajustes.crear({ alCambiar: function (cambioPerfil) { estado(); if (cambioPerfil) { /* otro perfil: la conversación sigue */ } }, alUI: aplicarUI, volver: verChat, alBorrar: function () { reiniciar(false); } });
    var vAj = el('div', 'mi-vista mi-vista--aj'); vAj.hidden = true; vAj.appendChild(aj.el);
    panel.appendChild(head); panel.appendChild(vChat); panel.appendChild(vAj); panel.appendChild(sr);
    root.appendChild(panel); (o.host || document.body).appendChild(root);

    /* ---- estado ---- */
    var conv = Config.conversacion(), ocupado = false, ctl = null, lectura = null, ultimaPregunta = '';
    function anuncia(t) { sr.textContent = ''; setTimeout(function () { sr.textContent = t; }, 30); }
    function aplicarUI() { var u = Config.ui(); panel.style.setProperty('--mi-fs', String(u.tamano / 100)); [].forEach.call(log.querySelectorAll('.mi-fuentes'), function (e) { e.hidden = !u.fuentes; }); }
    function estado() {
      var p = Config.activo(), ia = p.proveedor !== 'local';
      var det = p.proveedor === 'webllm' ? (p.modelo || 'modelo recomendado') : p.proveedor === 'chrome' ? '' : (p.modelo || 'sin modelo');
      estadoBtn.textContent = ia ? p.nombre + (det ? ' · ' + det : '') : 'Búsqueda (sin IA)';
      estadoBtn.className = 'mi-estado ' + (ia ? 'ia' : 'local');
      estadoBtn.setAttribute('aria-label', 'Motor activo: ' + estadoBtn.textContent + '. Abrir ajustes para cambiarlo.');
    }
    function cerca() { return log.scrollHeight - log.scrollTop - log.clientHeight < 90; }
    function abajo() { log.scrollTop = log.scrollHeight; }

    /* ---- mensajes ---- */
    function hablado(m) { var t = m.texto || ''; if (m.tarjetas) t += ' ' + m.tarjetas.map(function (c) { return c.titulo + '. ' + (c.frag || ''); }).join(' '); return t; }
    function pintar(txtEl, texto) {
      MD.render(texto, txtEl, { origen: w.location.origin });
      [].forEach.call(txtEl.querySelectorAll('.mi-cita'), function (s) {
        var n = s.getAttribute('data-cita'), b = btn('mi-cita', '[' + n + ']', 'Ir a la fuente ' + n); b.setAttribute('data-cita', n); s.replaceWith(b);
      });
    }
    function tarjeta(c) {
      var a = el('a', 'mi-res'); a.href = c.url; var b = el('b', '', c.titulo); if (c.tag) b.appendChild(el('span', 'mi-tag', c.tag)); a.appendChild(b);
      var t = el('span', 'mi-rt'); t.appendChild(c.qt ? resaltar(c.frag || '', c.qt) : document.createTextNode(c.frag || '')); a.appendChild(t);
      a.addEventListener('click', function () { var n1 = function (u) { return u.split('#')[0].replace(/index\.html$/, ''); }; if (n1(a.href) === n1(w.location.href)) setTimeout(function () { if (!pagina) abrir(false); }, 0); });
      return a;
    }
    function crearMsg(m, esUltimo) {
      var a = el('article', 'mi-msg ' + (m.rol === 'user' ? 'u' : 'a'));
      var quien = el('span', 'mi-vh', m.rol === 'user' ? 'Tú: ' : 'Asistente: '); a.appendChild(quien);
      var txt = el('div', 'mi-txt'); a.appendChild(txt);
      if (m.rol === 'user') txt.textContent = m.texto; else pintar(txt, m.texto || '');
      if (m.tarjetas && m.tarjetas.length) { var tj = el('div', 'mi-tarjetas'); m.tarjetas.forEach(function (c) { tj.appendChild(tarjeta(c)); }); a.appendChild(tj); }
      if (m.rol === 'assistant') { fuentes(a, m); acciones(a, m, esUltimo); }
      log.appendChild(a); return a;
    }
    function fuentes(a, m) {
      if (!m.fuentes || !m.fuentes.length) return;
      var f = el('div', 'mi-fuentes'); f.hidden = !Config.ui().fuentes; f.appendChild(el('p', 'mi-fh', 'Fuentes en la web'));
      var ol = el('ol', 'mi-fl'); m.fuentes.forEach(function (s) { var li = el('li'); li.id = 'mi-f' + (m._id || '') + '-' + s.n; li.value = s.n; var l = el('a', '', s.titulo + (s.tipo ? ' (' + s.tipo + ')' : '')); l.href = s.url; li.appendChild(l); ol.appendChild(li); });
      f.appendChild(ol); a.appendChild(f);
    }
    function acciones(a, m, esUltimo) {
      var bar = el('div', 'mi-acc'), leer = btn('mi-ab mi-leer', '🔊 Escuchar', 'Escuchar esta respuesta en voz alta'), pausa = btn('mi-ab mi-pausa', '⏸ Pausar', 'Pausar la lectura'), cop = btn('mi-ab', 'Copiar', 'Copiar la respuesta');
      leer.setAttribute('aria-pressed', 'false'); pausa.hidden = true;
      if (!Voz.disponible()) leer.hidden = true;
      leer.addEventListener('click', function () { alternarLectura(a, m, leer, pausa); });
      pausa.addEventListener('click', function () { if (Voz.estado() === 'pausado') { Voz.reanudar(); pausa.textContent = '⏸ Pausar'; pausa.setAttribute('aria-label', 'Pausar la lectura'); } else { Voz.pausar(); pausa.textContent = '▶ Seguir'; pausa.setAttribute('aria-label', 'Seguir con la lectura'); } });
      cop.addEventListener('click', function () { copiar(hablado(m).trim() ? (m.texto || hablado(m)) : '').then(function (ok) { cop.textContent = ok ? 'Copiado ✓' : 'No se pudo copiar'; anuncia(ok ? 'Respuesta copiada.' : 'No se pudo copiar la respuesta.'); setTimeout(function () { cop.textContent = 'Copiar'; }, 2000); }); });
      bar.appendChild(leer); bar.appendChild(pausa); bar.appendChild(cop);
      if (esUltimo && m.texto) { var reg = btn('mi-ab mi-reg', '↻ Otra respuesta', 'Generar otra respuesta a la última pregunta'); reg.addEventListener('click', regenerar); bar.appendChild(reg); }
      a.appendChild(bar);
    }
    function copiar(t) {
      if (w.navigator.clipboard && w.navigator.clipboard.writeText) return w.navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
      try { var x = el('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); var ok = document.execCommand('copy'); x.remove(); return Promise.resolve(ok); } catch (e) { return Promise.resolve(false); }
    }
    function quitarRegenerar() { [].forEach.call(log.querySelectorAll('.mi-reg'), function (b) { b.remove(); }); }

    /* ---- voz ---- */
    function finLectura() { if (!lectura) return; lectura.a.classList.remove('leyendo'); lectura.leer.textContent = '🔊 Escuchar'; lectura.leer.setAttribute('aria-pressed', 'false'); lectura.leer.setAttribute('aria-label', 'Escuchar esta respuesta en voz alta'); lectura.pausa.hidden = true; lectura.pausa.textContent = '⏸ Pausar'; lectura = null; }
    function leerMensaje(a, m, leerB, pausaB) {
      var v = Config.voz(); if (lectura) finLectura();
      lectura = { a: a, leer: leerB, pausa: pausaB };
      a.classList.add('leyendo'); leerB.textContent = '⏹ Detener'; leerB.setAttribute('aria-pressed', 'true'); leerB.setAttribute('aria-label', 'Detener la lectura'); pausaB.hidden = false;
      Voz.leer(hablado(m), { voz: v.voz, velocidad: v.velocidad, onFin: function () { if (lectura && lectura.a === a) finLectura(); }, onError: function () { if (lectura && lectura.a === a) finLectura(); anuncia('No se pudo leer en voz alta.'); } });
    }
    function alternarLectura(a, m, leerB, pausaB) { if (lectura && lectura.a === a) { Voz.parar(); if (lectura && lectura.a === a) finLectura(); } else leerMensaje(a, m, leerB, pausaB); }

    /* ---- respuestas ---- */
    function bienvenida() {
      var p = Config.activo(), a = el('article', 'mi-msg a'); a.appendChild(el('span', 'mi-vh', 'Asistente: '));
      var t = el('div', 'mi-txt'); t.appendChild(el('p', '', 'Hola, soy el asistente de DigiNOSIA. Puedo ayudarte a encontrar información sobre la experiencia, la formación, los proyectos y el blog de Sara.'));
      t.appendChild(el('p', '', p.proveedor === 'local' ? 'Ahora busco en el contenido de la web, sin IA. Puedes conectar un modelo (Ollama, Gemini y otros) y activar la lectura en voz alta desde «Ajustes».' : 'Ahora respondo con ' + p.nombre + (p.modelo ? ' (' + p.modelo + ')' : '') + '. Pregúntame lo que quieras.'));
      a.appendChild(t); log.appendChild(a);
    }
    function chipsMostrar(v) { chips.hidden = !v; }
    function respuestaLocal(q) {
      var n = norm(q);
      if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey)\b/.test(n) && n.length < 25) return Promise.resolve({ texto: '¡Hola! ¿Qué te gustaría saber sobre Sara, su formación, sus proyectos o su blog?' });
      if (/^(gracias|muchas gracias|vale gracias)\b/.test(n) && n.length < 30) return Promise.resolve({ texto: '¡De nada! Si necesitas algo más, aquí estoy.' });
      if (/\b(contact|escrib|correo|email|mail|hablemos)/.test(n)) return Promise.resolve({ texto: 'Puedes escribir a Sara desde la sección «Hablemos» de la portada.', tarjetas: [{ url: raiz + 'index.html#contactar', titulo: 'Hablemos · formulario de contacto', tag: 'Portada', frag: 'Elige el motivo (trabajo, ver CVs, colaboración) y envía tu mensaje.' }] });
      return Rag.cargar(base + 'data/indice.js').then(function () {
        var r = Rag.buscar(q), pag = Rag.paginas(r, 3), I = Rag.indice, tj = [];
        if (!pag.length && !r.cursos.length) return { texto: 'No he encontrado nada sobre eso en la web. Prueba con otras palabras (por ejemplo «CIE-10», «teleasistencia», «docencia» o «Power BI»).' };
        var texto = 'Esto es lo que he encontrado en la web:';
        if (r.cursos.length) {
          texto = 'He encontrado ' + r.cursos.length + (r.cursos.length === 1 ? ' curso' : ' cursos') + ' en el catálogo de formación' + (r.cursos.length > 5 ? ' (te muestro 5):' : ':');
          r.cursos.slice(0, 5).forEach(function (k) { tj.push({ url: raiz + 'index.html#catalogo', titulo: k[0], tag: k[3] || '', frag: k[1] + ' · ' + k[2] + ' · ' + k[4] }); });
          tj.push({ url: raiz + 'index.html#catalogo', titulo: 'Abrir el catálogo completo', tag: '', frag: 'Todos los cursos agrupados por temática, con buscador y filtro por año.' });
        }
        pag.forEach(function (x) { var p = I.paginas[x.c[0]]; tj.push({ url: raiz + p.u + (x.c[3] && p.k !== 'Blog' ? '#' + x.c[3] : ''), titulo: p.t, tag: p.k, frag: recorte(x.c[1], r.qt), qt: r.qt }); });
        return { texto: texto, tarjetas: tj };
      });
    }
    function historial(max) {
      var h = conv.filter(function (m) { return m.texto && !m.error && !m.sistema; }).map(function (m) { return { rol: m.rol, texto: m.texto }; });
      return max > 0 ? h.slice(-max) : [];
    }
    function añadir(m) { m._id = Date.now().toString(36); conv.push(m); Config.conversacionGuardar(conv.map(function (x) { var c = Object.assign({}, x); delete c.error; return c; })); }

    function mostrarError(e, q) {
      var a = el('article', 'mi-msg a mi-error'); a.setAttribute('role', 'alert'); a.appendChild(el('span', 'mi-vh', 'Aviso del asistente: '));
      var t = el('div', 'mi-txt'); t.appendChild(el('p', '', '⚠ ' + e.message)); if (e.ayuda) t.appendChild(el('p', 'mi-ayuda-e', e.ayuda)); a.appendChild(t);
      var bar = el('div', 'mi-acc'), r = btn('mi-ab', '↻ Reintentar', 'Reintentar la pregunta'), s = btn('mi-ab', '⚙ Abrir ajustes', 'Abrir los ajustes'), l = btn('mi-ab', '🔎 Buscar en la web sin IA', 'Buscar la pregunta en la web sin usar IA');
      r.addEventListener('click', function () { a.remove(); lanzar(q, true); }); s.addEventListener('click', verAjustes);
      l.addEventListener('click', function () { l.disabled = true; respuestaLocal(q).then(function (x) { mostrarRespuesta({ rol: 'assistant', texto: x.texto, tarjetas: x.tarjetas }, x.texto); }); });
      if (q) bar.appendChild(r); if (q && e.tipo !== 'config') bar.appendChild(l); bar.appendChild(s); a.appendChild(bar); log.appendChild(a); abajo(); anuncia(e.message);
    }
    /* Muestra una respuesta terminada: la guarda, la pinta y la lee en voz alta (si está activado) o la anuncia a los lectores de pantalla. */
    function mostrarRespuesta(m, anuncio) {
      añadir(m); quitarRegenerar(); var e = crearMsg(m, true); abajo();
      if (Config.voz().auto && Voz.disponible()) leerMensaje(e, m, e.querySelector('.mi-leer'), e.querySelector('.mi-pausa')); else anuncia(anuncio);
      return e;
    }
    function prepararIA(perfil) {
      ocupar(true);
      var a = el('article', 'mi-msg a'); a.setAttribute('aria-busy', 'true'); a.appendChild(el('span', 'mi-vh', 'Asistente: '));
      var t = el('div', 'mi-txt'), pt = el('p', '', 'Preparando la IA…'), barra = document.createElement('progress'); barra.max = 100; barra.setAttribute('aria-label', 'Progreso de preparación de la IA');
      t.appendChild(pt); t.appendChild(barra); a.appendChild(t); log.appendChild(a); abajo(); anuncia('Preparando la IA. La primera vez puede tardar unos minutos.');
      var ult = -1, fn = function (p) { var v = Math.round((p.progreso || 0) * 100); barra.value = v; pt.textContent = (p.texto || 'Preparando la IA') + ' (' + v + ' %)'; var tr = Math.floor(v / 25); if (tr !== ult) { ult = tr; anuncia('Preparando la IA: ' + v + ' %'); } };
      var p = perfil.proveedor === 'chrome' ? NS.MotorLocal.chromePreparar(fn) : NS.MotorLocal.cargar(perfil.modelo, { onProgreso: fn });
      return p.then(function () { a.remove(); var m = { rol: 'assistant', texto: 'Listo: la IA integrada ya funciona en tu equipo. Pregúntame lo que quieras sobre la web de Sara.', sistema: true }; mostrarRespuesta(m, m.texto); }, function (e) { a.remove(); mostrarError(e, ''); }).then(function () { ocupar(false); });
    }
    function ofertaIA() {
      if (Config.activo().proveedor !== 'local' || !NS.MotorLocal) return;
      try { if (w.localStorage.getItem('modeloia:v1:oferta') === 'no') return; } catch (e) { /* */ }
      Promise.all([NS.MotorLocal.soporte(), NS.MotorLocal.chromeDisponibilidad()]).then(function (r) {
        var cr = r[1], op = r[0].webgpu ? 'webllm' : (cr === 'available' || cr === 'downloadable' || cr === 'downloading') ? 'chrome' : null;
        if (!op || conv.length || log.querySelector('.mi-oferta') || Config.activo().proveedor !== 'local') return;
        var a = el('article', 'mi-msg a mi-oferta'); a.appendChild(el('span', 'mi-vh', 'Sugerencia del asistente: '));
        var t = el('div', 'mi-txt');
        t.appendChild(el('p', '', op === 'webllm' ? 'Tu equipo puede ejecutar una IA pequeña directamente en el navegador: sin instalar nada y sin enviar tus preguntas fuera. La primera vez hay que descargar el modelo (cientos de MB, se guarda en tu navegador).' : 'Tu Chrome incluye una IA integrada. Puedes usarla sin instalar nada; si es la primera vez, Chrome descargará su modelo.'));
        a.appendChild(t);
        var bar = el('div', 'mi-acc'), si = btn('mi-ab', op === 'webllm' ? 'Activar la IA integrada' : 'Activar la IA de Chrome', op === 'webllm' ? 'Activar la IA integrada en el navegador' : 'Activar la IA de Chrome, integrada en el navegador'), no = btn('mi-ab', 'Ahora no', 'Ahora no: no activar la IA integrada');
        si.addEventListener('click', function () { a.remove(); var p = Config.nuevo(op === 'webllm' ? 'integrada' : 'chrome'); estado(); prepararIA(p); });
        no.addEventListener('click', function () { try { w.localStorage.setItem('modeloia:v1:oferta', 'no'); } catch (e) { /* */ } a.remove(); anuncia('De acuerdo. Puedes activarla cuando quieras desde Ajustes.'); ta.focus(); });
        bar.appendChild(si); bar.appendChild(no); a.appendChild(bar); log.appendChild(a); abajo();
      });
    }
    function ocupar(v) { ocupado = v; bEnviar.textContent = v ? 'Detener' : 'Enviar'; bEnviar.setAttribute('aria-label', v ? 'Detener la respuesta' : 'Enviar la pregunta'); bEnviar.classList.toggle('detener', v); }

    function responderIA(q, perfil, repetir) {
      var rag = perfil.usarWeb ? Rag.cargar(base + 'data/indice.js').then(function () { return Rag.contexto(q, perfil.contexto); }) : Promise.resolve({ fragmentos: [] });
      return rag.then(function (c) {
        if (perfil.usarWeb && !c.fragmentos.length) return respuestaLocal(q).then(function (x) { mostrarRespuesta({ rol: 'assistant', texto: x.texto, tarjetas: x.tarjetas }, x.texto); });
        var contenido = c.fragmentos.length ? 'Contexto de la web:\n' + Rag.textoContexto(c.fragmentos) + '\n\nPregunta: ' + q : q;
        var msgs = historial(perfil.memoria); if (repetir && msgs.length && msgs[msgs.length - 1].rol === 'user') msgs.pop();
        if (msgs.length && msgs[msgs.length - 1].rol === 'user') msgs.pop(); // la pregunta actual ya viene con contexto
        msgs.push({ rol: 'user', texto: contenido });
        var sistema = perfil.prompt || (perfil.usarWeb ? Config.PROMPT : Config.PROMPT_LIBRE);
        var m = { rol: 'assistant', texto: '', fuentes: [] }, a = el('article', 'mi-msg a'); a.setAttribute('aria-busy', 'true'); a.appendChild(el('span', 'mi-vh', 'Asistente: '));
        var txt = el('div', 'mi-txt'), esc = el('p', 'mi-escribiendo', 'El asistente está escribiendo'); esc.appendChild(el('span', 'mi-puntos', '…')); txt.appendChild(esc); a.appendChild(txt); log.appendChild(a); abajo(); anuncia('El asistente está escribiendo.');
        ctl = new AbortController(); var pend = false, primero = true, barra = null, tramoAnunciado = -1;
        return Prov.chat({ perfil: perfil, clave: Config.clave(perfil.id), mensajes: msgs, sistema: sistema, senal: ctl.signal, onProgreso: function (p) {
          if (!primero) return;
          if (!barra) { esc.textContent = p.empaquetado ? 'Cargando la IA en tu equipo… ' : 'Preparando la IA (descarga única; se guarda en tu navegador)… '; barra = document.createElement('progress'); barra.max = 100; barra.setAttribute('aria-label', 'Progreso de preparación de la IA'); txt.appendChild(barra); }
          var v = Math.round((p.progreso || 0) * 100); barra.value = v; var tr = Math.floor(v / 25); if (tr !== tramoAnunciado) { tramoAnunciado = tr; anuncia('Preparando la IA: ' + v + ' %'); }
        }, onTexto: function (t) {
          m.texto = t; if (primero) { primero = false; txt.textContent = ''; }
          if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; var s = cerca(); pintar(txt, m.texto); if (s) abajo(); }); }
        } }).then(function (final) {
          m.texto = (final || m.texto || '').trim(); a.remove();
          if (!m.texto) { throw Prov.ErrorIA('formato', 'El modelo no ha devuelto ninguna respuesta.', 'Prueba con otra pregunta o con otro modelo.'); }
          var citadas = {}; (m.texto.match(/\[(\d{1,2})\]/g) || []).forEach(function (x) { citadas[parseInt(x.slice(1), 10)] = 1; });
          m.fuentes = c.fragmentos.filter(function (f) { return citadas[f.n]; }).concat(c.fragmentos.filter(function (f) { return !citadas[f.n]; })).map(function (f) { return { n: f.n, titulo: f.titulo, tipo: f.tipo, url: f.url }; });
          mostrarRespuesta(m, 'Respuesta del asistente: ' + m.texto.replace(/\[\d{1,2}\]/g, '').slice(0, 1500));
        }, function (e) {
          a.remove();
          if (e.tipo === 'cancelado') { if (m.texto.trim()) { m.texto = m.texto.trim() + '\n\n(Respuesta detenida)'; añadir(m); quitarRegenerar(); crearMsg(m, true); } anuncia('Respuesta detenida.'); return; }
          mostrarError(e, q);
        });
      });
    }

    function lanzar(q, repetir) {
      ocupar(true); ultimaPregunta = q; var perfil = Config.activo(); quitarRegenerar();
      var p;
      if (perfil.proveedor === 'local') p = respuestaLocal(q).then(function (x) { mostrarRespuesta({ rol: 'assistant', texto: x.texto, tarjetas: x.tarjetas }, x.texto + (x.tarjetas ? ' ' + x.tarjetas.length + ' resultados.' : '')); });
      else { var v = Prov.validar(perfil); p = v ? Promise.resolve(mostrarError(Prov.ErrorIA('config', v, 'Abre los ajustes para completar este perfil, o busca en la web sin IA.'), q)) : responderIA(q, perfil, repetir); }
      return p.catch(function (e) { mostrarError(e && e.name === 'ErrorIA' ? e : Prov.ErrorIA('servidor', 'Ha ocurrido un error inesperado.', 'Recarga la página e inténtalo de nuevo.'), q); }).then(function () { ocupar(false); ctl = null; });
    }
    function preguntar(q) {
      q = (q || '').trim(); if (!q || ocupado) return;
      if (lectura) { Voz.parar(); }
      var of = log.querySelector('.mi-oferta'); if (of) of.remove();
      var m = { rol: 'user', texto: q }; añadir(m); crearMsg(m, false); chipsMostrar(false); ta.value = ''; autoAlto(); abajo(); lanzar(q, false);
    }
    function regenerar() {
      if (ocupado) return; var i = conv.length - 1; if (i < 0 || conv[i].rol !== 'assistant') return; var q = ultimaPregunta || (conv[i - 1] && conv[i - 1].texto); if (!q) return;
      conv.pop(); log.lastChild && log.lastChild.remove(); Config.conversacionGuardar(conv); Voz.parar(); lanzar(q, true);
    }
    function reiniciar(avisar) {
      if (ctl) ctl.abort(); Voz.parar(); if (lectura) finLectura(); conv = []; Config.conversacionBorrar(); log.textContent = ''; bienvenida(); chipsMostrar(true); ocupar(false); ofertaIA(); if (avisar) anuncia('Nueva conversación.'); ta.focus();
    }

    /* ---- eventos ---- */
    SUG.forEach(function (s) { var b = btn('mi-chip', s); b.addEventListener('click', function () { preguntar(s); }); chips.appendChild(b); });
    function autoAlto() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; }
    var precarga = false; function precargar() { if (precarga) return; precarga = true; Rag.cargar(base + 'data/indice.js').catch(function () { precarga = false; }); }
    ta.addEventListener('input', function () { autoAlto(); precargar(); });
    chips.addEventListener('pointerenter', precargar, { once: true });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!ocupado) preguntar(ta.value); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (ocupado) { if (ctl) ctl.abort(); return; } preguntar(ta.value); });
    bNueva.addEventListener('click', function () { reiniciar(true); verChat(true); });
    log.addEventListener('click', function (e) {
      var c = e.target.closest('.mi-cita'); if (!c) return; var msg = c.closest('.mi-msg'), n = c.getAttribute('data-cita'); var li = msg && msg.querySelector('.mi-fuentes li[value="' + n + '"]');
      if (li) { var f = li.closest('.mi-fuentes'); f.hidden = false; var l = li.querySelector('a'); l.focus(); }
    });
    var micBase = '';
    bMic.addEventListener('click', function () {
      if (Voz.dictado.activo()) { Voz.dictado.parar(); return; }
      micBase = ta.value ? ta.value.trim() + ' ' : ''; bMic.setAttribute('aria-pressed', 'true'); bMic.classList.add('esc'); anuncia('Te escucho. Habla ahora.');
      Voz.dictado.iniciar({ onTexto: function (t) { ta.value = micBase + t; autoAlto(); }, onFin: function () { bMic.setAttribute('aria-pressed', 'false'); bMic.classList.remove('esc'); if (ta.value.trim()) anuncia('Dictado terminado. Revisa el texto y pulsa Enviar.'); ta.focus(); },
        onError: function (e) { var c = e && e.error, msg = c === 'not-allowed' || c === 'service-not-allowed' ? 'El navegador no tiene permiso para usar el micrófono.' : c === 'no-speech' ? 'No he oído nada. Inténtalo de nuevo.' : c === 'network' ? 'El reconocimiento de voz necesita conexión a internet.' : 'No se pudo usar el dictado por voz.'; anuncia(msg); nota.textContent = msg; } });
    });
    function verAjustes() { vChat.hidden = true; vAj.hidden = false; bAjustes.setAttribute('aria-label', 'Volver al chat'); bAjustes.textContent = '💬'; bAjustes.title = 'Volver al chat'; aj.refrescar(); aj.foco(); }
    function verChat(sinFoco) { vAj.hidden = true; vChat.hidden = false; bAjustes.setAttribute('aria-label', 'Abrir ajustes del asistente'); bAjustes.textContent = '⚙'; bAjustes.title = 'Ajustes'; estado(); if (sinFoco !== true) ta.focus(); }
    bAjustes.addEventListener('click', function () { if (vAj.hidden) verAjustes(); else verChat(); });
    estadoBtn.addEventListener('click', verAjustes);
    bMax.addEventListener('click', function () { var v = panel.classList.toggle('mi-max'); bMax.setAttribute('aria-pressed', v ? 'true' : 'false'); bMax.setAttribute('aria-label', v ? 'Reducir el chat' : 'Ampliar el chat'); bMax.title = v ? 'Reducir' : 'Ampliar'; });
    function abrir(v) {
      if (pagina) return; panel.hidden = !v; if (o.fab) o.fab.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) { verChat(true); ta.focus(); abajo(); } else { Voz.parar(); if (o.fab) o.fab.focus(); }
    }
    bCerrar.addEventListener('click', function () { abrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pagina && !panel.hidden && panel.contains(document.activeElement)) { e.stopPropagation(); abrir(false); } });
    w.addEventListener('pagehide', function () { Voz.parar(); });

    /* ---- arranque ---- */
    estado(); aplicarUI();
    if (conv.length) { conv.forEach(function (m, i) { crearMsg(m, i === conv.length - 1 && m.rol === 'assistant'); ultimaPregunta = m.rol === 'user' ? m.texto : ultimaPregunta; }); chipsMostrar(false); } else { bienvenida(); chipsMostrar(true); ofertaIA(); }
    abajo();
    var api = { abrir: abrir, preguntar: preguntar, panel: panel };
    NS.api = api; return api;
  }
  NS.Chat = { montar: montar };
})(typeof window !== 'undefined' ? window : globalThis);
