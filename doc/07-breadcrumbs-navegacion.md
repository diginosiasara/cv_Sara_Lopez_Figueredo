# 07 · Breadcrumbs en las páginas principales

## Situación

Los 75 artículos y las 10 páginas de tema ya tienen migas visibles y `BreadcrumbList`. Faltan en sanitario, docencia, desarrollo y proyectos. La portada no las necesita.

## Estado

| Página | Estado |
| --- | --- |
| Artículos, temas del blog y Rutas del Alma | Ya tenían migas y `BreadcrumbList` |
| `blog/index.html` | Migas visibles añadidas (tenía solo el JSON-LD) |
| Sanitario, docencia y proyectos | Hecho con `scripts/generar_migas.py` |
| `informacion-desarrollo/` | Pendiente (ver más abajo) |
| Portada | No necesita migas |

## Uso del generador

```bash
python3 scripts/generar_migas.py     # idempotente
```

- Configuración: `scripts/migas.json` (cada página con su trail: nombre y ruta del sitio, `null` en la página actual).
- Inserta `<nav class="migas">` como primer hijo de `<main>`, entre los marcadores `<!--migas:inicio-->` y `<!--migas:fin-->`, y un `<script type="application/ld+json" id="ld-migas">` antes de `</head>`.
- Estilos: `assets/css/migas.css`, que hereda color y tipografía de cada página y neutraliza estilos heredados de enlaces.
- Para una página nueva: añadirla a `migas.json` y ejecutar el generador. No enlazar a páginas inexistentes; `/area-social/` solo cuando exista.
- El comprobador exige: un único `BreadcrumbList`, igual al visible, con `aria-current`.

## Pendiente: `informacion-desarrollo/index.html`

Es la salida compilada de una app React. Hay un obstáculo previo: **el `index.html` fuente de Vite no está en el repositorio** (el que hay no contiene `src/main.tsx`), así que `npm run build` no reproduce la página publicada.

1. Localizar el `index.html` fuente (quizá en `_desarrollo/` o en otro equipo) y guardarlo en `informacion-desarrollo/` junto al resto del código, o mover la salida compilada a otro nombre.
2. Aplicar en él los mismos cambios de fuentes que ya tiene la salida (`fuentes/fuentes.css`, sin Google Fonts).
3. Añadir las migas como componente en `src/` (Inicio › Desarrollo informático) y su JSON-LD en el `<head>` del fuente.
4. `npm install && npm run build` y copiar la salida sobre `informacion-desarrollo/index.html`.
5. Ejecutar el comprobador.

Hasta entonces no se añade JSON-LD sin migas visibles: los datos estructurados deben coincidir con lo que ve el usuario.

## Aceptación

- Migas visibles y JSON-LD coincidentes (comprobado automáticamente).
- 0 errores en `comprobar_sitio.py`.
- Navegación correcta en móvil y sin JavaScript.
- Rich Results Test y Schema Markup Validator sin errores (comprobación manual tras publicar).
- No garantiza que Google muestre las migas en los resultados.
