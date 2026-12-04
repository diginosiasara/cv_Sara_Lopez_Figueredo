# 04 · Conocimiento unificado del asistente

## Situación final

```
HTML de las páginas ─┐
catálogo de cursos ──┤
informacion-desarrollo/src/data/*.ts ─ exportar-conocimiento.mjs ─ modelo-ia/data/fuentes/desarrollo.json ─┤
                                                                                                          ▼
                                                modelo-ia/scripts/construir_indice.py ─► modelo-ia/data/indice.js ─► rag.js ─► asistente
```

- Un solo generador y un solo índice. El único widget activo es `modelo-ia/js/lanzador.js` (91 páginas).
- Cada página del índice lleva `a`: lista de áreas (`global`, `sanidad`, `docencia`, `desarrollo`, `social`, `creativo`).
- Las áreas de los artículos se deducen de las páginas de tema (`blog/tema/<tema>/`) mediante la tabla `AREA_TEMA` del generador.
- Cada respuesta puede citar la URL de origen: el índice ya guarda `u` y anclas.

## Mantenimiento

```bash
node informacion-desarrollo/scripts/exportar-conocimiento.mjs   # solo si cambia src/data/*.ts
python3 modelo-ia/scripts/construir_indice.py                   # siempre tras cambiar contenidos
python3 scripts/comprobar_sitio.py                              # valida que el índice está al día
```

El exportador reproduce las plantillas de `docs` de `informacion-desarrollo/src/lib/knowledge.ts`. Si cambias esa lista, actualiza también el exportador. Alternativa futura: que `knowledge.ts` exporte `docs` y el exportador lo importe tras compilarlo.

## Especialización contextual (hecha)

`Rag.ruta` recibe `location.pathname` desde `chat.js`. `Rag.areasActuales()` deduce el área de la página actual: por la entrada del índice (sanitario, docencia, desarrollo, artículos) o por la tabla `AREA_TEMA` en las páginas de tema del blog. La portada y Rutas del Alma no priorizan nada. Si la página pertenece a un área, los fragmentos de esa área multiplican su puntuación por 1,3 (`BONUS_AREA` en `rag.js`).

- Prioriza, no filtra: desde `/informacion-desarrollo/`, una consulta sobre CIE-10 sigue devolviendo fuentes sanitarias.
- `AREA_TEMA` está duplicada en `rag.js` y en `construir_indice.py`. Si cambias una, cambia la otra.
- Prueba: `modelo-ia/tests/modelo-ia.test.mjs`, «RAG: prioriza el área de la página actual…».
- Ajuste: si el efecto es demasiado débil o fuerte, cambia `BONUS_AREA` y revisa la prueba.

## Añadir una sección nueva (por ejemplo, social)

1. Crear la página con su canonical y añadirla al sitemap.
2. En `tipo()` del generador, devolver un tipo nuevo (p. ej. `'Social'`), y en `AREA_TIPO` asociarlo a `['social']`.
3. Ejecutar el generador y el comprobador.
4. Añadir un caso a las pruebas del asistente.

## Reglas de privacidad del conocimiento

- Solo contenido público. `_desarrollo/`, `doc/`, `docs/` y `modelo-ia/` quedan fuera del índice.
- No indexar documentos personales ni fuentes de CV con datos de identificación.
- Las claves de proveedores externos (Gemini, OpenRouter) las introduce el usuario y se guardan en su navegador; nunca en el repositorio.
