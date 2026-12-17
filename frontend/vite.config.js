import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  // Sandbox blocks child-process pipes; plain JS/CSS does not need esbuild.
  esbuild: false,
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://127.0.0.1:8080', changeOrigin: true } }
  },
  build: {
    outDir: '../backend/src/main/resources/static',
    emptyOutDir: true,
    minify: false,
    cssMinify: false
  }
})
