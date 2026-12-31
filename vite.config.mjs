import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: 'frontend',
  plugins: [tailwindcss()],
  esbuild: { jsx: 'automatic' },
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2023' }
});
