
# 13 · Calidad con navegador real y accesibilidad

Herramienta: `scripts/auditoria_navegador.py` (Chromium con Playwright y, opcionalmente, axe-core).

## Cómo ejecutarla

```bash
pip install playwright && playwright install chromium
npm i axe-core                                  # solo para --axe
python3 scripts/auditoria_navegador.py --rapido --axe   # 9 páginas clave
python3 scripts/auditoria_navegador.py --axe            # todas las páginas
```

Comprueba en escritorio y móvil: errores de consola, recursos con error 4xx/5xx, peticiones a terceros, desbordes horizontales, un único `<h1>`, imágenes sin `alt` y `lang`. Con `--axe`, accesibilidad WCAG 2.x A/AA y buenas prácticas. Devuelve código de salida 1 si hay avisos.

Los `404.html` usan rutas con el prefijo del repositorio, que solo existe en GitHub Pages, así que se ignoran en local.

## Resultados (1 de diciembre de 2026)

| Prueba | Resultado |
| --- | --- |
| Rastreo de 105 páginas, escritorio y móvil | 0 errores de consola, 0 recursos rotos, 0 peticiones a terceros, 0 desbordes, un solo `<h1>` y todas las imágenes con `alt` |
| Peso de carga (sin comprimir) | Portada 0,9 MB, sanitario 0,6 MB, docencia 0,5 MB, desarrollo 0,8 MB, blog 1,2 MB, proyectos 2,2 MB |
| axe-core en las 9 páginas clave | 0 avisos tras los arreglos de abajo |

El peso de proyectos lo causa `informacion-desarrollo/proyectos/assets/js/app.js` (2 MB de datos sin minificar). GitHub Pages lo sirve comprimido, pero minificarlo o dividirlo por proyecto sería una mejora futura.

## Arreglos de accesibilidad aplicados

| Página | Problema | Arreglo |
| --- | --- | --- |
| Docencia | Contraste insuficiente (3,2:1) del blanco sobre terracota y del texto dorado sobre crema | Terracota `#d4764a` → `#b04f26` (5,3:1) y dorado `#8a6d2b` → `#7d6226` (5,2:1), en HTML, `tailwind.css` y `custom.css`, incluidas las formas `rgb()` |
| Proyectos | Contraste del menú de píldoras (4,39:1) | `--pri-t` `#2559c4` → `#1c4aa6` (5,6:1) |
| Proyectos | Salto de encabezados (h2 → h4 → h5) | Tarjetas de etapas con h3 y h4 (`app.js`, `styles.css`) |
| Desarrollo | `aria-label` en `<strong>` (prohibido por ARIA) en 4 contadores | Texto oculto `sr-only` junto al contador, en el fuente `src/sections/*.tsx` y en el bundle |
| Desarrollo | Dos buscadores `role="search"` sin nombre | `aria-label` distinto en cada uno |
| Asistente | Sin `<h1>` accesible (estaba oculto con `display:none`) y pie fuera de los puntos de referencia | `<h1>` accesible pero visualmente oculto y pie dentro de un `<footer>` |

## Pendiente

- El bundle de `informacion-desarrollo/index.html` se parchó a mano además del fuente. Cuando se recupere el `index.html` fuente de Vite (ver 07), recompilar y comprobar que los arreglos se conservan.
- Prueba manual recomendada: navegación solo con teclado, lector de pantalla y zoom al 200 % en las cuatro páginas principales, que axe no puede sustituir.
- Contraste de los modos oscuro y de alto contraste de la barra de accesibilidad: no probado.
