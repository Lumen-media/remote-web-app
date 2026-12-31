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
  base: '/remote-web-app/',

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
    VitePWA({
      registerType: 'manualUpdate',
      base: '/remote-web-app/',
      manifest: {
        name: 'Lumen PWA Remote',
        short_name: 'Lumen Remote',
        description: 'Remote control for Lumen Desktop',
        start_url: '/remote-web-app/',
        display: 'standalone',
        background_color: 'oklch(0.92 0.015 95)',
        theme_color: 'oklch(0.62 0.15 275)',
        icons: [
          {
            src: 'favicon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
          },
          {
            src: 'favicon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'favicon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
      },
    }),
  ],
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