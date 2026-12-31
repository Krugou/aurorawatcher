import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Puts the version of the newest release, kept in the root package.json, on the page. */
const showVersion = () => ({
  name: 'show-version',
  transformIndexHtml: (html: string) =>
    html.replace(
      /(<small\s+data-version[^>]*>)/,
      `$1v${JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version}`,
    ),
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    showVersion(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw-custom.ts',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'Revontulivahti',
        short_name: 'Revontulivahti',
        description: 'Reaaliaikainen revontulien seuranta',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        categories: ['weather', 'utilities'],
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
        screenshots: [
          {
            src: 'pwa-512x512.png', // Placeholder, ideally actual screenshots
            sizes: '512x512',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Real-time Aurora Dashboard',
          },
          {
            src: 'pwa-192x192.png', // Placeholder
            sizes: '192x192',
            type: 'image/png',
            label: 'Mobile View',
          },
        ],
      },
      devOptions: {
        enabled: mode !== 'e2e',
        type: 'module',
      },
    }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  base: mode === 'development' || mode === 'e2e' ? '/' : '/aurorawatcher/', // Assumes repository name is 'aurorawatcher' for GitHub Pages
  server: {
    port: 3005,
  },
  preview: {
    port: 3005,
  },
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toLocaleString()),
  },
  esbuild: {
    drop: mode === 'production' ? ['debugger'] : [],
    pure: mode === 'production' ? ['console.log', 'console.debug', 'console.trace'] : [],
  },
}));
