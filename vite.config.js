import { defineConfig } from 'vite';

export default defineConfig({
  base: './',            // relative paths: the dist/ folder works on any host or sub-folder
  build: { target: 'es2020' },
});
