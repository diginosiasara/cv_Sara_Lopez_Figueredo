#!/usr/bin/env python3
"""Auditoría con navegador real (Chromium) del sitio servido en local.

Comprueba en escritorio (1280 px) y móvil (390 px): errores de consola, recursos que fallan o dan 4xx/5xx,
peticiones a terceros, desbordes horizontales, un único <h1>, imágenes sin alt y <html lang>.
Con --axe añade accesibilidad (axe-core: WCAG 2.x A/AA y buenas prácticas) en escritorio.

Uso (desde la raíz del proyecto):
  pip install playwright && playwright install chromium
  python3 scripts/auditoria_navegador.py --rapido            # 9 páginas clave
  python3 scripts/auditoria_navegador.py --axe               # todas las páginas, con axe-core
Para --axe hace falta axe-core:  npm i axe-core  (o indica la ruta con AXE_JS=/ruta/axe.min.js).

Nota: los 404.html usan rutas con el prefijo del repositorio (/cv_Sara_Lopez_Figueredo/…), que solo existe en
GitHub Pages; en local fallarán sus recursos y es normal. Esos ficheros se ignoran aquí."""
import argparse, functools, glob, http.server, json, os, socketserver, sys, threading

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLAVE = ['index.html', 'Sanitario-Administrativo/index.html', 'docencia/index.html', 'informacion-desarrollo/index.html',
         'informacion-desarrollo/proyectos/index.html', 'blog/index.html', 'blog/tema/teleasistencia/index.html', 'modelo-ia/index.html',
         'rutas-del-alma/index.html']

def paginas(rapido):
    os.chdir(RAIZ)
    if rapido: return CLAVE
    return sorted(p for p in glob.glob('**/index.html', recursive=True)
                  if not p.startswith(('node_modules', '_desarrollo', 'informacion-desarrollo/public', 'modelo-ia/vendor')))

def axe_js():
    for c in (os.environ.get('AXE_JS'), 'node_modules/axe-core/axe.min.js', os.path.expanduser('~/node_modules/axe-core/axe.min.js')):
        if c and os.path.exists(c): return open(c, encoding='utf8').read()
    sys.exit('No encuentro axe-core: ejecuta «npm i axe-core» o define AXE_JS')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--rapido', action='store_true'); ap.add_argument('--axe', action='store_true'); a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    lista = paginas(a.rapido); axe = axe_js() if a.axe else None
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=RAIZ)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    fallos = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for u in lista:
            for nombre, (w, h) in (('escritorio', (1280, 800)), ('móvil', (390, 800))):
                ctx = b.new_context(viewport={'width': w, 'height': h}); pg = ctx.new_page(); av = []
                pg.on('console', lambda m: av.append('consola: ' + m.text[:110]) if m.type == 'error' else None)
                pg.on('pageerror', lambda e: av.append('js: ' + str(e)[:110]))
                pg.on('response', lambda r: av.append('http %d: %s' % (r.status, r.url[:90])) if r.status >= 400 else None)
                pg.on('request', lambda r: av.append('externa: ' + r.url[:80]) if not r.url.startswith(('http://127.0.0.1', 'data:', 'blob:')) else None)
                try:
                    pg.goto(f'http://127.0.0.1:{port}/{u}', wait_until='load', timeout=20000); pg.wait_for_timeout(600)
                    m = pg.evaluate("""()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h1:document.querySelectorAll('h1').length,
                        noalt:[...document.images].filter(i=>!i.hasAttribute('alt')).length,nolang:!document.documentElement.lang})""")
                    if m['sw'] > m['cw'] + 1: av.append('desborde horizontal %d>%d' % (m['sw'], m['cw']))
                    if nombre == 'escritorio':
                        if m['h1'] != 1 and u != 'modelo-ia/index.html': av.append('h1=%d' % m['h1'])
                        if m['noalt']: av.append('imágenes sin alt: %d' % m['noalt'])
                        if m['nolang']: av.append('sin lang')
                        if axe:
                            pg.evaluate(axe)
                            for v in pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','best-practice']}).then(r=>r.violations.map(v=>[v.impact,v.id,v.nodes.length]))"):
                                av.append('axe %s %s (%d)' % tuple(v))
                except Exception as e: av.append('carga: ' + str(e)[:100])
                if av:
                    fallos += 1; print(f'{u} [{nombre}]'); [print('   ', x) for x in sorted(set(av))]
                ctx.close()
        b.close()
    srv.shutdown()
    print(f'\n{len(lista)} páginas · {fallos} con avisos'); sys.exit(1 if fallos else 0)

if __name__ == '__main__': main()
