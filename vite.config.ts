import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

// Plugin para gerar 404.html como fallback SPA para GitHub Pages
function generate404Page() {
  return {
    name: 'generate-404-page',
    writeBundle() {
      const fs = require('fs');
      const sourceHtml = fs.readFileSync(
        path.resolve(__dirname, 'public/404.html'),
        'utf-8'
      );
      fs.writeFileSync(
        path.resolve(__dirname, 'dist/404.html'),
        sourceHtml
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',  // TESTE: base raiz para ver se é o subpath que tava quebrando

  plugins: [
    tailwindcss(),
    generate404Page(),
    tanstackRouter({
      target: 'react',
      routesDirectory: './src/routes',
      generatedRouteTree: './src/routeTree.gen.ts',
      autoCodeSplitting: true,
      quoteStyle: 'single',
      semicolons: true,
      useHash: true,
    }),
    react({
      jsxImportSource: 'react',
      tsDecorators: false,
      devTarget: 'es2020',
    }),
  ],

  build: {
    target: 'es2020',
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  server: {
    port: 5173,
    strictPort: false,
    allowedHosts: true,
  },
});