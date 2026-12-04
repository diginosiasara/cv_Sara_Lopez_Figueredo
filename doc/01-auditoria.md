# 01 · Auditoría verificada

Base: ZIP con 1.298 ficheros, 110 páginas HTML y 26 commits. Se analizó el código, no la web en línea.

## Rutas reales

| Área | Ruta | Observaciones |
| --- | --- | --- |
| Portada | `/` | App React con contenido ya renderizado |
| Administración sanitaria | `/Sanitario-Administrativo/` | CV + catálogo de 266 cursos |
| Docencia | `/docencia/` | Acreditación FPE |
| Desarrollo | `/informacion-desarrollo/` | App Vite + React + TypeScript compilada a un solo archivo |
| Blog | `/blog/` | 75 artículos y 10 páginas de tema |
| Rutas del Alma | `/rutas-del-alma/` | `noindex` |
| Asistente | `/modelo-ia/` | `noindex`; widget en 91 páginas |
| Social | no existe | Solo contenido en el blog |

## Hallazgos principales

| # | Hallazgo | Estado tras esta intervención |
| --- | --- | --- |
| H1 | `Sanitario-Administrativo/documents/cv-fuente.html` publicado, versionado e indexado por el asistente, aunque el README decía que se había retirado | Movido a `_desarrollo/` (ignorado por Git). Falta `git rm --cached` (ver 06) |
| H2 | `/informacion-desarrollo/` y su subpágina de proyectos no estaban en el sitemap | Añadidas; nuevo check del comprobador |
| H3 | `informacion-desarrollo/proyectos/index.html` sin canonical y con Google Fonts | Canonical y `og:url` añadidos; fuentes autoalojadas |
| H4 | Google Fonts en 11 páginas de `Sanitario-Administrativo/`, en `docencia/` (Fraunces, Inter) y en `informacion-desarrollo/` (Atkinson, JetBrains Mono, Fraunces, Sora). **Corrección:** la auditoría inicial solo localizó las del CV sanitario y proyectos | Todas sustituidas por fuentes locales; comprobado con Chromium: 0 peticiones externas |
| H5 | Dos generadores de índice idénticos; el asistente antiguo no lo carga ninguna página | Eliminados `assets/asistente/` y `scripts/construir_indice_asistente.py` |
| H6 | El índice no incluía `informacion-desarrollo/` ni indicaba el área de cada página | Incluido; campo `a` en cada página |
| H7 | README citaba `.github/workflows/calidad.yml`, que no existía | Creado |
| H8 | Falsos errores del comprobador por la carpeta `public/` de Vite | Excluida del análisis |
| H9 | 21 de los 75 artículos con `noindex` | Pendiente de decisión (ver 05) |
| H10 | Cadenas con formato DNI/NIE en 21 de 26 commits (README hablaba de 2) | Pendiente: revisión y, si procede, reescritura del historial (ver 06) |
| H11 | Analítica solo en portada y CV sanitario | Pendiente (ver 08) |
| H12 | Formulario de portada envía a `formsubmit.co` con correo visible | Pendiente de decisión (ver 06) |
| H13 | No hay páginas legales propias ni aviso de IA | Pendiente (ver 06) |
| H14 | Migas ausentes en sanitario, docencia, proyectos y desarrollo; `blog/index.html` tenía `BreadcrumbList` sin migas visibles | Hecho en sanitario, docencia, proyectos y blog; pendiente en desarrollo (ver H15 y 07) |
| H15 | `informacion-desarrollo/index.html` es la salida compilada; el `index.html` fuente de Vite (con `src/main.tsx`) no está en el repositorio, así que `npm run build` no reproduce la página tal como está publicada | Pendiente: localizar el fuente (puede estar en `_desarrollo/` o en otro equipo) |
| H16 | El asistente no avisaba de que es IA ni de no introducir datos de pacientes | Aviso añadido al panel |
| H17 | `blog/feed.xml` hecho a mano: 38 artículos, de los que 7 tienen `noindex`, y faltaban 23 de los 54 indexables | Generado con `scripts/generar_feed.py`: 34 artículos indexables con fecha; 20 indexables siguen fuera por no tener fecha (ver 05) |
| H18 | `informacion-desarrollo/proyectos/` sin `og:image`; título del artículo de e-learning de 93 caracteres | Imagen social añadida; título acortado a 56 |

## Lo que ya estaba bien (no tocar)

- Breadcrumbs visibles y `BreadcrumbList` en los 75 artículos y las 10 páginas de tema.
- Consentimiento con Consent Mode v2 en portada y CV; analítica solo tras aceptar.
- Fuentes locales en la portada; asistente con RAG local y modelos en navegador; ninguna clave en el código (el usuario introduce las suyas).
- Comprobador de calidad con detección de DNI/NIE, claves, `noindex` en sitemap y frescura del índice.

## No verificado

Visibilidad del repositorio, tráfico e indexación reales (Search Console), comportamiento de la web publicada, la compilación de la app de desarrollo (`vite build`), precios de servicios y las acreditaciones de Sara en el ámbito social.
