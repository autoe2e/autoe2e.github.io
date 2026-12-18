import { defineConfig } from 'vite'

export default defineConfig({
  base: '/autoe2e-website/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
