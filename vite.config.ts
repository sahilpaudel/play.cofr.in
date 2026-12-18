import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'inline-built-css',
      enforce: 'post',
      generateBundle(_, bundle) {
        const cssAssets = new Map<string, string>();
        for (const [fileName, item] of Object.entries(bundle)) {
          if (item.type === 'asset' && fileName.endsWith('.css') && typeof item.source === 'string') {
            cssAssets.set(`/${fileName}`, item.source);
          }
        }
        if (cssAssets.size === 0) return;

        for (const [fileName, item] of Object.entries(bundle)) {
          if (item.type === 'asset' && fileName.endsWith('.html') && typeof item.source === 'string') {
            let html = item.source;
            for (const [cssHref, cssCode] of cssAssets.entries()) {
              const escapedHref = cssHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
              const linkRegex = new RegExp(
                `<link\\s+rel="stylesheet"[^>]*href="${escapedHref}"[^>]*>`,
                'g',
              );
              html = html.replace(linkRegex, `<style>${cssCode}</style>`);
            }
            item.source = html;
          }
        }

        for (const cssHref of cssAssets.keys()) {
          delete bundle[cssHref.slice(1)];
        }
      },
    },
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
        pregnant: resolve(__dirname, 'are-you-pregnant.html'),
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
