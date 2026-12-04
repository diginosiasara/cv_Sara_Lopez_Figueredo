#!/usr/bin/env python3
"""Empaqueta un modelo de la IA integrada DENTRO de la web (modelo-ia/modelos/), para que no haya que descargarlo de Hugging Face.

Uso (desde la raíz del proyecto, en TU ordenador con internet):
    python3 modelo-ia/scripts/descargar_modelo.py llama-3.2-1b            # variante f16 (la habitual)
    python3 modelo-ia/scripts/descargar_modelo.py llama-3.2-1b --variante ambas
    python3 modelo-ia/scripts/descargar_modelo.py --listar
    python3 modelo-ia/scripts/descargar_modelo.py llama-3.2-1b --quitar

Opciones:  --si (no preguntar)  --origen URL (sustituye https://huggingface.co/mlc-ai, para pruebas o réplicas)
Después, publica la carpeta modelo-ia/modelos/. Mira modelo-ia/modelos/LEEME.md para los límites de GitHub Pages."""
import argparse, json, os, shutil, sys, time, urllib.request, urllib.error

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VENDOR = os.path.join(RAIZ, 'vendor', 'web-llm')
MODELOS = os.path.join(RAIZ, 'modelos')
HF = 'https://huggingface.co/mlc-ai'
MAX_ARCHIVO_MB = 100  # límite de GitHub por archivo

def cargar_catalogo():
    return json.load(open(os.path.join(VENDOR, 'modelos.json'), encoding='utf8'))['modelos']

def leer_catalogo_local():
    p = os.path.join(MODELOS, 'catalogo.json')
    return json.load(open(p, encoding='utf8')) if os.path.exists(p) else {'empaquetados': []}

def guardar_catalogo_local(d):
    os.makedirs(MODELOS, exist_ok=True)
    d['empaquetados'] = sorted(set(d['empaquetados']))
    json.dump(d, open(os.path.join(MODELOS, 'catalogo.json'), 'w', encoding='utf8'), indent=1)

def abrir(url, intentos=3):
    for n in range(intentos):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'diginosia-empaquetador'}), timeout=60)
        except (urllib.error.URLError, TimeoutError) as e:
            if n == intentos - 1: raise
            time.sleep(2 * (n + 1))

def json_de(url): return json.loads(abrir(url).read().decode('utf8'))

def descargar(url, destino, tam=None):
    if tam is not None and os.path.exists(destino) and os.path.getsize(destino) == tam: return 'ya estaba'
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    tmp = destino + '.parte'
    with abrir(url) as r, open(tmp, 'wb') as f: shutil.copyfileobj(r, f)
    if tam is not None and os.path.getsize(tmp) != tam: raise RuntimeError(f'tamaño incorrecto en {os.path.basename(destino)} ({os.path.getsize(tmp)} ≠ {tam})')
    os.replace(tmp, destino); return 'descargado'

def main():
    ap = argparse.ArgumentParser(description='Empaqueta un modelo de la IA integrada en la web.')
    ap.add_argument('modelo', nargs='?'); ap.add_argument('--variante', choices=['f16', 'f32', 'ambas'], default='f16')
    ap.add_argument('--si', action='store_true'); ap.add_argument('--origen', default=HF); ap.add_argument('--listar', action='store_true'); ap.add_argument('--quitar', action='store_true')
    a = ap.parse_args(); cat = cargar_catalogo(); loc = leer_catalogo_local()
    if a.listar or not a.modelo:
        print('Modelos disponibles (memoria gráfica aproximada):')
        for m in cat:
            emp = [k for k, v in m['variantes'].items() if v['id'] in loc['empaquetados']]
            print(f'  {m["id"]:<16} {m["nombre"]:<18}', ' · '.join(f'{k}: {v["vramMB"]} MB' for k, v in m['variantes'].items()), ('  [empaquetado: ' + ', '.join(emp) + ']') if emp else '')
        return 0
    m = next((x for x in cat if x['id'] == a.modelo), None)
    if not m: print(f'Modelo desconocido «{a.modelo}». Usa --listar.'); return 2
    claves = list(m['variantes']) if a.variante == 'ambas' else [a.variante]
    for k in claves:
        v = m['variantes'].get(k)
        if not v: print(f'«{m["nombre"]}» no tiene variante {k}.'); continue
        carpeta = os.path.join(MODELOS, v['id'])
        if a.quitar:
            shutil.rmtree(carpeta, ignore_errors=True); loc['empaquetados'] = [x for x in loc['empaquetados'] if x != v['id']]; guardar_catalogo_local(loc); print('Quitado:', v['id']); continue
        base = v['hf'].replace(HF, a.origen.rstrip('/')).rstrip('/') + '/resolve/main/'
        print(f'\n== {m["nombre"]} · {k} · {v["id"]}'); print('Leyendo la lista de archivos…')
        cfg = json_de(base + 'mlc-chat-config.json'); nd = json_de(base + 'ndarray-cache.json')
        tokenizer = cfg.get('tokenizer_files') or ['tokenizer.json', 'tokenizer_config.json']
        trozos = {r['dataPath']: r.get('nbytes') for r in nd.get('records', [])}
        archivos = [('mlc-chat-config.json', None), ('ndarray-cache.json', None)] + [(t, None) for t in tokenizer] + list(trozos.items())
        total = sum(t or 0 for _, t in archivos) / 1048576
        grandes = [n for n, t in trozos.items() if t and t / 1048576 > MAX_ARCHIVO_MB]
        print(f'{len(archivos)} archivos · ≈{total:.0f} MB en total')
        if grandes: print(f'⚠ Archivos de más de {MAX_ARCHIVO_MB} MB (GitHub los rechaza): {", ".join(grandes)}'); return 3
        if total > 600: print('⚠ Más de ≈600 MB: GitHub Pages admite sitios de hasta ≈1 GB y el repositorio crecerá mucho con cada cambio del modelo.')
        if not a.si and input('¿Descargar y empaquetar? [s/N] ').strip().lower() not in ('s', 'si', 'sí', 'y', 'yes'): print('Cancelado.'); return 1
        for i, (nombre, tam) in enumerate(archivos, 1):
            estado = descargar(base + nombre, os.path.join(carpeta, 'resolve', 'main', nombre), tam)
            if i % 10 == 0 or i == len(archivos): print(f'  {i}/{len(archivos)} ({estado})')
        if not v.get('libLocal'):
            nombre_lib = v['lib'].split('/')[-1]; print('Descargando la librería wasm del modelo…'); descargar(v['lib'], os.path.join(VENDOR, 'libs', nombre_lib)); v['libLocal'] = nombre_lib
            json.dump({'generadoCon': 'actualizado', 'modelos': cat}, open(os.path.join(VENDOR, 'modelos.json'), 'w', encoding='utf8'), indent=1)
        loc['empaquetados'].append(v['id']); guardar_catalogo_local(loc); print('✓ Empaquetado:', v['id'])
    print('\nListo. Publica la carpeta modelo-ia/modelos/ (y modelo-ia/vendor/web-llm/libs/ si se añadió algo).'); return 0

if __name__ == '__main__': sys.exit(main())
