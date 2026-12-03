# modelo-ia · asistente de DigiNOSIA con lectura en voz alta y modelos de IA configurables

Módulo autónomo del proyecto. Pone en todas las páginas el botón con el avatar y, al pulsarlo, abre un chat que **busca en el contenido de la web** y puede **responder con una IA que se ejecuta dentro del propio navegador, sin instalar nada** (IA integrada), o con un modelo externo (Ollama, LM Studio, llama.cpp, Google Gemini, OpenRouter u otro servidor compatible con OpenAI). Puede **leer las respuestas en voz alta** y **dictarse por voz**. Funciona sin servidor propio: todo ocurre en el navegador de quien lo usa.

También hay una versión a pantalla completa: `modelo-ia/index.html` (o `#asistente` al final de cualquier dirección abre el chat flotante).

## Primeros pasos (3 maneras de usarlo)

| Modo | Qué necesitas | Qué ocurre con tus preguntas |
|---|---|---|
| **Búsqueda en la web** (por defecto) | Nada | No salen de tu navegador |
| **IA integrada en el navegador** (WebGPU) | Un navegador moderno (Chrome/Edge) con tarjeta gráfica compatible. Descarga única del modelo | Se ejecuta en tu equipo; no sale nada |
| **IA integrada de Chrome** (Gemini Nano) | Chrome reciente de escritorio con la función disponible | Se ejecuta en tu equipo |
| **Ollama / LM Studio / llama.cpp** (en tu ordenador) | El programa instalado y en marcha | Van a tu propio ordenador |
| **Gemini / OpenRouter** (nube) | Tu propia clave API | Van a ese proveedor |

Todo se elige en **⚙ Ajustes → Perfil de configuración**. Puedes tener **varios perfiles** (por ejemplo «Ollama en casa» y «Gemini») y cambiar entre ellos; se pueden duplicar, exportar e importar (las exportaciones **nunca incluyen claves**).

## IA integrada: sin Ollama ni programas aparte
Al abrir el asistente, si tu equipo lo permite, te ofrece **«Activar la IA integrada»**. Un clic crea el perfil, prepara el modelo (con barra de progreso) y a partir de ahí responde con un modelo pequeño que corre **dentro de la página**, en tu equipo.

