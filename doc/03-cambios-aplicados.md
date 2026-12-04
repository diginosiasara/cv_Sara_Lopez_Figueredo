# 03 · Cambios aplicados

Todos son reversibles con Git (`git revert` del commit que los incluya). No se ha modificado ninguna URL pública.

| # | Cambio | Ficheros | Cómo comprobarlo |
| --- | --- | --- | --- |
| C1 | `cv-fuente.html` fuera de la carpeta pública | `Sanitario-Administrativo/documents/cv-fuente.html` → `_desarrollo/cv-fuente.html` | `git status` lo muestra como borrado; ya no está en el índice |
| C2 | Fuentes locales en el CV sanitario | `Sanitario-Administrativo/*.html` (11), nuevo `Sanitario-Administrativo/css/fuentes.css` | Pestaña Red del navegador: ninguna petición a `fonts.googleapis.com` ni `fonts.gstatic.com` |
| C3 | Fuentes locales y canonical en proyectos | `informacion-desarrollo/proyectos/index.html`, `assets/css/fuentes.css`, `assets/fonts/space-grotesk-*.woff2` | Igual que C2; `<link rel="canonical">` presente |
| C4 | Sitemap completo | `sitemap.xml` (71 URL), `sitemap-index.xml` (lastmod) | `python3 scripts/comprobar_sitio.py` |
| C5 | Asistente antiguo eliminado | `assets/asistente/`, `scripts/construir_indice_asistente.py` | Ninguna página lo cargaba |
| C6 | Índice único con desarrollo y áreas | `modelo-ia/scripts/construir_indice.py`, `modelo-ia/data/indice.js` | 81 páginas, 1.214 fragmentos, 266 cursos |
| C7 | Exportador del portfolio de desarrollo | `informacion-desarrollo/scripts/exportar-conocimiento.mjs`, `modelo-ia/data/fuentes/desarrollo.json` | `node informacion-desarrollo/scripts/exportar-conocimiento.mjs` |
| C8 | Comprobador ampliado | `scripts/comprobar_sitio.py` (excluye `public/` de Vite; error si una página indexable falta en el sitemap; error si un `url()` de un CSS local apunta a un fichero inexistente) | Probado: quitando una URL del sitemap devuelve 1 error; rompiendo una ruta de fuente devuelve error |
| C9 | Flujo de CI | `.github/workflows/calidad.yml` | Pestaña Actions tras el primer push |

## Cambios de la segunda tanda

| # | Cambio | Ficheros | Cómo comprobarlo |
| --- | --- | --- | --- |
| C10 | Fuentes locales en docencia y en el portfolio de desarrollo | `docencia/css/fuentes.css`, `docencia/assets/fonts/`, `informacion-desarrollo/fuentes/` y los `<head>` de ambas páginas | Chromium: 0 peticiones externas; fuentes cargadas (Inter, Fraunces, Sora, JetBrains Mono) |
| C11 | El asistente prioriza el área de la página actual (×1,3, sin filtrar) | `modelo-ia/js/rag.js`, `modelo-ia/js/chat.js`, prueba nueva en `modelo-ia/tests/modelo-ia.test.mjs` | 19 de 19 pruebas |
| C12 | Aviso de IA y de datos sanitarios en el panel | `modelo-ia/js/chat.js`, `modelo-ia/css/modelo-ia.css` | Abrir el asistente: el aviso aparece sobre la nota de teclado |
| C13 | Migas y `BreadcrumbList` en sanitario, docencia y proyectos | `scripts/generar_migas.py`, `scripts/migas.json`, `assets/css/migas.css` y las 3 páginas | Capturas en Chromium; el generador es idempotente |
| C14 | Migas visibles en `blog/index.html` | `blog/index.html` | Comprobador: 0 errores |
| C15 | Check de coherencia de migas | `scripts/comprobar_sitio.py` | Un único `BreadcrumbList`, igual al visible y con `aria-current`; detectó el fallo de C14 |
| C17 | Enlaces de la portada al CV de desarrollo: botón «CV Desarrollo» (hero) y «Desarrollo» (tarjeta «Ver mis CVs»), en el HTML prerenderizado y en `assets/js/app.js` | `index.html`, `assets/js/app.js` | Chromium con y sin JavaScript: 2 enlaces, sin errores de hidratación en consola |
| C18 | `llms.txt` y `llms-full.txt` mencionan el CV de desarrollo | `llms.txt`, `llms-full.txt` | Revisión del texto |
| C19 | Accesibilidad: contraste en docencia y proyectos, orden de encabezados, `aria-label` prohibido y buscadores sin nombre en desarrollo, `<h1>` y puntos de referencia en el asistente | `docencia/index.html`, `docencia/css/*.css`, `informacion-desarrollo/proyectos/assets/*`, `informacion-desarrollo/index.html` y `src/sections/*.tsx`, `modelo-ia/index.html` | `scripts/auditoria_navegador.py --axe`: 0 avisos (ver 13) |
| C20 | Script de auditoría con navegador | `scripts/auditoria_navegador.py` | Se ejecuta con `--rapido` en menos de un minuto |
| C21 | Feed RSS generado: solo artículos indexables y con fecha (34), sin los 7 `noindex` que contenía | `scripts/generar_feed.py`, `blog/feed.xml`, CI | `python3 scripts/generar_feed.py --comprobar` |
| C22 | `og:image` y `twitter:image` en proyectos; título del artículo de e-learning acortado | `informacion-desarrollo/proyectos/index.html`, `blog/el-rol-de-la-persona-formadora-en-e-learning/index.html` | Comprobador |
| C16 | Paso de CI para que las migas estén generadas | `.github/workflows/calidad.yml` | Actions |

## Fuentes sustituidas

| Página | Familias | Origen local |
| --- | --- | --- |
| CV sanitario | Inter, Poppins 600/700 | `assets/fonts/` |
| Docencia | Inter, Fraunces | `assets/fonts/`, `docencia/assets/fonts/` |
| Desarrollo | Atkinson Hyperlegible, JetBrains Mono, Fraunces, Sora | `accesibilidad/fonts/`, `assets/fonts/`, `informacion-desarrollo/fuentes/` |
| Proyectos | Inter, JetBrains Mono, Atkinson Hyperlegible, Space Grotesk 500/700 | `assets/fonts/`, `accesibilidad/fonts/`, `informacion-desarrollo/proyectos/assets/fonts/` |

Comprobado en Chromium (carga de fuentes y peticiones externas). Pendiente de revisión visual por tu parte: confirmar que el aspecto no cambia.

## Resultado de las pruebas

- `scripts/comprobar_sitio.py`: 108 páginas, 71 URL en el sitemap, 0 errores, 0 avisos.
- Pruebas Node del asistente: 19 de 19.
- Índice: todos los artículos del blog tienen área (sanidad 27, desarrollo 20, docencia 15, social 13).

## Qué hacer ahora

1. Revisar el diff, abrir el sitio en local y comprobar visualmente CV sanitario y proyectos.
2. `git rm --cached Sanitario-Administrativo/documents/cv-fuente.html` si Git aún lo conserva (ver 06).
3. Hacer commit y push; comprobar que el flujo de GitHub Actions pasa.
4. En Search Console, reenviar `sitemap-index.xml`.
