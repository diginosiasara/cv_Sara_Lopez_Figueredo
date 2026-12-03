# 06 · Privacidad y seguridad

No es asesoramiento jurídico. Los textos legales definitivos y las bases jurídicas deben revisarlos un profesional de protección de datos.

## Orden de ejecución

| # | Acción | Estado |
| --- | --- | --- |
| P1 | Retirar `cv-fuente.html` de la carpeta pública y del índice | Hecho (falta quitarlo del control de versiones) |
| P2 | Revisar el historial de Git por datos personales | Pendiente |
| P3 | Sustituir Google Fonts por fuentes locales | Hecho (CV sanitario, docencia, desarrollo y proyectos; verificado con Chromium) |
| P4 | Formulario de portada: informar o sustituir `formsubmit.co` | Pendiente de decisión |
| P5 | Aviso de uso de IA y advertencia de datos sanitarios en el asistente | Hecho en el panel; falta repetirlo en la página legal de IA (P6) |
| P6 | Páginas legales propias | Pendiente |
| P7 | Ampliar el consentimiento a blog, docencia y desarrollo | Depende de la analítica (ver 08) |

## P1 · Dejar de versionar `cv-fuente.html`

```bash
git rm --cached Sanitario-Administrativo/documents/cv-fuente.html   # si Git aún lo tiene
git commit -m "Retirar cv-fuente.html del repositorio público"
```

`_desarrollo/` ya está en `.gitignore`, así que el fichero movido no volverá a subirse.

## P2 · Historial de Git

Hallazgo: en 21 de 26 commits hay cadenas con formato de DNI/NIE. No se ha confirmado que sean datos reales (puede haber coincidencias con otros números). **No se reproduce ningún valor en esta documentación.**

1. Comprobar si el repositorio es público y quién lo ha clonado o bifurcado.
2. Localizar las coincidencias sin imprimirlas completas:
   ```bash
   for c in $(git rev-list --all); do git grep -lE "[0-9]{8}[A-HJ-NP-TV-Z]" $c -- "*.html" "*.js" ; done | sort -u
   ```
3. Si son datos reales, reescribir el historial **con autorización expresa** (operación destructiva):
   ```bash
   pip install git-filter-repo
   git clone --mirror <url> respaldo.git          # copia de seguridad previa
   git filter-repo --replace-text expresiones.txt  # expresiones.txt con las cadenas a sustituir (fuera del repositorio)
   git push --force --all && git push --force --tags
   ```
4. Consecuencias: cambian todos los identificadores de commit; hay que volver a clonar en cada equipo; los forks y cachés de terceros pueden conservar los datos. Considerar los datos como expuestos y valorar cambiar los documentos afectados si es posible.
5. Alternativa si no se quiere reescribir: aceptar el riesgo de forma documentada, porque el dato ya está en el historial público.

## P4 · Formulario

- Hoy envía a `formsubmit.co` (servicio de terceros) y el correo de destino es visible en el HTML.
- Opciones: A) mantenerlo añadiendo información de privacidad en el formulario (responsable, finalidad, proveedor, derechos); B) sustituirlo por un enlace `mailto:` sin tratamiento por terceros; C) un servicio con contrato de encargado de tratamiento.
- Recomendación: B si hay poco volumen de contactos; C si se quiere conservar el formulario. Con A, la casilla de aceptación no debe venir premarcada.

## P5 · Aviso de IA

Texto propuesto para mostrar en el asistente:

> Estás hablando con un asistente basado en inteligencia artificial de DigiNOSIA. Sus respuestas se generan automáticamente a partir de la información publicada y pueden contener errores. No introduzcas datos de pacientes ni información sanitaria identificable. Si eliges un proveedor externo (Gemini u OpenRouter), tus mensajes se envían a ese proveedor.

Implementado en `modelo-ia/js/chat.js` (párrafo `#mi-aviso-ia`, visible junto al campo de escritura). Prueba: abrir el asistente en una página nueva y comprobar que el aviso es visible antes de escribir.

## P6 · Páginas legales

Crear `legal/aviso-legal/`, `legal/privacidad/`, `legal/cookies/` y `legal/ia/` (carpetas con `index.html`), enlazadas desde el pie de todas las páginas. Contenidos mínimos:

- Aviso legal: titular, contacto, condiciones de uso, propiedad intelectual.
- Privacidad: responsable, finalidades, bases jurídicas, proveedores y transferencias, plazos, derechos y reclamación ante la AEPD.
- Cookies: inventario **real** de cookies y almacenamiento local (nombre, proveedor, finalidad, duración, consentimiento).
- IA: proveedores, datos que se envían, conservación (hoy las conversaciones viven en la pestaña, en `sessionStorage`).

Hoy la información de privacidad es una sección dentro del CV sanitario (`#ct-priv`): se puede reutilizar como punto de partida.

## Seguridad

- Ninguna clave en el código: comprobado, y el comprobador lo vigila.
- GitHub Pages no permite configurar cabeceras HTTP (CSP, HSTS). Solo serían posibles con un dominio propio detrás de un servicio que las añada; no es prioritario.
- Revisar periódicamente dependencias de `informacion-desarrollo/` (`npm audit`) y de `modelo-ia/`.
