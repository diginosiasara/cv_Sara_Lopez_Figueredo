# 10 · Hoja de ruta

Estado: ✔ hecho · ◻ pendiente · ⏸ bloqueado por decisión.

## Fase 0 · Corregir lo publicado

| ID | Tarea | Estado | Depende de |
| --- | --- | --- | --- |
| F0-1 | Retirar `cv-fuente.html` de la carpeta pública | ✔ | |
| F0-2 | Dejar de versionarlo (`git rm --cached`) | ◻ | F0-1 |
| F0-3 | Fuentes locales en CV sanitario y proyectos | ✔ | |
| F0-4 | Canonical de proyectos | ✔ | |
| F0-5 | Sitemap con desarrollo y proyectos | ✔ | |
| F0-6 | Comprobador sin falsos errores y con check de sitemap | ✔ | |
| F0-7 | Flujo de CI | ✔ | |
| F0-9 | Autoalojar todas las fuentes (CV, docencia, desarrollo, proyectos) | ✔ | |
| F0-8 | Revisar el historial de Git | ⏸ | Preguntas 5 y visibilidad del repositorio |

## Fase 1 · Un solo conocimiento

| ID | Tarea | Estado | Depende de |
| --- | --- | --- | --- |
| F1-1 | Eliminar asistente y generador duplicados | ✔ | |
| F1-2 | Incluir desarrollo en el índice | ✔ | |
| F1-3 | Campo de área en cada página | ✔ | |
| F1-4 | El asistente prioriza el área de la página actual | ✔ | F1-3 (ver 04) |
| F1-5 | Prueba de recuperación entre áreas | ✔ | F1-4 |

## Fase 2 · Navegación y SEO de las páginas principales

| ID | Tarea | Estado | Depende de |
| --- | --- | --- | --- |
| F2-1 | `scripts/generar_migas.py` y migas en sanitario, docencia, proyectos y blog | ✔ | |
| F2-2 | Localizar el `index.html` fuente de Vite y añadir migas en la app de desarrollo | ◻ | F2-1 (ver 07) |
| F2-3 | Decidir y aplicar los `noindex` | ⏸ | Pregunta 2 |
| F2-4 | Reescribir títulos y descripciones | ◻ | Pregunta 1 |
| F2-5 | Validar palabras clave con Search Console | ◻ | |
| F2-7 | Feed RSS generado y comprobado en CI | ✔ | |
| F2-8 | Fechas de los 20 artículos sin fecha | ⏸ | Pregunta 7 |
| F2-6 | Limpiar `robots.txt` y sitemaps duplicados en subcarpetas | ◻ | |

## Fase 3 · Medición y legal

| ID | Tarea | Estado | Depende de |
| --- | --- | --- | --- |
| F3-1 | Consentimiento y GTM en blog, docencia y desarrollo | ◻ | |
| F3-2 | Eventos y conversiones (A2 y A3 de 08) | ◻ | F3-1 |
| F3-3 | Aviso de IA en el asistente | ✔ | |
| F3-4 | Páginas legales y enlaces en el pie | ◻ | |
| F3-5 | Formulario: decisión y ajuste | ⏸ | Pregunta 4 |

## Fase 3b · Calidad y accesibilidad

| ID | Tarea | Estado | Depende de |
| --- | --- | --- | --- |
| F3b-1 | Rastreo con navegador de las 105 páginas | ✔ | |
| F3b-2 | Accesibilidad automática (axe) en las páginas clave | ✔ | |
| F3b-3 | Prueba manual con teclado, lector de pantalla y zoom | ◻ | |
| F3b-4 | Minificar o dividir `proyectos/assets/js/app.js` (2 MB) | ◻ | |
| F3b-5 | Probar contraste en modo oscuro y alto contraste | ◻ | |

## Fase 4 · Contenido, campañas y dominio

| ID | Tarea | Estado | Depende de |
| --- | --- | --- | --- |
| F4-1 | Área social | ⏸ | Preguntas 1 y 2 |
| F4-2 | SEM de prueba | ⏸ | F3-2 y pregunta 1 |
| F4-3 | Dominio propio y migración única de URL | ⏸ | Pregunta 3 |
| F4-4 | Calendario editorial (un artículo mensual por área) | ◻ | |

## Criterios globales de aceptación

- `python3 scripts/comprobar_sitio.py`: 0 errores.
- Pruebas Node del asistente: todas pasan.
- Flujo de Actions en verde.
- Sin peticiones a terceros antes del consentimiento.
- Asistente con fuentes de las cuatro áreas desde cualquier página.
