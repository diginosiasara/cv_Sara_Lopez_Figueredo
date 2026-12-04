# 08 · Analítica y SEM

## Estado

- GTM `GTM-TKJF6CM8` solo en `assets/js/analytics-home.js` (portada) y GA4 `G-10T6SVEZJX` solo en el CV sanitario. Ambos esperan al consentimiento (clave `cv-analytics-consent`).
- Blog, docencia y desarrollo no tienen analítica: no se mide nada de ellos.

## Decisión

Usar **GTM como único punto de entrada** y cargar GA4 desde GTM. Evita contar dos veces y simplifica el consentimiento.

## Tareas

| ID | Tarea | Aceptación |
| --- | --- | --- |
| A1 | Cargar el mismo módulo de consentimiento en blog, docencia y desarrollo | Sin aceptar, no hay peticiones a Google; tras aceptar, sí |
| A2 | Definir eventos: clic en correo, clic en teléfono, descarga de CV, clic en proyectos, envío de formulario | Aparecen en GA4 (tiempo real) |
| A3 | Marcar esos eventos como conversiones en GA4 | Visibles en el informe de conversiones |
| A4 | Vincular Search Console y GA4 | Consultas visibles en GA4 |
| A5 | Cuadro de mando mensual (impresiones, clics, CTR, posición, visitas por perfil, descargas, contactos) | Hoja o informe actualizado cada mes |

## Condición para lanzar SEM

Conversiones medidas (A1 a A3) en las páginas de destino y objetivo comercial decidido (ver 12). Con eso:

1. Prueba pequeña de 150 a 250 € al mes, orientativa y no una previsión.
2. Campañas separadas por perfil, empezando por el prioritario. Una intención de búsqueda por grupo.
3. Concordancia exacta y de frase al principio; revisar términos de búsqueda reales antes de ampliar.
4. Palabras negativas por campaña, no globales.
5. Revisión cada dos semanas durante el primer mes.

Los anuncios y palabras clave de los informes previos son propuestas creativas, no resultados comprobados.
