# Historial de cambios

## 2026-12-01 — Auditoría, saneamiento y asistente con índice único
### Añadido
- `doc/`: auditoría, decisiones, cambios, hoja de ruta y runbooks.
- `.github/workflows/calidad.yml`: comprobador, pruebas del asistente y exportación al día.
- `informacion-desarrollo/scripts/exportar-conocimiento.mjs` y `modelo-ia/data/fuentes/desarrollo.json`.
- Campo `a` (áreas) en cada página del índice del asistente; `informacion-desarrollo/` incluido.
- `Sanitario-Administrativo/css/fuentes.css` y fuentes de proyectos autoalojadas.
### Cambiado
- `sitemap.xml` con desarrollo y proyectos (71 URL); canonical y `og:url` en proyectos.
- `scripts/comprobar_sitio.py`: ignora `informacion-desarrollo/public/` y exige que toda página indexable esté en el sitemap y que los `url()` de los CSS locales existan.
- `scripts/generar_migas.py`, `scripts/migas.json`, `assets/css/migas.css`: migas y `BreadcrumbList` en sanitario, docencia y proyectos; migas visibles en `blog/index.html`.
- Prioridad por área en `modelo-ia/js/rag.js` (sin filtrar) con prueba; aviso de IA en el panel del asistente.
- Portada: botón «CV Desarrollo» y enlace «Desarrollo» en la tarjeta de CVs (HTML prerenderizado y `assets/js/app.js`); `llms.txt` y `llms-full.txt` incluyen el CV de desarrollo.
- Fuentes autoalojadas también en `docencia/` y `informacion-desarrollo/`.
- `scripts/auditoria_navegador.py` (Chromium + axe-core) y `doc/13-calidad-navegador.md`.
- `scripts/generar_feed.py`: `blog/feed.xml` generado (34 artículos indexables con fecha; antes 38 hechos a mano, 7 con `noindex`); paso de CI `--comprobar`.
- `og:image`/`twitter:image` en `informacion-desarrollo/proyectos/`; título del artículo de e-learning acortado.
### Accesibilidad
- Docencia: contraste de terracota y dorado; proyectos: contraste del menú y orden de encabezados; desarrollo: contadores sin `aria-label` en `<strong>` y buscadores con nombre; asistente: `<h1>` y puntos de referencia.
### Eliminado
- `assets/asistente/` y `scripts/construir_indice_asistente.py` (ninguna página los cargaba).
- Google Fonts en el CV sanitario y en proyectos.
- `cv-fuente.html` de la carpeta pública (movido a `_desarrollo/`).

## 2026-11-30 — Nuevo artículo en el blog
### Añadido
- `blog/el-rol-de-la-persona-formadora-en-e-learning/`: artículo visual sobre dinamización y moderación en e-learning (tema Formación profesional, indexable). Incluye infografía, reloj proporcional de la sesión de 5 fases, diagramas SVG (Community of Inquiry y *weaving*), burbujas de preguntas de profundización, comparativa y bibliografía.
- `assets/css/articulo-visual.css`: componentes nuevos `.vz-clock`, `.vz-fig` (`.vz-venn`, `.vz-weave`), `.vz-bubbles`, `.vz-split` y `.vz-panel--no` (solo añaden clases).
- Registrado en índice del blog, tema, RSS, sitemaps, `llms-full.txt` e índice del asistente (75 entradas).

## 2026-11-10 — Auditoría SEO/AEO
### Añadido
- Portada: descripción, canonical, robots, Open Graph, Twitter Cards, JSON-LD (`Person`, `WebSite`, `ProfilePage`), iconos y manifest en el `<head>`.
- Contenido de la portada renderizado dentro de `#root` (legible sin JavaScript).
- Imagen hero en WebP responsive (`hero-sara-lopez-640/1100/1600`) en lugar de base64 dentro del JS; fuentes autoalojadas (`assets/css/fuentes.css`).
- Imágenes sociales `assets/img/social/home.jpg` y `docencia.jpg`.
- `sitemap.xml`, `sitemap-images.xml`, `sitemap-index.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `humans.txt`, `.well-known/security.txt`, `404.html`, `.nojekyll`, `.gitignore`.
- Aviso de consentimiento y carga de Google Tag Manager solo tras aceptar (`assets/js/analytics-home.js`); enlaces a la política de privacidad en la portada.
- Verificación de Google Search Console (archivo y meta).
### Añadido (blog)
- Botones de compartir, «me gusta» y reacciones +1/−1 en los 74 artículos (`blog-interacciones`), con recuentos compartidos opcionales mediante Firebase (`docs/interacciones-firebase.md`).

### Añadido (portada)
- Catálogo de formación desplegable bajo el botón «Catálogo completo de formación»: 266 cursos por 9 grupos, con buscador y filtro por año.

### Asistente y calidad (15-nov)
- **IA integrada en el navegador** (`modelo-ia/js/motor-local.js`): WebLLM sobre WebGPU y IA de Chrome (Prompt API), sin servidor ni programas aparte. Librería y `.wasm` empaquetados en `vendor/web-llm/`; empaquetado opcional de pesos con `scripts/descargar_modelo.py`; oferta de activación con barra de progreso accesible; ajustes con compatibilidad, descarga y borrado.
- Nuevo módulo `modelo-ia/`: chat con modelos de IA configurables (Ollama, compatibles con OpenAI, Gemini), perfiles, lectura en voz alta, dictado, fuentes citadas, streaming, detener/regenerar/copiar y gestión de errores con alternativa sin IA. Sustituye al asistente de solo búsqueda.
- Comprobador `scripts/comprobar_sitio.py` y flujo de GitHub Actions.

### Rutas del Alma y documentación (14-nov)
- Sección literaria de la portada: botón «Descubrir el universo» hacia la web oficial y nuevo botón a Amazon; botones con estilo propio (el dorado nunca llegó al CSS compilado); nodo `Book` en el JSON-LD; `llms.txt` y `llms-full.txt` actualizados.
- README con las cifras reales del sitemap.

### Seguridad y accesibilidad (14-nov)
- DNI enmascarado en la página y la configuración de docencia.
- Sitemaps sin páginas `noindex` (22 retiradas: Rutas del Alma y 21 artículos del blog; tres de ellos —recursos TIC, comunicar para participar y protocolo para rehabilitar— están destacados en la portada).
- Nuevo panel de accesibilidad en 89 páginas (`accesibilidad/`).

### Privacidad
- `gtag.js` del CV sanitario solo se carga tras aceptar la analítica (antes se descargaba siempre).
- `cv-fuente.html` retirado de la publicación (`_desarrollo/`).

### Cambiado
- Bundle de la portada externalizado a `assets/js/app.js` con `modulepreload` (HTML de 326 KB a ~122 KB y cacheable).
- Enlaces de icono con texto accesible y `title`; el lector de voz no tapa el aviso de analítica.
- El bundle de la portada ya no reescribe `description`, `robots` ni `og:*` en tiempo de ejecución.
- `docencia/`: canonical, robots, Open Graph y Twitter Cards completos; descripciones acortadas.
- `dateModified` del `ProfilePage` en formato ISO 8601 con hora y zona horaria.
- `cv-fuente.html` pasa a `noindex`.
