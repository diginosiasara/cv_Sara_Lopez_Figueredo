#!/usr/bin/env python3
"""Genera modelo-ia/data/indice.js (índice de búsqueda del asistente) a partir de las páginas HTML.
Uso (desde la raíz del proyecto):  python3 modelo-ia/scripts/construir_indice.py
Requiere: pip install beautifulsoup4 lxml. Vuelve a ejecutarlo cada vez que cambies contenidos."""
import glob, json, os, re, sys, datetime, collections
from bs4 import BeautifulSoup

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(RAIZ)
EXCLUIR_CLASES = ['bi', 'author-box', 'rel', 'cf-slot', 'lector', 'cc', 'a11y-root', 'skip', 'chip-list']
MAX_CHUNK = 480

def tipo(p):
    if p == 'index.html': return 'Portada'
    if p.startswith('Sanitario-Administrativo/'): return 'CV sanitario'
    if p.startswith('docencia/'): return 'Docencia'
    if p.startswith('rutas-del-alma/'): return 'Rutas del Alma'
    if p in ('informacion-desarrollo/index.html', 'informacion-desarrollo/proyectos/index.html'): return 'Desarrollo'
    if p.startswith('blog/') and p.count('/') == 2: return 'Blog'
    return None  # índice del blog, temas, etc.: listados duplicados

def limpiar(t): return re.sub(r'\s+', ' ', t).strip()

# Áreas profesionales (campo «a» de cada página): permiten priorizar según la sección que visita el usuario
# sin limitar el acceso al conocimiento global. Las áreas del blog se deducen de sus páginas de tema.
AREA_TIPO = {'Portada': ['global'], 'CV sanitario': ['sanidad'], 'Docencia': ['docencia'], 'Desarrollo': ['desarrollo'], 'Rutas del Alma': ['creativo']}
AREA_TEMA = {  # blog/tema/<slug>/ → área
    'arquitectura-de-software': 'desarrollo', 'embeddings-y-pln': 'desarrollo', 'ia-local': 'desarrollo',
    'codificacion-cie-10-es': 'sanidad', 'documentacion-sanitaria': 'sanidad', 'salud-y-organizacion': 'sanidad', 'sistemas-de-informacion-sanitaria': 'sanidad',
    'formacion-profesional': 'docencia', 'trayectoria-docente': 'docencia', 'teleasistencia': 'social'}
FUENTE_DESARROLLO = 'modelo-ia/data/fuentes/desarrollo.json'  # generado por informacion-desarrollo/scripts/exportar-conocimiento.mjs

def areas_blog():
    """slug de artículo → lista de áreas, según las páginas de tema que lo enlazan."""
    res = collections.defaultdict(set)
    for tema, area in AREA_TEMA.items():
        f = f'blog/tema/{tema}/index.html'
        if not os.path.exists(f): continue
        so = BeautifulSoup(open(f, encoding='utf8', errors='replace').read(), 'lxml')
        for a in so.find_all('a', href=True):
            m = re.search(r'(?:^|/)blog/([a-z0-9-]+)/(?:index\.html)?$', a['href'])
            if m and m.group(1) != 'tema': res[m.group(1)].add(area)
    return {k: sorted(v) for k, v in res.items()}

def areas_de(p, mapa_blog):
    k = tipo(p)
    if k == 'Blog': return mapa_blog.get(p.split('/')[1], [])
    return AREA_TIPO.get(k, [])

def paginas():
    for p in sorted(glob.glob('**/*.html', recursive=True)):
        b = os.path.basename(p)
        if p.startswith(('_desarrollo', 'accesibilidad', 'docs', 'doc/', 'modelo-ia', 'node_modules', 'informacion-desarrollo/public')) or b.startswith('google') or re.fullmatch(r'\d{3}\.html', b) or b == '404.html': continue
        if tipo(p): yield p

