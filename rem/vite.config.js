import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
export default defineConfig({
  base: './', plugins: [react(), tailwindcss()],
  build: { rollupOptions: { input: Object.fromEntries(['index','properties','property','contact','about','admin'].map(name => [name, resolve(import.meta.dirname, name + '.html')])) } },
  server: { fs: { allow: [resolve(import.meta.dirname, '..')] } },
});
