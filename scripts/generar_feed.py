#!/usr/bin/env python3
"""Genera blog/feed.xml (RSS 2.0) a partir de las tarjetas de blog/index.html.

Incluye solo los artículos INDEXABLES (sin noindex y presentes en sitemap.xml), de más reciente a más antiguo.
Fuente de cada dato: fecha → <time datetime> de la tarjeta; título y extracto → tarjeta; URL → enlace de la tarjeta.
Uso:  python3 scripts/generar_feed.py            (escribe blog/feed.xml)
      python3 scripts/generar_feed.py --comprobar  (sale con 1 si el feed no está al día)"""
import os, re, sys, datetime
from email.utils import format_datetime
from html import escape
from bs4 import BeautifulSoup

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(RAIZ)
BASE = 'https://diginosiasara.github.io/cv_Sara_Lopez_Figueredo/'
CANAL = ('Diginosia · Apuntes de trinchera', BASE + 'blog/',
         'Blog de Sara López-Figueredo sobre teleasistencia, documentación sanitaria, CIE-10-ES, arquitectura de software, IA local y embeddings. Notas sin humo.')

def sin_fecha():
    """Artículos indexables que no aparecen en el feed por no tener fecha de publicación en su tarjeta."""
    sm = set(re.findall(r'<loc>([^<]+)</loc>', open('sitemap.xml', encoding='utf8').read()))
    con = {u for _, _, u, _ in articulos()}
    return sorted(u for u in sm if '/blog/' in u and '/tema/' not in u and not u.endswith('/blog/') and u not in con)

def articulos():
    sm = set(re.findall(r'<loc>([^<]+)</loc>', open('sitemap.xml', encoding='utf8').read()))
    so = BeautifulSoup(open('blog/index.html', encoding='utf8').read(), 'lxml'); out = []
    for c in so.select('li.post-card'):
        a = c.select_one('.post-card__title a'); t = c.find('time'); r = c.select_one('.post-card__summary')
        m = re.search(r'([a-z0-9-]+)/(?:index\.html)?$', a['href']) if a else None
        if not (m and t and r): continue
        url = f'{BASE}blog/{m.group(1)}/'
        if url in sm: out.append((t['datetime'], a.get_text(' ', strip=True), url, r.get_text(' ', strip=True)))
    return sorted(out, reverse=True)

def feed():
    it = articulos(); f = datetime.datetime.strptime(it[0][0], '%Y-%m-%d').replace(hour=10, tzinfo=datetime.timezone.utc)
    L = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">', '  <channel>',
         f'    <title>{escape(CANAL[0])}</title>', f'    <link>{CANAL[1]}</link>',
         f'    <atom:link href="{BASE}blog/feed.xml" rel="self" type="application/rss+xml"/>', f'    <description>{escape(CANAL[2])}</description>',
         '    <language>es-ES</language>', f'    <lastBuildDate>{format_datetime(f, usegmt=True)}</lastBuildDate>']
    for d, t, u, r in it:
        dt = datetime.datetime.strptime(d, '%Y-%m-%d').replace(hour=10, tzinfo=datetime.timezone.utc)
        L += ['    <item>', f'      <title>{escape(t)}</title>', f'      <link>{u}</link>', f'      <guid isPermaLink="true">{u}</guid>',
              f'      <pubDate>{format_datetime(dt, usegmt=True)}</pubDate>', f'      <description>{escape(r)}</description>', '    </item>']
    return '\n'.join(L + ['  </channel>', '</rss>']) + '\n'

if __name__ == '__main__':
    nuevo = feed(); actual = open('blog/feed.xml', encoding='utf8').read() if os.path.exists('blog/feed.xml') else ''
    if '--comprobar' in sys.argv:
        if nuevo != actual: print('blog/feed.xml no está al día: ejecuta python3 scripts/generar_feed.py'); sys.exit(1)
        print('feed al día'); sys.exit(0)
    open('blog/feed.xml', 'w', encoding='utf8').write(nuevo); print(nuevo.count('<item>'), 'artículos en blog/feed.xml')
    falta = sin_fecha()
    if falta: print(f'AVISO: {len(falta)} artículos indexables no entran en el feed porque su tarjeta de blog/index.html no tiene <time datetime>:'); [print('  ', u.split('/blog/')[1]) for u in falta]
