#!/usr/bin/env python3
"""Comprobaciones de calidad del sitio (se ejecutan en local y en GitHub Actions).
Uso:  python3 scripts/comprobar_sitio.py [--publicacion]
Sale con código 1 si hay errores. Requiere: pip install beautifulsoup4 lxml"""
import glob, json, os, re, sys, importlib.util
from urllib.parse import urlparse, unquote
from bs4 import BeautifulSoup

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(RAIZ)
BASE = 'https://diginosiasara.github.io/cv_Sara_Lopez_Figueredo/'
PUB = '--publicacion' in sys.argv
errores, avisos = [], []
def err(m): errores.append(m)
def aviso(m): avisos.append(m)

def paginas():
    for p in sorted(glob.glob('**/*.html', recursive=True)):
        if p.startswith(('_desarrollo/', 'node_modules/', '.git/', 'informacion-desarrollo/public/')): continue  # public/ es la fuente de Vite: se publica copiada en la raíz de informacion-desarrollo/
        yield p
def leer(p): return open(p, encoding='utf8', errors='replace').read()
def es_aux(p):
    b = os.path.basename(p); return b.startswith('google') or re.fullmatch(r'\d{3}\.html', b) or b == '404.html'
def existe(ruta_base, ref):
    ref = unquote(ref.split('#')[0].split('?')[0])
    if not ref: return True
    destino = os.path.normpath(os.path.join(os.path.dirname(ruta_base), ref)) if not ref.startswith('/') else ref.lstrip('/')
    if ref.startswith('/cv_Sara_Lopez_Figueredo/'): destino = ref[len('/cv_Sara_Lopez_Figueredo/'):]
    return os.path.exists(destino) or os.path.exists(os.path.join(destino, 'index.html'))

# 1) enlaces y recursos locales
vistas_noindex = set(); datos = {}
for p in paginas():
    so = BeautifulSoup(leer(p), 'lxml'); robots = (so.find('meta', attrs={'name': 'robots'}) or {}).get('content', '')
    datos[p] = (so, 'noindex' in robots)
    if 'noindex' in robots: vistas_noindex.add(p)
    for tag, attr in (('a', 'href'), ('link', 'href'), ('script', 'src'), ('img', 'src'), ('source', 'src')):
        for e in so.find_all(tag):
            ref = e.get(attr)
            if not ref or re.match(r'^(https?:|mailto:|tel:|javascript:|data:|#|//)', ref): continue
            if tag == 'link' and e.get('rel') and 'canonical' in e.get('rel'): continue
            if not existe(p, ref): err(f'{p}: enlace o recurso inexistente → {ref}')
        # srcset
    for e in so.find_all(attrs={'srcset': True}):
        for parte in e['srcset'].split(','):
            ref = parte.strip().split(' ')[0]
            if ref and not re.match(r'^(https?:|data:)', ref) and not existe(p, ref): err(f'{p}: srcset inexistente → {ref}')

# 1b) recursos referenciados con url() dentro de los CSS locales (fuentes, imágenes)
for css in glob.glob('**/*.css', recursive=True):
    if css.startswith(('node_modules/', '_desarrollo/', 'modelo-ia/vendor/')): continue
    for u in re.findall(r'url\(\s*["\']?([^)"\']+)', leer(css)):
        if re.match(r'^(https?:|data:|#|//)', u) or '{' in u: continue
        if not existe(css, u): err(f'{css}: url() inexistente → {u}')

# 2) metadatos de las páginas indexables
for p, (so, noidx) in datos.items():
    if es_aux(p) or p.startswith('modelo-ia/') or p.startswith('accesibilidad/') or noidx: continue
    if not (so.html and so.html.get('lang')): err(f'{p}: falta lang')
    if not (so.title and so.title.string and so.title.string.strip()): err(f'{p}: falta <title>')
    if not so.find('meta', attrs={'name': 'description'}): err(f'{p}: falta meta description')
    c = so.find('link', rel='canonical')
    if not c: err(f'{p}: falta canonical')
    elif not c['href'].startswith('https://'): err(f'{p}: canonical no absoluto')
    h1 = len(so.find_all('h1'))
    if h1 != 1: aviso(f'{p}: tiene {h1} h1')
    for sc in so.find_all('script', type='application/ld+json'):
        try: json.loads(sc.string or '')
        except Exception as e: err(f'{p}: JSON-LD no válido ({e})')

# 3) sitemap coherente
sm = leer('sitemap.xml'); urls = re.findall(r'<loc>(.*?)</loc>', sm)
vistos = set()
for u in urls:
    if u in vistos: err(f'sitemap: URL duplicada {u}')
    vistos.add(u)
    if not u.startswith(BASE): err(f'sitemap: URL fuera del proyecto {u}'); continue
    rel = u[len(BASE):]; f = rel + 'index.html' if (not rel or rel.endswith('/')) else rel
    if not os.path.exists(f): err(f'sitemap: la URL no existe en el proyecto → {u}')
    elif f in vistas_noindex: err(f'sitemap: contiene una página noindex → {u}')

# 3b) páginas indexables que faltan en el sitemap (canonical propia, sin noindex)
for p, (so, noidx) in datos.items():
    if es_aux(p) or noidx or p.startswith(('modelo-ia/', 'accesibilidad/')): continue
    c = so.find('link', rel='canonical')
    if c and c.get('href', '').startswith(BASE) and c['href'] not in vistos and c['href'] == BASE + (p[:-len('index.html')] if p.endswith('index.html') else p):
        err(f'sitemap: falta la página indexable {c["href"]}')

