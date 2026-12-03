/* modelo-ia · búsqueda en el contenido de la web (índice generado por scripts/construir_indice.py) y contexto para el modelo. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {});
  var STOP = 'a al algo algun alguna algunos como con cual cuales cuando de del desde donde el ella ellas ello ellos en entre era es esta estan este esto estos fue ha han hay la las le les lo los me mi mis mas muy no nos nuestra nuestro o os para pero por que quien quienes se ser si sin sobre su sus te tiene tienen todo todos tu tus un una unas uno unos y ya yo dime quiero puedo puedes hablame cuentame sara'.split(' ');
  var stopSet = {}; STOP.forEach(function (x) { stopSet[x] = 1; });
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function stem(x) {
    if (x.length > 5) x = x.replace(/(amientos|imientos|amiento|imiento|aciones|ciones|acion|cion|idades|idad|mente|ables|able|ando|iendo|adas|ados|ada|ado|idas|idos|ida|ido)$/, '');
    if (x.length > 4) x = x.replace(/(es|s)$/, '');
    return x;
  }
  function tokens(t) { return norm(t).split(/[^a-z0-9ñ+#.]+/).map(function (x) { return x.replace(/^[.]+|[.]+$/g, ''); }).filter(function (x) { return x && x.length > 1 && !stopSet[x]; }).map(stem); }
  var GENERICAS = tokens('curso cursos formacion formaciones certificado certificados hora horas titulo titulos');

  /* Áreas por página de tema del blog (misma tabla que AREA_TEMA en scripts/construir_indice.py). */
  var AREA_TEMA = { 'arquitectura-de-software': 'desarrollo', 'embeddings-y-pln': 'desarrollo', 'ia-local': 'desarrollo', 'codificacion-cie-10-es': 'sanidad', 'documentacion-sanitaria': 'sanidad', 'salud-y-organizacion': 'sanidad', 'sistemas-de-informacion-sanitaria': 'sanidad', 'formacion-profesional': 'docencia', 'trayectoria-docente': 'docencia', 'teleasistencia': 'social' };
  var BONUS_AREA = 1.3; /* prioriza, no filtra: el conocimiento de las demás áreas sigue disponible */

  var Rag = {
    tokens: tokens, norm: norm, indice: null, base: '', ruta: '',
    /* Áreas de la página actual (Rag.ruta = location.pathname): por la entrada del índice o por la página de tema del blog. */
    areasActuales: function (I) {
      if (I._areas) return I._areas; var r = Rag.ruta || '', out = [], m = r.match(/\/blog\/tema\/([a-z0-9-]+)\/?/);
      if (m) { if (AREA_TEMA[m[1]]) out = [AREA_TEMA[m[1]]]; }
      else I.paginas.forEach(function (p) { if (p.u && p.a && (r.slice(-p.u.length) === p.u || r.slice(-p.u.length - 'index.html'.length) === p.u + 'index.html')) out = out.concat(p.a); });
      out = out.filter(function (x) { return x !== 'global' && x !== 'creativo'; }); I._areas = out; return out;
    },
    preparar: function (I) {
      var df = {};
      I.chunks.forEach(function (c) {
        var p = I.paginas[c[0]]; c.tk = tokens(c[1]); c.tt = tokens(c[2] + ' ' + p.t); c.set = {};
        c.tk.forEach(function (x) { c.set[x] = (c.set[x] || 0) + 1; });
        Object.keys(c.set).forEach(function (x) { df[x] = (df[x] || 0) + 1; });
        c.tt.forEach(function (x) { if (!c.set[x]) df[x] = (df[x] || 0) + 1; });
      });
      I.cursos.forEach(function (k) { k.tk = tokens(k.slice(0, 5).join(' ')); k.s = norm(k.slice(0, 5).join(' ')); });
      I.df = df; I.N = I.chunks.length; Rag.indice = I; return I;
    },
    cargar: function (urlIndice) {
      if (Rag.indice) return Promise.resolve(Rag.indice);
      if (Rag._p) return Rag._p;
      Rag._p = new Promise(function (ok, ko) {
        if (w.ASISTENTE_INDICE) return ok(Rag.preparar(w.ASISTENTE_INDICE));
        var s = document.createElement('script'); s.src = urlIndice;
        s.onload = function () { w.ASISTENTE_INDICE ? ok(Rag.preparar(w.ASISTENTE_INDICE)) : ko(new Error('índice vacío')); };
        s.onerror = function () { ko(new Error('No se pudo cargar el índice de la web.')); }; document.head.appendChild(s);
      }).catch(function (e) { Rag._p = null; throw e; });
      return Rag._p;
    },
    idf: function (x) { var I = Rag.indice; return Math.log(1 + (I.N + 1) / ((I.df[x] || 0) + 0.5)); },
    buscar: function (q, I) {
      I = I || Rag.indice; var qt = tokens(q); if (!I || !qt.length) return { paginas: [], cursos: [], qt: qt };
      var qn = norm(q).replace(/[^a-z0-9ñ+#. ]/g, ' ').replace(/\s+/g, ' ').trim(), puntos = [], areas = Rag.areasActuales(I);
      I.chunks.forEach(function (c) {
        var s = 0, hit = 0;
        qt.forEach(function (x) {
          var tf = c.set[x] || 0, ti = c.tt.indexOf(x) > -1, wi = Rag.idf(x);
          if (tf) { s += wi * (1 + Math.log(tf)); hit++; } if (ti) { s += wi * 1.6; if (!tf) hit++; }
        });
        if (!hit) return; s *= 0.6 + 0.4 * (hit / qt.length);
        if (qt.length > 1 && norm(c[1]).indexOf(qn) > -1) s *= 1.5;
        if (areas.length) { var pa = I.paginas[c[0]].a || []; if (areas.some(function (x) { return pa.indexOf(x) > -1; })) s *= BONUS_AREA; }
        puntos.push({ c: c, s: s });
      });
      puntos.sort(function (a, b) { return b.s - a.s; });
      var cur = [], qc = qt.filter(function (x) { return GENERICAS.indexOf(x) < 0; });
      if (qc.length) I.cursos.forEach(function (k) { if (qc.every(function (x) { return k.s.indexOf(x) > -1 || k.tk.indexOf(x) > -1; })) cur.push(k); });
      return { puntos: puntos, cursos: cur, qt: qt };
    },
    /* Una página como máximo por resultado para variar las fuentes. */
    paginas: function (r, max) {
      var vistas = {}, out = [];
      (r.puntos || []).forEach(function (x) { var pi = x.c[0]; if (vistas[pi] || out.length >= max) return; vistas[pi] = 1; out.push(x); });
      return out;
    },
    /* Fragmentos numerados para el modelo: [{n, titulo, tipo, url, texto}] */
    contexto: function (q, n) {
      var I = Rag.indice, r = Rag.buscar(q, I), sel = Rag.paginas(r, n || 4);
      return { fragmentos: sel.map(function (x, i) { var p = I.paginas[x.c[0]]; return { n: i + 1, titulo: p.t, tipo: p.k, url: Rag.base + p.u + (x.c[3] && p.k !== 'Blog' ? '#' + x.c[3] : ''), texto: x.c[1], seccion: x.c[2] }; }), cursos: r.cursos, qt: r.qt };
    },
    textoContexto: function (frags) { return frags.map(function (f) { return '[' + f.n + '] ' + f.titulo + (f.seccion && f.seccion !== f.titulo ? ' · ' + f.seccion : '') + '\n' + f.texto; }).join('\n\n'); }
  };
  NS.Rag = Rag; if (typeof module !== 'undefined' && module.exports) module.exports = Rag;
})(typeof window !== 'undefined' ? window : globalThis);
