# Modelos empaquetados en la web

Aquí van los pesos de los modelos de la **IA integrada** si decides empaquetarlos (así el asistente no tiene que descargarlos de Hugging Face).
`catalogo.json` lista los que hay; lo mantiene el script:

    python3 modelo-ia/scripts/descargar_modelo.py --listar
    python3 modelo-ia/scripts/descargar_modelo.py llama-3.2-1b

Ejecútalo **en tu ordenador con internet** (desde la raíz del proyecto) y publica la carpeta `modelo-ia/modelos/`.

## Antes de empaquetar, ten en cuenta
- **Tamaño:** un modelo de 1B ocupa del orden de 600–900 MB; el de 0,5B, bastante menos. GitHub Pages admite sitios de hasta ≈1 GB y cada archivo debe ser < 100 MB (los trozos del modelo son pequeños, el script lo comprueba).
- **Repositorio:** los archivos grandes quedan para siempre en el historial de Git; cada cambio de modelo suma. Si no quieres esto, **no empaquetes**: el asistente descargará el modelo una sola vez de Hugging Face y lo guardará en el navegador de cada persona.
- **Licencias:** cada modelo tiene la suya (Llama, Gemma, Qwen…). Revisa que permite redistribuirlo desde tu web.
- Sin empaquetar nada, la IA integrada **también funciona**: solo que el primer uso descarga el modelo de Hugging Face (tercero).
