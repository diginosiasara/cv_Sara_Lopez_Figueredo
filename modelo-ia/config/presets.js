/* Perfiles predeterminados del chatbot. Se copian al crear un perfil nuevo; puedes editarlos desde «Ajustes». */
window.MODELOIA_PRESETS = [
  { id: 'local', nombre: 'Búsqueda en la web (sin IA)', proveedor: 'local', url: '', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'No necesita nada instalado. Busca en las páginas, el blog y el catálogo de formación y te enseña los fragmentos relevantes.' },
  { id: 'integrada', nombre: 'IA integrada en el navegador (sin instalar nada)', proveedor: 'webllm', url: '', modelo: '', temperatura: 0.3, contexto: 3, usarWeb: true, memoria: 4,
    nota: 'Un modelo pequeño que se ejecuta en tu propio equipo, dentro de esta página, sin programas aparte ni enviar nada fuera. Necesita un navegador con WebGPU y descargar el modelo una sola vez (cientos de MB).' },
  { id: 'chrome', nombre: 'IA integrada de Chrome (Gemini Nano)', proveedor: 'chrome', url: '', modelo: '', temperatura: 0.3, contexto: 3, usarWeb: true, memoria: 4,
    nota: 'Usa el modelo que incluye Chrome en algunos equipos. No hay que instalar nada, pero depende de la versión de Chrome y de tu equipo.' },
  { id: 'ollama', nombre: 'Ollama (en este ordenador)', proveedor: 'ollama', url: 'http://localhost:11434', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'Necesita Ollama en marcha y permitir el origen de esta web (variable OLLAMA_ORIGINS). Mira modelo-ia/local/ para los scripts de arranque.' },
  { id: 'lmstudio', nombre: 'LM Studio (servidor local)', proveedor: 'openai', url: 'http://localhost:1234/v1', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'En LM Studio: pestaña «Developer» → arrancar el servidor y activar «Enable CORS».' },
  { id: 'llamacpp', nombre: 'llama.cpp (llama-server)', proveedor: 'openai', url: 'http://localhost:8080/v1', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'Arranca llama-server con un modelo; si usas --api-key, escríbela abajo.' },
  { id: 'gemini', nombre: 'Google Gemini (clave API propia)', proveedor: 'gemini', url: 'https://generativelanguage.googleapis.com', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'Necesitas tu propia clave de Google AI Studio. Las preguntas y los fragmentos de la web que se envíen como contexto viajan a Google.' },
  { id: 'openrouter', nombre: 'OpenRouter (clave API propia)', proveedor: 'openai', url: 'https://openrouter.ai/api/v1', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'Necesitas tu propia clave. Las preguntas viajan a OpenRouter y al modelo que elijas.' },
  { id: 'otro', nombre: 'Otro servidor compatible con OpenAI (p. ej. Antigravity si lo ofrece)', proveedor: 'openai', url: '', modelo: '', temperatura: 0.3, contexto: 4, usarWeb: true, memoria: 6,
    nota: 'Google Antigravity es un entorno de desarrollo, no un servidor de modelos. Si el programa que uses expone una API compatible con OpenAI (/v1/chat/completions), escribe aquí su dirección.' }
];