# 3c) migas de pan: un único BreadcrumbList por página y coincidente con las migas visibles
def _breadcrumbs(nodo, out):
    if isinstance(nodo, list): [_breadcrumbs(x, out) for x in nodo]
    elif isinstance(nodo, dict):
        if nodo.get('@type') == 'BreadcrumbList': out.append(nodo)
        for v in nodo.values():
            if isinstance(v, (dict, list)): _breadcrumbs(v, out)
for p, (so, noidx) in datos.items():
    bcs = []
    for s in so.find_all('script', type='application/ld+json'):
        try: _breadcrumbs(json.loads(s.string or ''), bcs)
        except ValueError: pass
    nav = so.find('nav', attrs={'aria-label': 'Migas de pan'})
    if len(bcs) > 1: err(f'{p}: hay {len(bcs)} BreadcrumbList (debe haber uno)')
    if bcs and not nav: err(f'{p}: BreadcrumbList sin migas visibles')
    if bcs and nav:
        ld = [i.get('name') for i in sorted(bcs[0].get('itemListElement', []), key=lambda i: i.get('position', 0))]
        vis = [li.get_text(' ', strip=True) for li in nav.find_all('li')]
        if ld != vis: err(f'{p}: las migas visibles {vis} no coinciden con el BreadcrumbList {ld}')
        if nav.find(attrs={'aria-current': 'page'}) is None: err(f'{p}: las migas no marcan la página actual con aria-current')

# 4) secretos y datos personales
PATRONES = [(r'\b[0-9]{8}[A-HJ-NP-TV-Z]\b', 'posible DNI'), (r'\b[XYZ][0-9]{7}[A-Z]\b', 'posible NIE'), (r'AIza[0-9A-Za-z_\-]{35}', 'clave de Google'), (r're_[A-Za-z0-9]{20,}', 'clave de Resend'), (r'\bsk-[A-Za-z0-9]{20,}', 'clave tipo OpenAI'), (r'-----BEGIN [A-Z ]*PRIVATE KEY-----', 'clave privada')]
for p in glob.glob('**/*', recursive=True):
    if not os.path.isfile(p) or p.startswith(('.git/', 'node_modules/')) or not p.lower().endswith(('.html', '.js', '.json', '.txt', '.md', '.xml', '.css', '.toml', '.py', '.yml', '.yaml', '.mjs')): continue
    if p.startswith(('_desarrollo/',)) and not PUB: continue
    t = leer(p)
    for rx, nombre in PATRONES:
        if re.search(rx, t) and not p.endswith('comprobar_sitio.py'): err(f'{p}: {nombre} publicado')

# 5) publicación limpia
if PUB:
    for prohibido in ('_desarrollo', '.git'):
        if os.path.exists(prohibido): err(f'la versión publicable contiene «{prohibido}»')

# 6) índice del asistente al día
try:
    spec = importlib.util.spec_from_file_location('ci', 'modelo-ia/scripts/construir_indice.py'); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    nuevo = m.construir(); actual = json.loads(re.search(r'ASISTENTE_INDICE=(.*);\s*$', leer('modelo-ia/data/indice.js'), re.S).group(1))
    nuevo['fecha'] = actual['fecha'] = ''
    if nuevo != actual: err('modelo-ia/data/indice.js está desactualizado: ejecuta python3 modelo-ia/scripts/construir_indice.py')
except Exception as e: aviso(f'no se pudo comprobar el índice del asistente: {e}')

# 7) IA integrada: modelos y librerías empaquetados coherentes; ningún archivo por encima del límite de GitHub (100 MB)
try:
    emp = json.load(open('modelo-ia/modelos/catalogo.json', encoding='utf8')).get('empaquetados', [])
    for i in emp:
        base = f'modelo-ia/modelos/{i}/resolve/main/'
        for f in ('mlc-chat-config.json', 'ndarray-cache.json'):
            if not os.path.exists(base + f): err(f'modelo empaquetado incompleto: falta {base}{f}')
    cat = json.load(open('modelo-ia/vendor/web-llm/modelos.json', encoding='utf8'))['modelos']
    for m in cat:
        for k, v in m['variantes'].items():
            if v.get('libLocal') and not os.path.exists('modelo-ia/vendor/web-llm/libs/' + v['libLocal']): err(f'falta la librería wasm empaquetada {v["libLocal"]}')
            if v['id'] in emp and not v.get('libLocal'): aviso(f'{v["id"]}: modelo empaquetado sin librería wasm local (usará la de GitHub)')
except FileNotFoundError as e: aviso(f'IA integrada: {e.filename} no encontrado')
for p in glob.glob('**/*', recursive=True):
    if os.path.isfile(p) and not p.startswith(('.git/', 'node_modules/')) and os.path.getsize(p) > 95 * 1048576: err(f'{p}: pesa más de 95 MB (GitHub rechaza archivos de más de 100 MB)')

for a in avisos: print('AVISO ', a)
for e in errores: print('ERROR ', e)
print(f'\n{len(list(paginas()))} páginas revisadas · {len(urls)} URL en el sitemap · {len(errores)} errores · {len(avisos)} avisos')
sys.exit(1 if errores else 0)
