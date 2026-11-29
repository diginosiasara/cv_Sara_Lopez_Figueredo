import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Build en un único index.html (JS y CSS incrustados): se abre con doble clic.
export default defineConfig({ plugins: [react(), viteSingleFile()] });