def construir():
    pags, chunks, vistos = [], [], collections.Counter()
    crudos = []
    mapa_blog = areas_blog()
    for p in paginas():
        if p == 'informacion-desarrollo/index.html' and os.path.exists(FUENTE_DESARROLLO):
            # app compilada (React): su texto no está en el HTML; se lee del JSON exportado desde src/data
            fu = json.load(open(FUENTE_DESARROLLO, encoding='utf8'))
            idx = len(pags); pags.append({'t': fu['titulo'], 'u': fu['url'], 'k': 'Desarrollo', 'd': fu['descripcion'], 'a': ['desarrollo']})
            for fr in fu['fragmentos']: crudos.append([idx, fr['t'], fr['h'], fr['a']])
            continue
        so = BeautifulSoup(open(p, encoding='utf8', errors='replace').read(), 'lxml')
        titulo = limpiar((so.title.string if so.title and so.title.string else p)).split('|')[0].strip()
        d = so.find('meta', attrs={'name': 'description'}); desc = limpiar(d['content']) if d and d.get('content') else ''
        for t in so(['script', 'style', 'noscript', 'nav', 'footer', 'svg', 'form', 'header', 'button', 'aside', 'select']): t.decompose()
        for c in EXCLUIR_CLASES:
            for t in so.select('.' + c): t.decompose()
        main = so.find('main') or so.body
        if not main: continue
        url = p[:-len('index.html')] if p.endswith('index.html') else p
        titulo = {'Portada': 'Portada · perfil profesional', 'CV sanitario': 'CV sanitario-administrativo', 'Docencia': 'CV de docencia'}.get(tipo(p), titulo) if p != 'informacion-desarrollo/proyectos/index.html' else 'CV de desarrollo · proyectos'
        idx = len(pags); pags.append({'t': titulo, 'u': url, 'k': tipo(p), 'd': desc, 'a': areas_de(p, mapa_blog)})
        enc, anc, buf = titulo, '', ''
        def vaciar():
            nonlocal buf
            if len(buf) > 40: crudos.append([idx, buf.strip(), enc, anc])
            buf = ''
        for el in main.find_all(['h1', 'h2', 'h3', 'h4', 'p', 'li', 'blockquote', 'td']):
            if el.name in ('li', 'p', 'blockquote') and el.find(['p', 'li']) and el.name != 'p': continue
            tx = limpiar(el.get_text(' ', strip=True))
            if not tx: continue
            if el.name in ('h1', 'h2', 'h3', 'h4'):
                vaciar(); enc = tx[:120]
                a = el.get('id') or next((x.get('id') for x in el.parents if getattr(x, 'get', None) and x.get('id')), '')
                anc = a or ''
                continue
            if len(buf) + len(tx) > MAX_CHUNK: vaciar()
            buf += tx + ' '
        vaciar()
    for c in crudos: vistos[c[1]] += 1
    chunks = [c for c in crudos if vistos[c[1]] < 3]  # fuera el texto repetido (cajas de autora, pies…)
    # cursos del catálogo
    cursos = []
    src = 'assets/catalogo/catalogo-datos.js'
    if os.path.exists(src):
        h = open(src, encoding='utf8').read()
        m = re.search(r'CATALOGO_FORMACION_HTML=(".*");', h, re.S)
        so = BeautifulSoup(json.loads(m.group(1)), 'lxml')
        for g in so.select('details.cf__grp'):
            nom = limpiar(g.find('summary').get_text(' ', strip=True)).split('·')[0].strip()
            for li in g.select('li'):
                cursos.append([limpiar(li.select_one('.cf__cn').get_text(' ', strip=True)), limpiar(li.select_one('.cf__ce').get_text(' ', strip=True)), limpiar(li.select_one('.cf__ch').get_text(' ', strip=True)), limpiar(li.select_one('.cf__cy').get_text(' ', strip=True)), nom])
    return {'v': 1, 'fecha': datetime.date.today().isoformat(), 'paginas': pags, 'chunks': chunks, 'cursos': cursos}

if __name__ == '__main__':
    i = construir()
    out = 'modelo-ia/data/indice.js'
    open(out, 'w', encoding='utf8').write('/* Índice de búsqueda del asistente (generado por modelo-ia/scripts/construir_indice.py) */\nwindow.ASISTENTE_INDICE=' + json.dumps(i, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'{len(i["paginas"])} páginas · {len(i["chunks"])} fragmentos · {len(i["cursos"])} cursos · {os.path.getsize(out)//1024} KB')
