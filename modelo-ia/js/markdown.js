/* modelo-ia · Markdown reducido y SEGURO: construye nodos DOM, nunca inserta HTML del modelo. */
(function (w) {
  'use strict';
  var NS = (w.ModeloIA = w.ModeloIA || {});

  function urlSegura(u) {
    u = String(u || '').trim();
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || /^\/\//.test(u)) return null; // javascript:, data:, etc.
    return u; // relativa
  }

  /* ---- inline ---- */
  function inline(s) {
    var out = [], i = 0, buf = '';
    function vaciar() { if (buf) { out.push({ t: 'text', v: buf }); buf = ''; } }
    while (i < s.length) {
      var rest = s.slice(i), m;
      if ((m = /^`([^`\n]+)`/.exec(rest))) { vaciar(); out.push({ t: 'code', v: m[1] }); i += m[0].length; continue; }
      if ((m = /^\*\*([^\s*][\s\S]*?[^\s*]|[^\s*])\*\*/.exec(rest))) { vaciar(); out.push({ t: 'b', c: inline(m[1]) }); i += m[0].length; continue; }
      if ((m = /^(?:\*([^\s*][^*\n]*?)\*|_([^\s_][^_\n]*?)_)(?![\w*])/.exec(rest)) && (i === 0 || /[\s(¿¡"'«]/.test(s[i - 1]))) { vaciar(); out.push({ t: 'i', c: inline(m[1] || m[2]) }); i += m[0].length; continue; }
      if ((m = /^\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/.exec(rest))) { vaciar(); out.push({ t: 'a', href: m[2], c: inline(m[1]) }); i += m[0].length; continue; }
      if ((m = /^\[(\d{1,2})\](?!\()/.exec(rest))) { vaciar(); out.push({ t: 'cita', n: parseInt(m[1], 10) }); i += m[0].length; continue; }
      buf += s[i]; i++;
    }
    vaciar(); return out;
  }

  /* ---- bloques ---- */
  function parse(texto) {
    var lineas = String(texto || '').replace(/\r\n?/g, '\n').split('\n'), bloques = [], i = 0;
    while (i < lineas.length) {
      var l = lineas[i], m;
      if (!l.trim()) { i++; continue; }
      if ((m = /^```\s*([\w+-]*)\s*$/.exec(l))) {
        var cod = []; i++;
        while (i < lineas.length && !/^```\s*$/.test(lineas[i])) { cod.push(lineas[i]); i++; }
        i++; bloques.push({ t: 'code', lang: m[1], v: cod.join('\n') }); continue;
      }
      if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) { bloques.push({ t: 'h', n: m[1].length, c: inline(m[2]) }); i++; continue; }
      if (/^\s*[-*•]\s+/.test(l)) {
        var it = []; while (i < lineas.length && /^\s*[-*•]\s+/.test(lineas[i])) { it.push(inline(lineas[i].replace(/^\s*[-*•]\s+/, ''))); i++; }
        bloques.push({ t: 'ul', items: it }); continue;
      }
      if (/^\s*\d{1,3}[.)]\s+/.test(l)) {
        var oi = []; while (i < lineas.length && /^\s*\d{1,3}[.)]\s+/.test(lineas[i])) { oi.push(inline(lineas[i].replace(/^\s*\d{1,3}[.)]\s+/, ''))); i++; }
        bloques.push({ t: 'ol', items: oi }); continue;
      }
      var p = []; while (i < lineas.length && lineas[i].trim() && !/^(```|#{1,4}\s|\s*[-*•]\s+|\s*\d{1,3}[.)]\s+)/.test(lineas[i])) { p.push(lineas[i].trim()); i++; }
      bloques.push({ t: 'p', c: inline(p.join(' ')) });
    }
    return bloques;
  }

  /* ---- DOM ---- */
  function nodoInline(nodos, doc, opt) {
    var f = doc.createDocumentFragment();
    nodos.forEach(function (n) {
      var e;
      if (n.t === 'text') f.appendChild(doc.createTextNode(n.v));
      else if (n.t === 'b') { e = doc.createElement('strong'); e.appendChild(nodoInline(n.c, doc, opt)); f.appendChild(e); }
      else if (n.t === 'i') { e = doc.createElement('em'); e.appendChild(nodoInline(n.c, doc, opt)); f.appendChild(e); }
      else if (n.t === 'code') { e = doc.createElement('code'); e.textContent = n.v; f.appendChild(e); }
      else if (n.t === 'cita') {
        e = doc.createElement('sup'); e.className = 'mi-cita'; e.setAttribute('data-cita', String(n.n)); e.textContent = '[' + n.n + ']'; f.appendChild(e);
      } else if (n.t === 'a') {
        var href = urlSegura(n.href);
        if (!href) { f.appendChild(nodoInline(n.c, doc, opt)); return; }
        e = doc.createElement('a'); e.href = href; e.appendChild(nodoInline(n.c, doc, opt));
        if (/^https?:/i.test(href) && opt && opt.origen && href.indexOf(opt.origen) !== 0) { e.target = '_blank'; e.rel = 'noopener noreferrer'; }
        f.appendChild(e);
      }
    });
    return f;
  }
  function render(texto, cont, opt) {
    var doc = cont.ownerDocument || document; opt = opt || {};
    while (cont.firstChild) cont.removeChild(cont.firstChild);
    parse(texto).forEach(function (b) {
      var e;
      if (b.t === 'p') { e = doc.createElement('p'); e.appendChild(nodoInline(b.c, doc, opt)); }
      else if (b.t === 'h') { e = doc.createElement('p'); e.className = 'mi-h'; var s = doc.createElement('strong'); s.appendChild(nodoInline(b.c, doc, opt)); e.appendChild(s); }
      else if (b.t === 'code') { e = doc.createElement('pre'); var c = doc.createElement('code'); c.textContent = b.v; e.appendChild(c); e.tabIndex = 0; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Bloque de código'); }
      else { e = doc.createElement(b.t); b.items.forEach(function (it) { var li = doc.createElement('li'); li.appendChild(nodoInline(it, doc, opt)); e.appendChild(li); }); }
      cont.appendChild(e);
    });
    return cont;
  }
  var Markdown = { parse: parse, render: render, urlSegura: urlSegura };
  NS.Markdown = Markdown; if (typeof module !== 'undefined' && module.exports) module.exports = Markdown;
})(typeof window !== 'undefined' ? window : globalThis);
