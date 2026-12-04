# 05 · SEO, sitemap y `noindex`

## Hecho

- `/informacion-desarrollo/` y `/informacion-desarrollo/proyectos/` en el sitemap (71 URL en total).
- Canonical y `og:url` en la página de proyectos.
- `sitemap-index.xml` con `lastmod` actualizado.
- El comprobador falla si una página indexable con canonical propia no está en el sitemap.

## Feed RSS y fechas de los artículos

`blog/feed.xml` se genera ahora con `python3 scripts/generar_feed.py` a partir de las tarjetas de `blog/index.html`. Incluye solo artículos indexables (presentes en `sitemap.xml`), de más reciente a más antiguo, con la fecha de `<time datetime>`. El CI falla si el feed no está al día (`--comprobar`).

**Pendiente:** 20 artículos indexables no tienen fecha de publicación en su tarjeta ni en su JSON-LD (`datePublished`), así que no entran en el feed. Sin fecha tampoco se puede declarar `datePublished` a Google. Hace falta la fecha real de cada uno; no se ha inventado ninguna. Para añadirla: poner `<time class="post-card__date" datetime="AAAA-MM-DD">` en su tarjeta de `blog/index.html` y `datePublished` en su JSON-LD, y ejecutar `python3 scripts/generar_feed.py`.

Los 20 artículos: `codificacion-cie-10-uf6-legislacion-y-normativa`, `del-lenguaje-a-la-mente`, `derechos-y-deberes-en-teleasistencia`, `eres-un-formador-del-siglo-xx-o-del-xxi`, `escribir-codigo-con-ia-eso-es-lo-de-menos`, `fisiologia-respiratoria-volumenes-y-capacidades-pulmonares`, `ia-local-mas-que-un-modelo-una-arquitectura-completa`, `la-salud-tambien-se-construye-desde-la-gestion-y-la-tecnologia`, `llevas-anos-entendiendo-mal-que-es-un-embedding`, `los-5-libros-de-registro-de-la-teleasistencia`, `mi-compromiso-como-docente-de-fp-en-desarrollo`, `mi-hipotesis-de-futuro-una-carrera-como-mapa-de-conexiones`, `mi-trayectoria-no-ha-sido-lineal`, `no-todas-las-llamadas-de-teleasistencia-son-iguales`, `que-hay-detras-de-una-simple-llamada-de-teleasistencia`, `que-significa-realmente-aprender-a-desarrollar-paginas-web`, `tema-1-sistemas-de-informacion-sanitaria`, `una-agenda-bien-gestionada-puede-salvar-vidas`, `una-llamada-puede-marcar-la-diferencia-entre-soledad-y-seguridad`, `una-sola-palabra-puede-marcar-la-diferencia`.

## Pendiente (en este orden)

1. **Decidir los `noindex`** (tabla siguiente).
2. **Títulos y descripciones** de portada, sanitario, docencia, desarrollo y blog. Propuestas en `09`. La portada aún se titula «Sanidad, Tecnología y Formación».
3. **Validar palabras clave** con Search Console (consultas reales), Keyword Planner y Trends antes de reescribir. Las listas de los informes son hipótesis.
4. **Limpiar duplicados** en subcarpetas: `Sanitario-Administrativo/` e `informacion-desarrollo/` tienen `robots.txt` y `sitemap.xml` que los rastreadores no leen (solo se leen en la raíz del host). Conservar los ficheros `google*.html` si Search Console los usa para verificar propiedades. Si no se usan, borrarlos.
5. **Dominio propio** (decisión D2): con él se corrigen `robots.txt`, sitemap y canonical de una sola vez.

## Los 21 artículos con `noindex`

Clasificación automática por nombre: «apoyo» = resúmenes para LinkedIn y material gráfico (razonable mantener fuera); «revisar» = parece contenido original.

| Slug | Título | Área | Propuesta |
| --- | --- | --- | --- |
| aprender-ia-una-nueva-forma-de-pensar | Aprender IA: una nueva forma de pensar | desarrollo | revisar |
| calidad-de-la-documentacion-clinica-resumen-en-linkedin | Calidad de la documentación clínica: resumen en LinkedIn | sanidad | apoyo |
| codificacion-clinica-material-grafico-de-apoyo | Codificación clínica: material gráfico de apoyo | sanidad | apoyo |
| comunicar-para-participar-competencia-digital | Comunicar para participar: competencia digital en comunicación y colaboración | docencia | revisar |
| documentos-clinicos-publicacion-de-presentacion | Documentos clínicos: publicación de presentación | sanidad | revisar |
| dos-embeddings-con-la-misma-forma-significados-distintos | Dos embeddings con la misma forma, significados distintos | desarrollo | revisar |
| edadismo-en-el-entorno-sanitario | Edadismo en el entorno sanitario | sanidad | revisar |
| el-concepto-que-hace-que-todo-cobre-sentido | El concepto que hace que todo cobre sentido | desarrollo | revisar |
| el-edadismo-como-determinante-de-salud | El edadismo como determinante de salud | sanidad | revisar |
| envejecer-toda-una-vida | Envejecer no es solo cumplir años: es toda una vida | sanidad | revisar |
| envejecimiento-saludable-recursos-y-herramientas | Envejecimiento saludable: clasificar recursos y herramientas para evaluar su impacto | sanidad | revisar |
| esta-cambiando-la-forma-de-ensenar-desarrollo-web | ¿Está cambiando la forma de enseñar desarrollo web? | docencia | revisar |
| estamos-preparados-para-el-reto-del-envejecimiento | ¿Estamos preparados para el reto del envejecimiento? | social | revisar |
| organizacion-sanitaria-publicacion-de-presentacion | Organización sanitaria: publicación de presentación | sanidad | revisar |
| protocolo-para-rehabilitar-sin-sesgo-estadistico | Rehabilitar sin sesgo estadístico: la edad no es un pronóstico | sanidad | revisar |
| puede-una-ia-detectar-cuando-le-estas-tomando-el-pelo | ¿Puede una IA detectar cuando le estás tomando el pelo? | desarrollo | revisar |
| que-hace-efectiva-una-llamada-de-teleasistencia | ¿Qué hace efectiva una llamada de teleasistencia? | social | revisar |
| quienes-hacen-posible-la-teleasistencia | ¿Quiénes hacen posible la teleasistencia? | social | revisar |
| recursos-tic-landing-page-educativa-con-gamificacion | Recursos TIC para crear una landing page educativa con gamificación | docencia | revisar |
| seleccion-de-codigos-cie-material-grafico-de-apoyo | Selección de códigos CIE: material gráfico de apoyo | sanidad | apoyo |
| sistemas-de-informacion-material-grafico-de-apoyo | Sistemas de información: material gráfico de apoyo | sanidad | apoyo |

Notas:
- Solo 3 llevan área `social` por su página de tema; otros 5 de «revisar» tratan envejecimiento y edadismo, temas afines al ámbito social pero clasificados en sanidad.
- Para indexar un artículo: quitar `noindex` del `<meta name="robots">`, añadir la URL al sitemap y ejecutar el comprobador. Es mejor hacerlo por lotes pequeños y vigilar Search Console.
- Antes de indexar, comprobar que no duplica otro artículo (mismo tema, mismas palabras clave) para evitar canibalización.

## Reglas de aceptación

- Ninguna página `noindex` en el sitemap (ya comprobado).
- Toda página indexable en el sitemap (ya comprobado).
- Un único `<h1>`, un único `BreadcrumbList` por página y descripciones distintas entre páginas.
