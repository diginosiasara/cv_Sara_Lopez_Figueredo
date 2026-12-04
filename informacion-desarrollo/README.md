# CV · Sara López-Figueredo Sainz

`npm install` · `npm run dev` · `npm run build` (salida en `dist/`)

## Arquitectura (una responsabilidad por carpeta)
- `index.html` → SEO (meta, Open Graph, JSON-LD Person), fuentes, fallback `<noscript>`.
- `src/data/` → contenido puro (perfil, competencias, formación, experiencia, proyectos). Editar aquí no toca la UI.
- `src/sections/` → una sección de página por archivo.
- `src/components/` → piezas reutilizables (Header, Panel de accesibilidad, Reveal, ExtLink…).
- `src/hooks/` → comportamiento (preferencias persistentes, scrollspy, lectura en voz alta).
- `src/lib/` → utilidades sin UI (generación del CV).
- `src/styles/` → `tokens` · `base` · `layout` · `components` · `motion` · `a11y`.

## Asistente IA y modelos
- `src/lib/ai.ts` (motores: Ollama, compatible OpenAI, Claude API, modo local), `src/lib/knowledge.ts` (búsqueda en el CV), `src/hooks/useChat.ts`, `src/components/ChatBot.tsx`.
- `public/modelos-ia/` → página de configuración (`index.html`, `modelos.css`, `modelos.js`); se publica en `/modelos-ia/`.
