import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `--mode muestra` genera un solo archivo HTML para enseñar la app sin instalarla.
export default defineConfig(({ mode }) => {
  const muestra = mode === 'muestra';
  return {
    base: './',
    build: { outDir: muestra ? 'dist-muestra' : 'dist' },
    publicDir: muestra ? false : 'public',
    plugins: [
      react(),
      muestra
        ? viteSingleFile()
        : VitePWA({
            registerType: 'prompt',
            includeAssets: ['icono-192.png'],
            workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,webp}'] },
            manifest: {
              name: 'Crono · ¼ Maratón Bolívar - Sucre',
              short_name: 'Crono',
              lang: 'es-CO',
              start_url: './',
              scope: './',
              display: 'standalone',
              orientation: 'portrait',
              background_color: '#ffffff',
              theme_color: '#ffffff',
              icons: [
                { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
              ],
            },
          }),
    ],
  };
});
