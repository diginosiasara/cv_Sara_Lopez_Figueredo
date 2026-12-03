# 02 · Registro de decisiones

Formato: opciones → decisión → por qué frente a las otras → cuándo revisarla.

## D1 · URL
- Opciones: A) migrar a rutas limpias (`/sanitaria/`, `/desarrollo/`); B) mantener las actuales; C) mantener hoy y migrar al cambiar de dominio.
- **Decisión: B ahora, C si hay dominio propio.**
- Frente a A: GitHub Pages no ofrece redirecciones 301; los `meta refresh` pierden señal SEO; cambiar rutas rompe 54 artículos del sitemap y enlaces ya publicados.
- Revisar: al contratar dominio propio (única ocasión en que habrá que redirigir de todos modos).

## D2 · Dominio
- Opciones: A) `github.io/cv_Sara_…`; B) repositorio `diginosiasara.github.io`; C) dominio propio.
- **Decisión: C en una fase posterior.** Resuelve `robots.txt`, sitemap y marca. B solo resuelve lo técnico.
- Mientras tanto A es suficiente.

## D3 · Dónde viven los datos del conocimiento
- Opciones: A) PostgreSQL/Supabase con API; B) manifiesto JSON + un generador; C) mantener dos generadores.
- **Decisión: B.**
- Frente a A: el corpus pesa 475 KB; GitHub Pages no ejecuta APIs privadas; una base de datos añade coste, claves y superficie de datos personales.
- Frente a C: dos scripts idénticos acaban divergiendo.
- Revisar A si el corpus pasa de varios miles de fragmentos, si edita más de una persona o si se necesitan conversaciones persistentes.

## D4 · Índice del asistente
- **Decisión:** un solo generador (`modelo-ia/scripts/construir_indice.py`), con campo de área y con desarrollo incluido. Aplicada (ver 03 y 04).

## D5 · Breadcrumbs
- Opciones: A) JavaScript en cliente; B) HTML y JSON-LD estáticos generados; C) nada.
- **Decisión: B**, solo en las páginas principales (el blog ya los tiene). Especificación en 07.

## D6 · SEO
- Orden: sitemap completo (hecho) → decidir `noindex` → títulos y descripciones → limpiar duplicados de `robots.txt`/sitemap en subcarpetas.
- Las palabras clave de los informes son hipótesis: se validan con Search Console antes de reescribir.

## D7 · Analítica y SEM
- **Decisión:** medir primero, pagar después. GTM como único punto de entrada (GA4 cargado desde GTM).

## D8 · Privacidad
- **Decisión:** corregir lo ya publicado antes de añadir infraestructura nueva (banner nuevo, cabeceras HTTP). Orden en 06.

## D9 · Posicionamiento
- **Decisión:** adoptar el mensaje unificado; el perfil social solo con evidencias. Ver 09.

## Decisiones descartadas y motivo

| Propuesta | Motivo |
| --- | --- |
| Reorganizar a `/pages/…` y renombrar rutas | Riesgo SEO sin beneficio proporcional (D1) |
| Supabase + pgvector ahora | Coste y complejidad desproporcionados (D3) |
| Un chatbot por perfil | Solo hay un asistente activo; basta un campo de área |
| Gestor de cookies nuevo | Ya existe consentimiento; falta ampliar su cobertura |
| Lanzar SEM ya | No hay medición en blog, docencia ni desarrollo (D7) |
