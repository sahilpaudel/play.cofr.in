import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'github-pages-spa-404',
      closeBundle() {
        const distDir = resolve(__dirname, 'dist');
        const indexHtml = resolve(distDir, 'index.html');
        const notFoundHtml = resolve(distDir, '404.html');
        if (existsSync(indexHtml)) {
          copyFileSync(indexHtml, notFoundHtml);
        }
      },
    },
  ],
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        chain: resolve(__dirname, 'chain.html'),
        fuse: resolve(__dirname, 'fuse.html'),
        slice: resolve(__dirname, 'slice.html'),
        echo: resolve(__dirname, 'echo.html'),
        pulse: resolve(__dirname, 'pulse.html'),
      },
      output: {
        manualChunks(id) {
          if (
            id.includes('/node_modules/react/') ||
            id.includes('/node_modules/react-dom/') ||
            id.includes('/node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (id.includes('/src/data/dict4')) {
            return 'dict4';
          }
          if (id.includes('/src/data/echo/')) {
            if (
              id.includes('curated') ||
              id.includes('elements') ||
              id.includes('countries') ||
              id.includes('natureAndWorld') ||
              id.includes('citiesAndStates') ||
              id.includes('worldCitiesPack2') ||
              id.includes('worldPlacesPack3') ||
              id.includes('worldWondersAndDaily')
            ) {
              return 'echo-data-a';
            }
            return 'echo-data-b';
          }
        },
      },
    },
  },
});
