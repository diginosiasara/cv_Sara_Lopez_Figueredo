/* modelo-ia · lectura en voz alta (SpeechSynthesis) y dictado (SpeechRecognition). Todo en el navegador. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {});

  function limpiar(t) {
    return String(t || '')
      .replace(/```[\s\S]*?```/g, ' (bloque de código) ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[(\d{1,2})\]/g, ' ')
      .replace(/\[([^\]]+)\]\((?:https?:[^)]*|[^)]*)\)/g, '$1')
      .replace(/https?:\/\/\S+/g, ' enlace ')
      .replace(/(\*\*|__|\*|_|#{1,4}\s)/g, '')
      .replace(/^\s*[-•]\s+/gm, '')
      .replace(/\s*\n+\s*/g, '. ').replace(/\.\s*\./g, '.').replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
  }
  function trocear(texto, max) {
    max = max || 180; var out = [], frases = String(texto).match(/[^.!?;:]+[.!?;:]?\s*/g) || [String(texto)];
    var cur = '';
    frases.forEach(function (f) {
      f = f.trim(); if (!f) return;
      if (f.length > max) { // frase muy larga: partir por comas y, si hace falta, por palabras
        if (cur) { out.push(cur); cur = ''; }
        var partes = f.split(/,\s*/), acc = '';
        partes.forEach(function (p) {
          if ((acc + ' ' + p).trim().length > max) { if (acc) out.push(acc); acc = ''; }
          if (p.length > max) { p.split(/\s+/).forEach(function (pw) { if ((acc + ' ' + pw).trim().length > max) { out.push(acc); acc = pw; } else acc = (acc + ' ' + pw).trim(); }); }
          else acc = (acc ? acc + ', ' : '') + p;
        });
        if (acc) out.push(acc); return;
      }
      if ((cur + ' ' + f).trim().length > max) { out.push(cur); cur = f; } else cur = (cur + ' ' + f).trim();
    });
    if (cur) out.push(cur); return out.filter(Boolean);
  }

  var sint = function () { return w.speechSynthesis; };
  var actual = null; // lectura en curso

  var Voz = {
    limpiar: limpiar, trocear: trocear,
    disponible: function () { return !!(sint() && w.SpeechSynthesisUtterance); },
    voces: function () {
      if (!Voz.disponible()) return [];
      var v = sint().getVoices() || [];
      var es = v.filter(function (x) { return /^es/i.test(x.lang); }), otras = v.filter(function (x) { return !/^es/i.test(x.lang); });
      return es.concat(otras);
    },
    alCambiarVoces: function (fn) { if (Voz.disponible()) { sint().addEventListener ? sint().addEventListener('voiceschanged', fn) : (sint().onvoiceschanged = fn); } },
    estado: function () { return actual ? (actual.pausado ? 'pausado' : 'leyendo') : 'parado'; },
    parar: function () { if (!Voz.disponible()) return; var a = actual; actual = null; try { sint().cancel(); } catch (e) { /* */ } if (a && a.fin) a.fin(false); },
    pausar: function () { if (actual && !actual.pausado) { actual.pausado = true; try { sint().pause(); } catch (e) { /* */ } } },
    reanudar: function () { if (actual && actual.pausado) { actual.pausado = false; try { sint().resume(); } catch (e) { /* */ } } },
    /* Lee un texto troceado en frases. opts: {voz, velocidad, idioma, onInicio, onFin(completa), onError, onFrase(i,total)} */
    leer: function (texto, opts) {
      opts = opts || {};
      if (!Voz.disponible()) { if (opts.onError) opts.onError(new Error('Este navegador no permite leer en voz alta.')); return null; }
      Voz.parar();
      var trozos = trocear(limpiar(texto)); if (!trozos.length) { if (opts.onFin) opts.onFin(true); return null; }
      var voces = Voz.voces(), voz = voces.filter(function (v) { return v.name === opts.voz; })[0] || voces.filter(function (v) { return /^es[-_]ES/i.test(v.lang); })[0] || voces.filter(function (v) { return /^es/i.test(v.lang); })[0] || null;
      var sesion = { pausado: false, i: 0, fin: null };
      var terminado = false;
      sesion.fin = function (completa) { if (terminado) return; terminado = true; if (opts.onFin) opts.onFin(!!completa); };
      actual = sesion;
      function siguiente() {
        if (actual !== sesion) return;
        if (sesion.i >= trozos.length) { actual = null; sesion.fin(true); return; }
        var u = new w.SpeechSynthesisUtterance(trozos[sesion.i]);
        u.lang = (voz && voz.lang) || opts.idioma || 'es-ES'; if (voz) u.voice = voz; u.rate = opts.velocidad || 1;
        if (sesion.i === 0 && opts.onInicio) u.onstart = opts.onInicio;
        u.onend = function () { if (actual !== sesion) return; sesion.i++; if (opts.onFrase) opts.onFrase(sesion.i, trozos.length); siguiente(); };
        u.onerror = function (e) { if (actual !== sesion) return; if (e && (e.error === 'canceled' || e.error === 'interrupted')) return; actual = null; if (opts.onError) opts.onError(e); sesion.fin(false); };
        try { sint().speak(u); } catch (e) { actual = null; if (opts.onError) opts.onError(e); sesion.fin(false); }
      }
      siguiente(); return sesion;
    },

    dictado: (function () {
      var R = function () { return w.SpeechRecognition || w.webkitSpeechRecognition; }, rec = null;
      return {
        disponible: function () { return !!R(); },
        activo: function () { return !!rec; },
        iniciar: function (o) {
          var C = R(); if (!C) { if (o.onError) o.onError({ error: 'no-disponible' }); return false; }
          Voz.parar(); rec = new C(); rec.lang = o.idioma || 'es-ES'; rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 1;
          rec.onresult = function (e) { var t = '', fin = false; for (var i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) fin = true; } if (o.onTexto) o.onTexto(t.trim(), fin); };
          rec.onerror = function (e) { if (o.onError) o.onError(e); };
          rec.onend = function () { rec = null; if (o.onFin) o.onFin(); };
          try { rec.start(); return true; } catch (e) { rec = null; if (o.onError) o.onError(e); return false; }
        },
        parar: function () { if (rec) { try { rec.stop(); } catch (e) { /* */ } } }
      };
    })()
  };
  NS.Voz = Voz; if (typeof module !== 'undefined' && module.exports) module.exports = Voz;
})(typeof window !== 'undefined' ? window : globalThis);
