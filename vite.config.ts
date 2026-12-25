import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import pkg from './package.json'

export default defineConfig({
  // Relative base so the built app also works when the OTA bundle is loaded
  // from the filesystem (file://...) on Android, not just via the Capacitor
  // local server. Absolute URLs (/assets/...) would 404 under file://.
  base: './',
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@screens': '/src/screens',
      '@lib': '/src/lib',
      '@data': '/src/data',
      '@store': '/src/store',
    },
  },
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        // Split third-party vendor code out of the 2.7 MB app chunk: vendor
        // files stay byte-identical across releases, so the deployed web app
        // keeps them in cache and each OTA/web release ships smaller diffs.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/.test(id)) return 'vendor-react'
          if (/[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils)/.test(id)) return 'vendor-motion'
          if (/[\\/]node_modules[\\/](jspdf|pdfjs-dist|html2canvas|canvg|dompurify)/.test(id)) return 'vendor-pdf'
          return 'vendor'
        },
      },
    },
  },
})
