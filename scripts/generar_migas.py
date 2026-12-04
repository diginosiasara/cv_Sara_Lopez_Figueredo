#!/usr/bin/env python3
"""Inserta (o actualiza) las migas de pan visibles y su BreadcrumbList en las páginas de scripts/migas.json.
Uso (desde la raíz del proyecto):  python3 scripts/generar_migas.py
Es idempotente: ejecutarlo varias veces no cambia nada. El blog ya tiene sus migas; este script cubre las páginas principales.
La página de desarrollo (app compilada) NO está incluida: ver doc/07-breadcrumbs-navegacion.md."""
import json, os, posixpath, re, sys
from html import escape

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
CFG = json.load(open('scripts/migas.json', encoding='utf8'))
BASE = CFG['base']
CSS = 'assets/css/migas.css'

def href(pagina, destino):
    """Enlace relativo (estilo del blog: …/index.html) desde la página hasta la ruta del sitio indicada."""
    rel = posixpath.relpath(destino or '.', posixpath.dirname(pagina))
    return posixpath.normpath(posixpath.join(rel, 'index.html'))

def migas(pagina, trail):
    items = []
    for i, (nombre, ruta) in enumerate(trail):
        if ruta is None: items.append(f'<li><span aria-current="page">{escape(nombre)}</span></li>')
        else: items.append(f'<li><a href="{href(pagina, ruta)}">{escape(nombre)}</a></li>')
    return '<!--migas:inicio--><nav class="migas" aria-label="Migas de pan"><ol>' + ''.join(items) + '</ol></nav><!--migas:fin-->'

def jsonld(pagina, trail):
    pos = [{'@type': 'ListItem', 'position': i + 1, 'name': n,
            'item': BASE + (r if r is not None else posixpath.dirname(pagina) + '/')} for i, (n, r) in enumerate(trail)]
    return '<script type="application/ld+json" id="ld-migas">' + json.dumps({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': pos}, ensure_ascii=False, separators=(',', ':')) + '</script>'

def procesar(pagina, trail):
    t = open(pagina, encoding='utf8').read(); o = t
    nav = migas(pagina, trail); ld = jsonld(pagina, trail)
    if '<!--migas:inicio-->' in t: t = re.sub(r'<!--migas:inicio-->.*?<!--migas:fin-->', lambda m: nav, t, flags=re.S)
    else:
        t, n = re.subn(r'(<main\b[^>]*>)', lambda m: m.group(1) + nav, t, count=1)
        if not n: sys.exit(f'{pagina}: no se encontró <main>')
    if 'id="ld-migas"' in t: t = re.sub(r'<script type="application/ld\+json" id="ld-migas">.*?</script>', lambda m: ld, t, flags=re.S)
    else: t = t.replace('</head>', ld + '</head>', 1)
    css = '<link rel="stylesheet" href="' + posixpath.relpath(CSS, posixpath.dirname(pagina)) + '">'
    if 'migas.css' not in t: t = t.replace('</head>', css + '</head>', 1)
    if t != o: open(pagina, 'w', encoding='utf8').write(t); return True
    return False

if __name__ == '__main__':
    for p, trail in CFG['paginas'].items(): print(('actualizada ' if procesar(p, trail) else 'sin cambios ') + p)
