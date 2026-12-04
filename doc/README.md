# doc/ · Documentación de ejecución de DigiNOSIA

Carpeta de trabajo creada el 1 de diciembre de 2026 a partir de la auditoría del ZIP `cv_Sara_Lopez_Figueredo.zip`. Recoge qué se encontró, qué decisiones se tomaron y por qué, qué se ha cambiado ya y qué queda por hacer con instrucciones paso a paso.

> Nota: el sitio se publica con GitHub Pages y esta carpeta se sirve como ficheros estáticos (hay `.nojekyll`). No incluyas aquí datos personales, claves ni documentos privados.

## Cómo leerla

| Fichero | Para qué sirve |
| --- | --- |
| `01-auditoria.md` | Hechos verificados en el código (rutas, SEO, asistente, privacidad). |
| `02-decisiones.md` | Cada decisión con sus alternativas y por qué se elige una. |
| `03-cambios-aplicados.md` | Lo ya hecho, fichero por fichero, con cómo comprobarlo y cómo revertirlo. |
| `04-conocimiento-ia.md` | Arquitectura del índice único del asistente y cómo ampliarla. |
| `05-seo-sitemap-noindex.md` | Checklist SEO y revisión de los 21 artículos `noindex`. |
| `06-privacidad-seguridad.md` | Acciones de privacidad con comandos y orden. |
| `07-breadcrumbs-navegacion.md` | Especificación del generador de migas para las páginas principales. |
| `08-analitica-sem.md` | Medición de conversiones y condiciones para lanzar anuncios. |
| `09-posicionamiento-area-social.md` | Mensajes, evidencias necesarias y crear (o no) `/area-social/`. |
| `10-hoja-de-ruta.md` | Tareas con identificador, dependencias, criterio de aceptación y estado. |
| `11-mantenimiento.md` | Comandos de uso diario y lista de comprobación antes de publicar. |
| `13-calidad-navegador.md` | Pruebas con navegador y axe-core, resultados y arreglos de accesibilidad. |
| `12-preguntas-pendientes.md` | Lo que debe decidir Sara para desbloquear las fases siguientes. |

## Estado en una línea

Fase 0 (corregir lo publicado), Fase 1 (índice único con prioridad por área), migas de pan (salvo la app de desarrollo) y aviso de IA **aplicados**; el historial de Git, la analítica, las páginas legales, el área social y las migas de la app de desarrollo están **documentados y pendientes** (ver `10-hoja-de-ruta.md` y `12-preguntas-pendientes.md`).

## Comprobación rápida

```bash
pip install beautifulsoup4 lxml
python3 scripts/comprobar_sitio.py                 # debe terminar con 0 errores
cd modelo-ia && node --test tests/modelo-ia.test.mjs tests/motor-local.test.mjs
```
