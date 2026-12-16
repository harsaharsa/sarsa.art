import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://www.sarsa.art',
  output: 'static',
  outDir: './dist',
  publicDir: './public',
  compressHTML: false,
  build: { format: 'directory' },
  devToolbar: { enabled: false },
})
