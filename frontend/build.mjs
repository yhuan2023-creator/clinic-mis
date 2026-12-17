import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const outDir = fileURLToPath(new URL('../backend/src/main/resources/static', import.meta.url))

// Run Vite programmatically so it never has to bundle this config with esbuild.
// The execution sandbox blocks child-process pipes, and the app is plain JS/CSS.
await build({
  configFile: false,
  root,
  plugins: [
    {
      name: 'sandbox-node-env',
      enforce: 'pre',
      transform(code, id) {
        if (!id.includes('node_modules')) return null
        if (!code.includes('process.env.NODE_ENV')) return null
        return { code: code.replaceAll('process.env.NODE_ENV', '"production"'), map: null }
      }
    },
    vue()
  ],
  esbuild: false,
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  build: {
    outDir,
    emptyOutDir: true,
    minify: false,
    cssMinify: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'axios'],
          element: ['element-plus', '@element-plus/icons-vue']
        }
      }
    }
  }
})
console.log('frontend build completed ->', outDir)
