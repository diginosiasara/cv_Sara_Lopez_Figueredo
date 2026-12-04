/* modelo-ia · lanzador: en cada página solo crea el botón del avatar; el resto se descarga al abrir el asistente. */
(function () {
  'use strict';
  if (window.__modeloIALanzador) return; window.__modeloIALanzador = true;
  var me = document.currentScript, base = new URL('../', me.src).href, raiz = new URL('../', base).href;
  var modo = me.getAttribute('data-modo') || 'widget';
  var ORDEN = ['config/presets.js', 'js/config.js', 'js/markdown.js', 'js/voz.js', 'js/rag.js', 'js/proveedores.js', 'js/motor-local.js', 'js/ajustes.js', 'js/chat.js'];
  var cargado = null, api = null, fab = null;

  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = base + src; s.onload = ok; s.onerror = function () { ko(new Error('No se pudo cargar ' + src)); }; document.head.appendChild(s); }); }
  function cargar() {
    if (cargado) return cargado;
    cargado = ORDEN.reduce(function (p, s) { return p.then(function () { return script(s); }); }, Promise.resolve()).catch(function (e) { cargado = null; throw e; });
    return cargado;
  }
  function montar(host) { if (!api) api = window.ModeloIA.Chat.montar({ modo: modo, base: base, raiz: raiz, fab: fab, host: host }); return api; }

  function widget() {
    var cont = document.createElement('div'); cont.className = 'mi-fab-root';
    fab = document.createElement('button'); fab.type = 'button'; fab.className = 'mi-fab'; fab.id = 'mi-fab';
    fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'mi-panel'); fab.setAttribute('aria-haspopup', 'dialog');
    fab.setAttribute('aria-label', 'Abrir el asistente de DigiNOSIA'); fab.title = 'Asistente de DigiNOSIA';
    var img = document.createElement('img'); img.src = base + 'data/avatar.webp'; img.alt = ''; img.width = 58; img.height = 58; fab.appendChild(img); cont.appendChild(fab); document.body.appendChild(cont);
    function abrirCerrar(forzar) {
      fab.setAttribute('aria-busy', 'true');
      cargar().then(function () {
        fab.removeAttribute('aria-busy'); var a = montar(); var abierto = !a.panel.hidden; a.abrir(forzar == null ? !abierto : forzar);
      }, function () { fab.removeAttribute('aria-busy'); fab.title = 'No se pudo cargar el asistente. Recarga la página.'; fab.setAttribute('aria-label', 'No se pudo cargar el asistente. Recarga la página e inténtalo de nuevo.'); });
    }
    fab.addEventListener('click', function () { abrirCerrar(); });
    ['pointerenter', 'focus'].forEach(function (ev) { fab.addEventListener(ev, function () { cargar().catch(function () {}); }, { once: true }); });
    function porHash() { if (location.hash === '#asistente') abrirCerrar(true); }
    porHash(); window.addEventListener('hashchange', porHash);
  }
  function pagina() { var host = document.getElementById('mi-pagina'); if (!host) return; cargar().then(function () { montar(host); }, function () { host.textContent = 'No se pudo cargar el asistente. Recarga la página.'; }); }
  function init() { if (modo === 'pagina') pagina(); else widget(); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
