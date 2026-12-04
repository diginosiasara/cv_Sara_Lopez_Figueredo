@echo off
rem ------------------------------------------------------------------
rem  Arranca Ollama permitiendo que la web de DigiNOSIA lo utilice.
rem  Si tu web está en otra dirección, cambia la línea OLLAMA_ORIGINS.
rem ------------------------------------------------------------------
set OLLAMA_ORIGINS=https://diginosiasara.github.io,http://localhost:8765,http://127.0.0.1:8765
echo Cerrando Ollama si ya estaba abierto...
taskkill /IM "ollama app.exe" /F >nul 2>&1
taskkill /IM ollama.exe /F >nul 2>&1
echo Arrancando Ollama con OLLAMA_ORIGINS=%OLLAMA_ORIGINS%
echo (deja esta ventana abierta mientras uses el asistente)
ollama serve
pause
