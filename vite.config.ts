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

// Plugin para copiar assets do public para dist com caminhos corretos
function copyAssets() {
  return {
    name: 'copy-assets',
    writeBundle() {
      const fs = require('fs');
      // Copiar manifest.webmanifest
      if (fs.existsSync(path.resolve(__dirname, 'public/manifest.webmanifest'))) {
        const sourceManifest = fs.readFileSync(
          path.resolve(__dirname, 'public/manifest.webmanifest'),
          'utf-8'
        );
        fs.writeFileSync(
          path.resolve(__dirname, 'dist/manifest.webmanifest'),
          sourceManifest
        );
      }
      // Copiar favicons
      const favicons = ['favicon.svg', 'favicon-192.png', 'favicon-512.png'];
      for (const favicon of favicons) {
        const sourcePath = path.resolve(__dirname, 'public', favicon);
        if (fs.existsSync(sourcePath)) {
          fs.copyFileSync(sourcePath, path.resolve(__dirname, 'dist', favicon));
        }
      }
    },
  };
}

// Plugin para corrigir caminhos no index.html pós-build
function fixHtmlPaths() {
  return {
    name: 'fix-html-paths',
    writeBundle() {
      const fs = require('fs');
      const indexHtml = fs.readFileSync(
        path.resolve(__dirname, 'dist/index.html'),
        'utf-8'
      );
      // Corrigir caminhos de favicon e manifest
      const fixedHtml = indexHtml
        .replace(/href="\/favicon\.svg"/g, 'href="/remote-web-app/favicon.svg"')
        .replace(/href="\/favicon-192\.png"/g, 'href="/remote-web-app/favicon-192.png"')
        .replace(/href="\/favicon-512\.png"/g, 'href="/remote-web-app/favicon-512.png"')
        .replace(/href="\/manifest\.webmanifest"/g, 'href="/remote-web-app/manifest.webmanifest"');
      fs.writeFileSync(
        path.resolve(__dirname, 'dist/index.html'),
        fixedHtml
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/remote-web-app/',

  plugins: [
    tailwindcss(),
    generate404Page(),
    copyAssets(),
    fixHtmlPaths(),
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