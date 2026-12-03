/* modelo-ia · pantalla de ajustes: perfiles de configuración, motor, respuestas, voz y presentación. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {}), Config = NS.Config, Prov = NS.Proveedores, Voz = NS.Voz;
  var URL_DEF = { ollama: 'http://localhost:11434', openai: '', gemini: 'https://generativelanguage.googleapis.com' };
  var HTML = '' +
    '<div class="mi-aj-cab"><h3 id="mi-aj-t" tabindex="-1">Ajustes del asistente</h3><button type="button" class="mi-btn mi-btn--p" data-a="volver">← Volver al chat</button></div>' +
    '<fieldset><legend>Perfil de configuración</legend>' +
    '<p class="mi-ayuda">Un perfil guarda un motor, un modelo y sus opciones. Puedes tener varios (por ejemplo, uno con Ollama y otro con Gemini) y cambiar entre ellos.</p>' +
    '<label for="mi-perfil">Perfil activo</label><select id="mi-perfil"></select>' +
    '<div class="mi-fila"><button type="button" class="mi-btn" data-a="nuevo">Nuevo…</button><button type="button" class="mi-btn" data-a="duplicar">Duplicar</button><button type="button" class="mi-btn" data-a="eliminar">Eliminar</button><button type="button" class="mi-btn" data-a="exportar">Exportar</button><button type="button" class="mi-btn" data-a="importar">Importar…</button><input type="file" id="mi-imp" accept="application/json,.json" hidden></div>' +
    '<div id="mi-nuevo" class="mi-caja" hidden><label for="mi-n-plantilla">Crear a partir de la plantilla</label><select id="mi-n-plantilla"></select><label for="mi-n-nombre">Nombre del perfil nuevo</label><input id="mi-n-nombre" maxlength="80" autocomplete="off"><div class="mi-fila"><button type="button" class="mi-btn mi-btn--p" data-a="crear">Crear perfil</button><button type="button" class="mi-btn" data-a="cancelar-nuevo">Cancelar</button></div></div>' +
    '<label for="mi-nombre">Nombre de este perfil</label><input id="mi-nombre" maxlength="80" autocomplete="off">' +
    '<p id="mi-aj-estado" role="status" class="mi-ayuda"></p></fieldset>' +
    '<fieldset><legend>Motor de IA</legend>' +
    '<label for="mi-prov">Motor</label><select id="mi-prov"><option value="local">Búsqueda en la web (sin IA, no necesita nada)</option><option value="webllm">IA integrada en el navegador (sin instalar nada)</option><option value="chrome">IA integrada de Chrome (Gemini Nano)</option><option value="ollama">Ollama (en este ordenador)</option><option value="openai">Compatible con OpenAI: LM Studio, llama.cpp, OpenRouter, Antigravity u otros</option><option value="gemini">Google Gemini (clave API propia)</option></select>' +
    '<p id="mi-prov-nota" class="mi-ayuda"></p>' +
    '<div data-solo="wl"><p id="mi-wl-sop" class="mi-ayuda" role="status"></p><label for="mi-wl-modelo">Modelo</label><select id="mi-wl-modelo"></select><p id="mi-wl-info" class="mi-ayuda"></p>' +
    '<div class="mi-fila"><button type="button" class="mi-btn" data-a="wl-comprobar">Comprobar compatibilidad</button><button type="button" class="mi-btn mi-btn--p" data-a="wl-preparar">Descargar y preparar ahora</button><button type="button" class="mi-btn" data-a="wl-borrar">Borrar del navegador</button></div>' +
    '<label for="mi-wl-prog" id="mi-wl-prog-l" hidden>Progreso de la preparación</label><progress id="mi-wl-prog" max="100" value="0" hidden></progress><div id="mi-wl-estado" role="status" class="mi-prueba"></div></div>' +
    '<div data-solo="cr"><p id="mi-cr-sop" class="mi-ayuda" role="status"></p><div class="mi-fila"><button type="button" class="mi-btn" data-a="cr-comprobar">Comprobar disponibilidad</button><button type="button" class="mi-btn mi-btn--p" data-a="cr-preparar">Preparar la IA de Chrome</button></div><div id="mi-cr-estado" role="status" class="mi-prueba"></div></div>' +
    '<div data-solo="srv"><label for="mi-url">Dirección del servidor</label><input id="mi-url" type="url" autocomplete="off" spellcheck="false">' +
    '<div data-solo="clave"><label for="mi-clave">Clave API</label><input id="mi-clave" type="password" autocomplete="off" spellcheck="false"><label class="mi-chk"><input type="checkbox" id="mi-recordar"> Recordar la clave en este navegador (si no, se olvida al cerrar la pestaña)</label><button type="button" class="mi-btn" data-a="quitar-clave">Quitar la clave</button></div>' +
    '<label for="mi-modelo">Modelo</label><input id="mi-modelo" list="mi-modelos" autocomplete="off" spellcheck="false"><datalist id="mi-modelos"></datalist>' +
    '<div class="mi-fila"><button type="button" class="mi-btn" data-a="detectar">Detectar modelos</button><button type="button" class="mi-btn" data-a="probar">Probar conexión</button></div>' +
    '<div id="mi-prueba" role="status" class="mi-prueba"></div>' +
    '</div><div data-solo="temp"><label for="mi-temp">Creatividad (temperatura): <output id="mi-temp-v"></output></label><input id="mi-temp" type="range" min="0" max="1.5" step="0.1"></div></fieldset>' +
    '<fieldset><legend>Respuestas</legend>' +
    '<label class="mi-chk"><input type="checkbox" id="mi-web"> Basar las respuestas en el contenido de esta web (recomendado)</label>' +
    '<label for="mi-ctx">Fragmentos de la web que se envían al modelo</label><input id="mi-ctx" type="number" min="1" max="8">' +
    '<label for="mi-mem">Mensajes anteriores que recuerda el asistente</label><input id="mi-mem" type="number" min="0" max="20">' +
    '<div data-solo="ia"><label for="mi-prompt">Instrucciones para el modelo</label><textarea id="mi-prompt" rows="6"></textarea><button type="button" class="mi-btn" data-a="prompt-def">Restaurar instrucciones</button></div></fieldset>' +
    '<fieldset id="mi-f-voz"><legend>Lectura en voz alta</legend>' +
    '<p id="mi-voz-no" class="mi-ayuda" hidden>Este navegador no permite leer en voz alta.</p>' +
    '<label class="mi-chk"><input type="checkbox" id="mi-auto"> Leer cada respuesta automáticamente</label>' +
    '<p class="mi-ayuda">Si usas un lector de pantalla (NVDA, JAWS, VoiceOver…), desactiva la lectura automática para que no se solapen.</p>' +
    '<label for="mi-voz">Voz</label><select id="mi-voz"></select>' +
    '<label for="mi-vel">Velocidad: <output id="mi-vel-v"></output></label><input id="mi-vel" type="range" min="0.6" max="1.6" step="0.1">' +
    '<div class="mi-fila"><button type="button" class="mi-btn" data-a="probar-voz">Probar la voz</button></div></fieldset>' +
    '<fieldset><legend>Presentación</legend>' +
    '<div class="mi-fila" role="group" aria-label="Tamaño del texto del chat"><button type="button" class="mi-btn" data-a="a-menos" aria-label="Reducir el tamaño del texto del chat">A−</button><output id="mi-tam-v" aria-live="polite"></output><button type="button" class="mi-btn" data-a="a-mas" aria-label="Aumentar el tamaño del texto del chat">A+</button></div>' +
    '<label class="mi-chk"><input type="checkbox" id="mi-fuentes"> Mostrar las fuentes bajo cada respuesta</label></fieldset>' +
    '<fieldset><legend>Privacidad</legend><p class="mi-ayuda">Los perfiles y preferencias se guardan solo en este navegador. La conversación se guarda únicamente en esta pestaña. Con el motor «Búsqueda en la web» no sale nada de tu equipo. Con un motor de IA, tus preguntas y los fragmentos de la web que se usan como contexto se envían a ese motor: a tu propio ordenador si es Ollama, LM Studio o llama.cpp, o al proveedor que elijas si es en la nube.</p>' +
    '<button type="button" class="mi-btn mi-btn--peligro" data-a="borrar-todo">Borrar todos los datos del asistente</button></fieldset>' +
    '<div class="mi-fila"><button type="button" class="mi-btn mi-btn--p" data-a="volver">← Volver al chat</button></div>';

  function crear(o) {
    var cont = document.createElement('div'); cont.className = 'mi-aj'; cont.innerHTML = HTML; // HTML estático propio, sin datos de la persona
    var $ = function (s) { return cont.querySelector(s); };
    var perfil = null, estado = $('#mi-aj-estado'), prueba = $('#mi-prueba');
    function say(t) { estado.textContent = t; }
    function mostrarSolo() {
      var pv = perfil.proveedor, ia = pv !== 'local', srv = ['ollama', 'openai', 'gemini'].indexOf(pv) > -1;
      [].forEach.call(cont.querySelectorAll('[data-solo="ia"]'), function (e) { e.hidden = !ia; });
      [].forEach.call(cont.querySelectorAll('[data-solo="srv"]'), function (e) { e.hidden = !srv; });
      [].forEach.call(cont.querySelectorAll('[data-solo="temp"]'), function (e) { e.hidden = !(srv || pv === 'webllm'); });
      [].forEach.call(cont.querySelectorAll('[data-solo="wl"]'), function (e) { e.hidden = pv !== 'webllm'; });
      [].forEach.call(cont.querySelectorAll('[data-solo="cr"]'), function (e) { e.hidden = pv !== 'chrome'; });
      if (pv === 'webllm') wlRefrescar(); if (pv === 'chrome') crRefrescar();
      [].forEach.call(cont.querySelectorAll('[data-solo="clave"]'), function (e) { e.hidden = !Prov.usaClave(perfil.proveedor); });
      var n = $('#mi-prov-nota'); n.textContent = perfil.nota || ''; n.hidden = !perfil.nota;
      $('#mi-url').placeholder = perfil.proveedor === 'ollama' ? 'http://localhost:11434' : perfil.proveedor === 'gemini' ? 'https://generativelanguage.googleapis.com' : 'http://localhost:1234/v1';
      $('#mi-prompt').placeholder = (perfil.usarWeb ? Config.PROMPT : Config.PROMPT_LIBRE);
    }
    function rellenar() {
      perfil = Config.activo();
      var sel = $('#mi-perfil'); sel.textContent = '';
      Config.perfiles().forEach(function (p) { var op = document.createElement('option'); op.value = p.id; op.textContent = p.nombre; if (p.id === perfil.id) op.selected = true; sel.appendChild(op); });
      $('#mi-nombre').value = perfil.nombre; $('#mi-prov').value = perfil.proveedor; $('#mi-url').value = perfil.url; $('#mi-modelo').value = perfil.modelo;
      $('#mi-temp').value = perfil.temperatura; $('#mi-temp-v').textContent = perfil.temperatura.toFixed(1);
      $('#mi-web').checked = perfil.usarWeb; $('#mi-ctx').value = perfil.contexto; $('#mi-mem').value = perfil.memoria; $('#mi-prompt').value = perfil.prompt;
      $('#mi-recordar').checked = perfil.recordarClave; $('#mi-clave').value = ''; $('#mi-clave').placeholder = Config.clave(perfil.id) ? '•••••••• (guardada)' : 'Pega aquí tu clave';
      var v = Config.voz(); $('#mi-auto').checked = v.auto; $('#mi-vel').value = v.velocidad; $('#mi-vel-v').textContent = v.velocidad.toFixed(1) + '×';
      var u = Config.ui(); $('#mi-tam-v').textContent = u.tamano + ' %'; $('#mi-fuentes').checked = u.fuentes;
      prueba.textContent = ''; prueba.className = 'mi-prueba'; mostrarSolo(); vocesRellenar();
    }
    function vocesRellenar() {
      var f = $('#mi-f-voz'), ok = Voz.disponible(); $('#mi-voz-no').hidden = ok;
      [].forEach.call(f.querySelectorAll('input,select,button'), function (e) { e.disabled = !ok; });
      var s = $('#mi-voz'); s.textContent = ''; var def = document.createElement('option'); def.value = ''; def.textContent = 'Automática (español)'; s.appendChild(def);
      Voz.voces().forEach(function (x) { var op = document.createElement('option'); op.value = x.name; op.textContent = x.name + ' (' + x.lang + ')'; s.appendChild(op); });
      s.value = Config.voz().voz; if (s.value !== Config.voz().voz) s.value = '';
    }
    /* ---------- IA integrada (WebLLM) y de Chrome ---------- */
    var ML = function () { return NS.MotorLocal; };
    function mb(n) { return n >= 1024 ? (n / 1024).toFixed(1).replace('.', ',') + ' GB' : n + ' MB'; }
    function wlEstadoMsg(ok, msg, ayuda) { var e = $('#mi-wl-estado'); e.className = 'mi-prueba ' + (ok ? 'ok' : 'mal'); e.textContent = ''; var p = document.createElement('p'); p.textContent = (ok ? '✓ ' : '✗ ') + msg; e.appendChild(p); if (ayuda) { var a = document.createElement('p'); a.textContent = ayuda; e.appendChild(a); } }
    function wlRefrescar() {
      var sel = $('#mi-wl-modelo'), sop = $('#mi-wl-sop'), info = $('#mi-wl-info'); sop.textContent = 'Comprobando compatibilidad…';
      Promise.all([ML().catalogo(), ML().soporte()]).then(function (r) {
        var c = r[0], s = r[1];
        sop.textContent = s.webgpu ? '✓ Este equipo puede ejecutar la IA integrada (WebGPU' + (s.f16 ? ' con f16' : ', sin f16') + (s.gpu ? ' · ' + s.gpu : '') + ').' : '✗ ' + s.razon;
        sel.textContent = ''; c.modelos.forEach(function (m) {
          var v = (s.f16 && m.variantes.f16) ? m.variantes.f16 : m.variantes.f32, op = document.createElement('option'); op.value = m.id;
          op.textContent = m.nombre + (v ? ' (≈' + mb(v.vramMB) + ' de memoria gráfica)' : ' (no compatible con este equipo)') + (m.recomendado ? ' · recomendado' : ''); op.disabled = !v; sel.appendChild(op);
        });
        var actual = perfil.modelo; var ok = c.modelos.some(function (m) { return m.id === actual && !sel.querySelector('option[value="' + actual + '"]').disabled; });
        sel.value = ok ? actual : (c.modelos.filter(function (m) { return m.recomendado; })[0] || c.modelos[0]).id; if (!ok && perfil.modelo !== sel.value) guardar();
        return wlInfo();
      }).catch(function (e) { sop.textContent = '✗ ' + e.message; info.textContent = e.ayuda || ''; });
    }
    function wlInfo() {
      var info = $('#mi-wl-info'), id = $('#mi-wl-modelo').value; if (!id) return;
      ML().estadoCache(id).then(function (e) {
        var m = ML()._catalogo.modelos.filter(function (x) { return x.id === id; })[0];
        info.textContent = (m ? m.nota + ' ' : '') + (e.empaquetado ? 'Modelo empaquetado en esta web: se carga desde aquí.' : e.enCache ? 'Modelo ya descargado en este navegador.' : 'Todavía no está descargado: la primera vez se descargará (cientos de MB) y quedará guardado en tu navegador.');
      }).catch(function () { /* sin información */ });
    }
    function crRefrescar() {
      var sop = $('#mi-cr-sop'); sop.textContent = 'Comprobando…';
      ML().chromeDisponibilidad().then(function (d) { sop.textContent = d === 'available' ? '✓ La IA integrada de Chrome está lista.' : d === 'downloadable' || d === 'downloading' ? '○ Disponible: Chrome tiene que descargar su modelo la primera vez.' : '✗ No está disponible en este navegador o equipo (necesitas Chrome reciente de escritorio).'; });
    }
    function progreso(p) { var b = $('#mi-wl-prog'); b.hidden = false; $('#mi-wl-prog-l').hidden = false; b.value = Math.round((p.progreso || 0) * 100); $('#mi-wl-estado').className = 'mi-prueba'; $('#mi-wl-estado').textContent = (p.texto || 'Preparando…') + ' (' + b.value + ' %)'; }
    function guardar() {
      var p = Object.assign({}, perfil, {
        nombre: $('#mi-nombre').value.trim() || 'Perfil sin nombre', proveedor: $('#mi-prov').value, url: $('#mi-url').value, modelo: ($('#mi-prov').value === 'webllm' ? $('#mi-wl-modelo').value : $('#mi-modelo').value),
        temperatura: parseFloat($('#mi-temp').value), usarWeb: $('#mi-web').checked, contexto: $('#mi-ctx').value, memoria: $('#mi-mem').value, prompt: $('#mi-prompt').value, recordarClave: $('#mi-recordar').checked
      });
      perfil = Config.guardar(p); mostrarSolo(); if (o.alCambiar) o.alCambiar();
      var opt = $('#mi-perfil').querySelector('option[value="' + perfil.id + '"]'); if (opt) opt.textContent = perfil.nombre;
    }
    function claveCambio() { var v = $('#mi-clave').value.trim() || Config.clave(perfil.id); Config.claveGuardar(perfil.id, v, $('#mi-recordar').checked); $('#mi-clave').value = ''; $('#mi-clave').placeholder = v ? '•••••••• (guardada)' : 'Pega aquí tu clave'; }
    function claveActual() { return $('#mi-clave').value.trim() || Config.clave(perfil.id); }
    function resultado(ok, msg, ayuda) { prueba.className = 'mi-prueba ' + (ok ? 'ok' : 'mal'); prueba.textContent = ''; var p = document.createElement('p'); p.textContent = (ok ? '✓ ' : '✗ ') + msg; prueba.appendChild(p); if (ayuda) { var a = document.createElement('p'); a.textContent = ayuda; prueba.appendChild(a); } }

    $('#mi-wl-modelo').addEventListener('change', function () { guardar(); wlInfo(); });
    ['#mi-nombre', '#mi-url', '#mi-modelo', '#mi-ctx', '#mi-mem', '#mi-prompt'].forEach(function (s) { $(s).addEventListener('change', guardar); });
    $('#mi-web').addEventListener('change', guardar);
    $('#mi-temp').addEventListener('input', function () { $('#mi-temp-v').textContent = parseFloat(this.value).toFixed(1); });
    $('#mi-temp').addEventListener('change', guardar);
    $('#mi-prov').addEventListener('change', function () {
      var nuevo = this.value, p = Object.assign({}, perfil, { proveedor: nuevo });
      if (!perfil.url || Object.keys(URL_DEF).some(function (k) { return URL_DEF[k] === perfil.url; })) p.url = URL_DEF[nuevo] || ''; p.modelo = '';
      if ((nuevo === 'webllm' || nuevo === 'chrome') && perfil.contexto >= 4) { p.contexto = 3; p.memoria = Math.min(p.memoria, 4); } // ventanas de contexto pequeñas
      Config.guardar(p); rellenar(); if (o.alCambiar) o.alCambiar();
    });
    $('#mi-recordar').addEventListener('change', claveCambio); $('#mi-clave').addEventListener('change', claveCambio);
    $('#mi-perfil').addEventListener('change', function () { Config.activar(this.value); rellenar(); if (o.alCambiar) o.alCambiar(true); say('Perfil activo: ' + Config.activo().nombre + '.'); });
    $('#mi-auto').addEventListener('change', function () { var v = Config.voz(); v.auto = this.checked; Config.vozGuardar(v); });
    $('#mi-voz').addEventListener('change', function () { var v = Config.voz(); v.voz = this.value; Config.vozGuardar(v); });
    $('#mi-vel').addEventListener('input', function () { $('#mi-vel-v').textContent = parseFloat(this.value).toFixed(1) + '×'; });
    $('#mi-vel').addEventListener('change', function () { var v = Config.voz(); v.velocidad = parseFloat(this.value); Config.vozGuardar(v); });
    $('#mi-fuentes').addEventListener('change', function () { var u = Config.ui(); u.fuentes = this.checked; Config.uiGuardar(u); if (o.alUI) o.alUI(); });

    cont.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'volver') { if (o.volver) o.volver(); }
      else if (a === 'nuevo') {
        var s = $('#mi-n-plantilla'); s.textContent = ''; Config.presets().forEach(function (p) { var op = document.createElement('option'); op.value = p.id; op.textContent = p.nombre; s.appendChild(op); });
        $('#mi-nuevo').hidden = false; $('#mi-n-nombre').value = ''; s.focus();
      } else if (a === 'cancelar-nuevo') { $('#mi-nuevo').hidden = true; }
      else if (a === 'crear') { var np = Config.nuevo($('#mi-n-plantilla').value, $('#mi-n-nombre').value.trim()); $('#mi-nuevo').hidden = true; rellenar(); if (o.alCambiar) o.alCambiar(true); say('Perfil «' + np.nombre + '» creado y activado.'); $('#mi-nombre').focus(); }
      else if (a === 'duplicar') { var d = Config.duplicar(perfil.id); rellenar(); if (o.alCambiar) o.alCambiar(true); say('Perfil duplicado: «' + (d && d.nombre) + '».'); }
      else if (a === 'eliminar') {
        if (Config.perfiles().length < 2) return say('Debe quedar al menos un perfil.');
        if (!w.confirm('¿Eliminar el perfil «' + perfil.nombre + '»?')) return; var nom = perfil.nombre; Config.eliminar(perfil.id); rellenar(); if (o.alCambiar) o.alCambiar(true); say('Perfil «' + nom + '» eliminado.');
      } else if (a === 'exportar') {
        var blob = new Blob([Config.exportar()], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'perfiles-diginosia-ia.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); say('Perfiles exportados (sin claves).');
      } else if (a === 'importar') { $('#mi-imp').click(); }
      else if (a === 'quitar-clave') { Config.claveBorrar(perfil.id); $('#mi-clave').value = ''; $('#mi-clave').placeholder = 'Pega aquí tu clave'; say('Clave eliminada.'); }
      else if (a === 'prompt-def') { $('#mi-prompt').value = ''; guardar(); say('Instrucciones restauradas.'); }
      else if (a === 'wl-comprobar') { wlRefrescar(); }
      else if (a === 'wl-preparar') {
        guardar(); b.disabled = true; wlEstadoMsg(true, 'Preparando el modelo…'); ML().cargar(perfil.modelo, { onProgreso: progreso }).then(function (r) { $('#mi-wl-prog').hidden = true; $('#mi-wl-prog-l').hidden = true; wlEstadoMsg(true, 'Modelo «' + r.sel.modelo.nombre + '» listo en este equipo.'); wlInfo(); }, function (e) { $('#mi-wl-prog').hidden = true; wlEstadoMsg(false, e.message, e.ayuda); }).then(function () { b.disabled = false; });
      } else if (a === 'wl-borrar') {
        if (!w.confirm('¿Borrar el modelo descargado de este navegador? Tendrás que descargarlo otra vez para usarlo.')) return; ML().borrar(perfil.modelo).then(function () { wlEstadoMsg(true, 'Modelo borrado de este navegador.'); wlInfo(); }, function (e) { wlEstadoMsg(false, e.message, e.ayuda); });
      } else if (a === 'cr-comprobar') { crRefrescar(); }
      else if (a === 'cr-preparar') {
        b.disabled = true; var est = $('#mi-cr-estado'); est.className = 'mi-prueba'; est.textContent = 'Preparando…';
        ML().chromePreparar(function (p) { est.textContent = (p.texto || 'Preparando') + ' (' + Math.round((p.progreso || 0) * 100) + ' %)'; }).then(function () { est.className = 'mi-prueba ok'; est.textContent = '✓ La IA de Chrome está lista.'; crRefrescar(); }, function (e) { est.className = 'mi-prueba mal'; est.textContent = '✗ ' + e.message + ' ' + (e.ayuda || ''); }).then(function () { b.disabled = false; });
      }
      else if (a === 'detectar' || a === 'probar') {
        guardar(); prueba.className = 'mi-prueba'; prueba.textContent = 'Conectando…'; b.disabled = true;
        Prov.probar(perfil, claveActual()).then(function (r) {
          resultado(r.ok, r.mensaje, r.ayuda);
          if (r.ok && r.modelos.length) {
            var dl = $('#mi-modelos'); dl.textContent = ''; r.modelos.forEach(function (m) { var op = document.createElement('option'); op.value = m; dl.appendChild(op); });
            if (!$('#mi-modelo').value) { $('#mi-modelo').value = r.modelos[0]; guardar(); prueba.firstChild.textContent += ' Modelo elegido: ' + r.modelos[0] + '.'; }
          }
        }).then(function () { b.disabled = false; });
      } else if (a === 'probar-voz') { Voz.leer('Hola, soy el asistente de DigiNOSIA. Así sueno al leer las respuestas.', { voz: Config.voz().voz, velocidad: Config.voz().velocidad }); }
      else if (a === 'a-menos' || a === 'a-mas') { var u = Config.ui(); u.tamano = u.tamano + (a === 'a-mas' ? 10 : -10); Config.uiGuardar(u); $('#mi-tam-v').textContent = Config.ui().tamano + ' %'; if (o.alUI) o.alUI(); }
      else if (a === 'borrar-todo') { if (!w.confirm('Se borrarán los perfiles, las claves, las preferencias y la conversación de este asistente. ¿Continuar?')) return; Voz.parar(); Config.borrarTodo(); rellenar(); if (o.alCambiar) o.alCambiar(true); if (o.alUI) o.alUI(); if (o.alBorrar) o.alBorrar(); say('Todos los datos del asistente se han borrado.'); }
    });
    $('#mi-imp').addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () { try { var n = Config.importar(String(r.result)); rellenar(); if (o.alCambiar) o.alCambiar(true); say(n + (n === 1 ? ' perfil importado.' : ' perfiles importados.') + ' Las claves no se importan: escríbelas de nuevo.'); } catch (e) { say(e.message); } };
      r.readAsText(f); this.value = '';
    });
    Voz.alCambiarVoces(vocesRellenar);
    rellenar();
    return { el: cont, refrescar: rellenar, foco: function () { var h = $('#mi-aj-t'); h.focus(); } };
  }
  NS.Ajustes = { crear: crear };
})(typeof window !== 'undefined' ? window : globalThis);
