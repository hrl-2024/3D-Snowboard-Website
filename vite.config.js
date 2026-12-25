import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const spaRoutes = ['about', 'projects', 'contact']

// GitHub Pages is a static host: a refresh of /about looks for a real file.
// Emit about.html (served at /about) plus 404.html so the React app can boot.
function githubPagesSpaFallback() {
  let outDir

  return {
    name: 'github-pages-spa-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const indexHtml = resolve(outDir, 'index.html')
      copyFileSync(indexHtml, resolve(outDir, '404.html'))
      for (const route of spaRoutes) {
        copyFileSync(indexHtml, resolve(outDir, `${route}.html`))
      }
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), githubPagesSpaFallback()],
  assetsInclude: ['**/*.glb']
})
