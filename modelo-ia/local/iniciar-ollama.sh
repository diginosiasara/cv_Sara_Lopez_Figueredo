#!/usr/bin/env sh
# Arranca Ollama permitiendo que la web de DigiNOSIA lo utilice (macOS / Linux).
# Si tu web está en otra dirección, cambia OLLAMA_ORIGINS.
export OLLAMA_ORIGINS="https://diginosiasara.github.io,http://localhost:8765,http://127.0.0.1:8765"
echo "Arrancando Ollama con OLLAMA_ORIGINS=$OLLAMA_ORIGINS"
echo "(deja esta terminal abierta mientras uses el asistente)"
exec ollama serve
