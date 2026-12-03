# 11 · Mantenimiento

## Comandos

| Tarea | Comando |
| --- | --- |
| Comprobar el sitio | `python3 scripts/comprobar_sitio.py` |
| Comprobar la versión publicable | `python3 scripts/comprobar_sitio.py --publicacion` (falla si existe `_desarrollo/`) |
| Regenerar el índice del asistente | `python3 modelo-ia/scripts/construir_indice.py` |
| Exportar el conocimiento de desarrollo | `node informacion-desarrollo/scripts/exportar-conocimiento.mjs` |
| Regenerar migas de las páginas principales | `python3 scripts/generar_migas.py` |
| Pruebas del asistente | `cd modelo-ia && node --test tests/modelo-ia.test.mjs tests/motor-local.test.mjs` |

Dependencias: `pip install beautifulsoup4 lxml`; Node 22 o superior para el exportador.

## Al publicar un artículo nuevo

1. Crear la carpeta en `blog/<slug>/` con canonical, descripción y migas.
2. Añadirlo a su página de tema (de ahí sale su área en el asistente).
3. Añadirlo al sitemap si es indexable, o marcar `noindex` si es material de apoyo.
4. Regenerar el índice y ejecutar el comprobador.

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