**Cómo funciona**
- Usa [WebLLM](https://github.com/mlc-ai/web-llm) (Apache-2.0) sobre **WebGPU**. La librería (`vendor/web-llm/index.js`) y las librerías `.wasm` de los modelos recomendados van **empaquetadas en la web**; no se carga nada de CDN para el código.
- Los **pesos del modelo** pueden venir de dos sitios:
  1. **Descarga única de Hugging Face** (por defecto, no hay que hacer nada): la primera vez se descargan (cientos de MB) y quedan guardados en el navegador de cada persona. Es una petición a un tercero (Hugging Face ve la IP).
  2. **Empaquetados en tu web** (`modelo-ia/modelos/`): ejecuta una vez `python3 modelo-ia/scripts/descargar_modelo.py llama-3.2-1b` **en tu ordenador con internet** y publica la carpeta. Mira `modelos/LEEME.md`: límite de ≈1 GB del sitio, 100 MB por archivo y licencias de cada modelo.
- Modelos disponibles (elige en Ajustes): Llama 3.2 · 1B (recomendado), Gemma 3 · 1B, Qwen 2.5 · 0,5B y 1,5B, Llama 3.2 · 3B. El asistente elige solo la variante f16 o f32 según tu tarjeta gráfica.
- Se ejecuta en un hilo aparte (Web Worker) para no bloquear la página. Los avisos de progreso se anuncian a lectores de pantalla.
- **IA de Chrome (Gemini Nano)**: si tu Chrome la ofrece, se puede usar sin descargar nada nuestro; Chrome gestiona su modelo.

**Limitaciones que conviene conocer (sin adornos)**
- **Necesita WebGPU** y un equipo con memoria gráfica suficiente (Llama 3.2 · 1B pide ≈0,9–1,1 GB). En móviles y equipos antiguos puede no funcionar; entonces el asistente sigue buscando en la web.
- **Calidad:** son modelos pequeños. Con el contexto de la web y las citas contestan razonablemente a preguntas sobre el contenido, pero pueden equivocarse o redactar con torpeza en español. Compruébalo con las fuentes que muestra.
- **Primer uso lento:** descargar y preparar el modelo tarda desde segundos hasta varios minutos según conexión y equipo.
- **Solo por http(s)**, no abriendo `index.html` desde el disco (los módulos de navegador y WebGPU lo exigen).
- **No está probado con modelos reales en este proyecto:** las pruebas automáticas usan una librería y una GPU simuladas, y la librería real se ha verificado cargando y fallando con elegancia sin WebGPU. Antes de publicar, **pruébalo tú en tu equipo** con tu modelo.

### Ollama (recomendado para privacidad)
1. Instala Ollama y descarga un modelo, por ejemplo `ollama pull llama3.2` (elige uno que tu equipo pueda mover).
2. Permite el origen de la web: ejecuta `local/iniciar-ollama.bat` (Windows) o `local/iniciar-ollama.sh` (macOS/Linux), o define de forma permanente la variable `OLLAMA_ORIGINS` con la dirección de la web (`https://diginosiasara.github.io`) y reinicia Ollama.
3. En el asistente: Ajustes → «Nuevo…» → plantilla **Ollama** → **Probar conexión**. Detecta los modelos instalados y elige el primero.
4. Si el navegador te pregunta si esta web puede acceder a dispositivos de tu red local, **acepta**. Safari bloquea estas conexiones: usa Chrome, Edge o Firefox.

### LM Studio / llama.cpp
- **LM Studio**: pestaña *Developer* → arranca el servidor y activa **Enable CORS**. Plantilla «LM Studio» (`http://localhost:1234/v1`).
- **llama.cpp**: `llama-server -m modelo.gguf` → plantilla «llama.cpp» (`http://localhost:8080/v1`).

### Google Gemini y OpenRouter (en la nube)
Necesitas **tu propia clave**. Se guarda **solo en la pestaña** (se olvida al cerrarla) salvo que marques «Recordar la clave en este navegador». **No pongas nunca una clave tuya en un perfil que vayan a usar otras personas.** Con estos motores, tus preguntas y los fragmentos de la web usados como contexto viajan al proveedor.

### Google Antigravity y otros
Antigravity es un **entorno de desarrollo**, no un servidor de modelos: el chat no puede «detectarlo». Si el programa que uses expone una API compatible con OpenAI (`/v1/chat/completions`), usa la plantilla **«Otro servidor compatible con OpenAI»** y escribe su dirección.

## Cómo responde con IA
1. Busca en el índice de la web los fragmentos más relevantes (por defecto 4).
2. Se los envía al modelo con instrucciones para **contestar solo con ese contexto**, **citar [1], [2]…** y no inventar. Puedes editar las instrucciones en Ajustes.
3. Muestra la respuesta en streaming, con las **fuentes** (enlaces a las páginas) y botones para escuchar, copiar y pedir otra respuesta.
4. Si no hay nada relevante en la web, **no llama al modelo**: lo dice y propone otras palabras (así no inventa).
5. Si el motor falla, explica el problema y **ofrece buscar en la web sin IA**.

> Un modelo pequeño puede equivocarse aunque tenga contexto. Las citas permiten comprobarlo. No es una fuente de consejo médico.

## Voz y accesibilidad
- **Escuchar**: cada respuesta tiene su botón (pausar/seguir/detener). Ajustes: lectura automática, voz, velocidad.
- **Dictado**: botón del micrófono. El navegador puede enviar el audio a su servicio de reconocimiento (en Chrome, a Google). El texto se revisa antes de enviarlo.
- Teclado: **Intro** envía · **Mayús+Intro** salto de línea · **Esc** cierra. Foco gestionado al abrir/cerrar y al cambiar de pantalla.
- Lectores de pantalla: las respuestas se anuncian al terminar (no durante el streaming). Si usas NVDA/JAWS/VoiceOver, **desactiva la lectura automática** para evitar solapes.
- Tamaño del texto del chat (A−/A+), modo oscuro, movimiento reducido y compatibilidad con el panel «Accesibilidad» del sitio (zoom y alto contraste).
- Auditoría con axe-core (WCAG 2.0/2.1/2.2 A y AA + buenas prácticas): ver `tests/axe_modelo_ia.py`.

## Privacidad y seguridad
- Perfiles y preferencias: `localStorage` de tu navegador. Conversación: `sessionStorage` (solo esa pestaña). Claves: ver arriba.
- «Borrar todos los datos» en Ajustes lo elimina todo.
- El texto del modelo **nunca se inserta como HTML**: se interpreta un Markdown reducido y se construye con nodos DOM; los enlaces `javascript:` y similares se descartan.
- No hay analítica, ni servidor propio, ni envío de conversaciones a DigiNOSIA.

## Estructura
```
modelo-ia/
├── index.html              chat a pantalla completa
├── css/modelo-ia.css
├── js/
│   ├── motor-local.js      IA integrada: WebLLM (WebGPU) e IA de Chrome
│   ├── lanzador.js         único script en cada página: crea el botón y carga el resto al abrir
│   ├── config.js           perfiles, claves, preferencias (almacenamiento)
│   ├── proveedores.js      Ollama · compatible OpenAI · Gemini (streaming, errores, modelos)
│   ├── rag.js              búsqueda en el índice y contexto para el modelo
│   ├── markdown.js         Markdown reducido y seguro
│   ├── voz.js              lectura en voz alta y dictado
│   ├── ajustes.js          pantalla de ajustes
│   └── chat.js             conversación
├── config/presets.js       plantillas de perfil (añade aquí las tuyas)
├── vendor/web-llm/         librería WebLLM + worker + librerías .wasm + modelos.json (catálogo)
├── modelos/                pesos de modelos empaquetados (opcional) + catalogo.json
├── data/                   avatar.webp · indice.js (generado)
├── local/                  scripts para arrancar Ollama con CORS
├── scripts/construir_indice.py
└── tests/                  lógica (npm test), e2e, e2e_ia_integrada y axe
```

## Mantenimiento
- **Actualizar el índice** cuando cambies páginas, artículos o cursos: `python3 modelo-ia/scripts/construir_indice.py` (requiere `beautifulsoup4` y `lxml`) y publica `modelo-ia/data/indice.js`. Pesa ≈453 KB (≈121 KB comprimido) y solo se descarga cuando empiezas a escribir.
- **Añadir un motor**: implementa `modelos()` y `chat()` en `js/proveedores.js` (mismo contrato que los existentes), añade su valor en `config.js` (`proveedores`) y una opción en `ajustes.js`.
- **Actualizar WebLLM o el catálogo**: copia la nueva `lib/index.js` a `vendor/web-llm/` y ejecuta `node modelo-ia/scripts/exportar_catalogo_webllm.mjs` (genera `modelos.json`); descarga los `.wasm` nuevos con `descargar_modelo.py`.
- **Pruebas**: `cd modelo-ia && npm test` (lógica: motores con servidores simulados, búsqueda, Markdown, voz, perfiles) y `python3 tests/e2e_modelo_ia.py` (navegador real con Ollama, voz y micrófono simulados; necesita `pip install playwright` y `playwright install chromium`).

## Problemas frecuentes
| Síntoma | Causa y solución |
|---|---|
| «No se ha podido conectar con Ollama» | Ollama parado, `OLLAMA_ORIGINS` sin la dirección de la web, o el navegador bloqueó el acceso a la red local (acéptalo). Prueba `http://localhost:11434` en el navegador. |
| Error 403 de Ollama | El origen no está permitido: usa `local/iniciar-ollama.*`. |
| «Modelo no encontrado» | `ollama pull <nombre>` o elige uno con «Detectar modelos». |
| Safari no conecta | Bloquea contenido mixto hacia `localhost`: usa Chrome, Edge o Firefox. |
| No hay voces en español | Instala una voz en tu sistema operativo; el navegador solo usa las disponibles. |
| Responde con datos antiguos | El índice está desactualizado: regenéralo. |

| La IA integrada no arranca | Sin WebGPU o sin memoria gráfica suficiente: elige un modelo menor en Ajustes o usa la búsqueda. Comprueba `chrome://gpu`. |
| «No se pudo descargar el modelo» | Sin conexión o bloqueo de Hugging Face; empaqueta el modelo en la web (`modelos/LEEME.md`). |

## Licencias
WebLLM: Apache-2.0 (`vendor/web-llm/LICENSE`). Cada modelo mantiene la suya (Llama, Gemma, Qwen…): revísala antes de redistribuirlo desde tu web.
