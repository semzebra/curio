import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  // caminhos relativos: o app funciona em qualquer subpasta de uma hospedagem estática
  base: './',
  // sintaxe aceita por Chrome 87+ e Safari 14+: celulares Android mais antigos ainda abrem
  build: { target: ['chrome87', 'safari14', 'firefox78'] },
  plugins: [
    react(),
    VitePWA({
      // 'prompt': uma versão nova nunca troca o app no meio do uso
      registerType: 'prompt',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'Curió',
        short_name: 'Curió',
        description: 'Cada figura ganha voz.',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'any',
        background_color: '#edf0f3',
        theme_color: '#edf0f3',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
});
