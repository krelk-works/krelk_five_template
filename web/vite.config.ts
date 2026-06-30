import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // ────────────────────────────────────────────────────────────────
  // base: './'  -> IMPRESCINDIBLE en FiveM.
  // El CEF de FiveM sirve los assets desde https://cfx-nui-<resource>/...
  // Con rutas absolutas ("/assets/index.js") el navegador interno NO las
  // resuelve y la UI sale en blanco. Con './' las rutas son relativas y cargan.
  // ────────────────────────────────────────────────────────────────
  base: './',

  build: {
    // Carpeta a la que apunta `ui_page` en fxmanifest.lua (web/build).
    outDir: 'build',
    emptyOutDir: true,

    // No incrustar assets en base64: que se sirvan como archivos reales.
    assetsInlineLimit: 0,

    // Nombres de archivo estables (sin hash): más fácil de referenciar y
    // evita que el caché del CEF se quede con builds antiguas pegadas.
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },

  server: {
    port: 3000,
  },
});
