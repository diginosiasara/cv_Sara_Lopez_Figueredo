# 11 · Mantenimiento

## Comandos

| Tarea | Comando |
| --- | --- |
| Comprobar el sitio | `python3 scripts/comprobar_sitio.py` |
| Comprobar la versión publicable | `python3 scripts/comprobar_sitio.py --publicacion` (falla si existe `_desarrollo/`) |
| Regenerar el índice del asistente | `python3 modelo-ia/scripts/construir_indice.py` |
| Exportar el conocimiento de desarrollo | `node informacion-desarrollo/scripts/exportar-conocimiento.mjs` |
| Regenerar el feed RSS | `python3 scripts/generar_feed.py` |
| Regenerar migas de las páginas principales | `python3 scripts/generar_migas.py` |
| Auditoría con navegador y accesibilidad | `python3 scripts/auditoria_navegador.py --rapido --axe` (ver 13) |
| Pruebas del asistente | `cd modelo-ia && node --test tests/modelo-ia.test.mjs tests/motor-local.test.mjs` |

Dependencias: `pip install beautifulsoup4 lxml`; Node 22 o superior para el exportador.

## Al publicar un artículo nuevo

1. Crear la carpeta en `blog/<slug>/` con canonical, descripción y migas.
2. Añadirlo a su página de tema (de ahí sale su área en el asistente).
3. Añadir su tarjeta en `blog/index.html` con `<time datetime>` y `datePublished` en su JSON-LD.
4. Añadirlo al sitemap si es indexable, o marcar `noindex` si es material de apoyo.
5. Regenerar el feed y el índice del asistente y ejecutar el comprobador.

## Al cambiar el portfolio de desarrollo

1. Editar `informacion-desarrollo/src/data/*.ts`.
2. Recompilar la app.
3. Exportar el conocimiento y regenerar el índice.

## Antes de cada publicación

- [ ] Comprobador con 0 errores
- [ ] Pruebas del asistente en verde
- [ ] Índice regenerado
- [ ] Ningún fichero de `_desarrollo/` en el repositorio
- [ ] Revisión visual de las páginas modificadas en móvil y escritorio
- [ ] Sitemap actualizado y reenviado si hay páginas nuevas

## Editar enlaces o textos de la portada

La portada es una app React compilada: hay que cambiar **a la vez** el HTML ya renderizado dentro de `#root` en `index.html` y el bundle `assets/js/app.js`. Si solo cambias uno, el usuario verá un cambio al cargar el JavaScript o el enlace faltará sin él. Tras editar, comprueba con y sin JavaScript que el resultado es el mismo y que la consola no avisa de diferencias de hidratación.
