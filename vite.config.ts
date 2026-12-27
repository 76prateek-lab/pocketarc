import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'

/** `vite preview` sends the headers Cloudflare Pages will, so the browser tests run under the real policy. */
function cloudflareHeaders(): Plugin {
  return {
    name: 'cloudflare-headers',
    configurePreviewServer(server) {
      const rules: { prefix: string; lines: string[] }[] = []
      for (const line of readFileSync('public/_headers', 'utf8').split('\n')) {
        if (line.startsWith('/')) rules.push({ prefix: line.trim().replace(/\*$/, ''), lines: [] })
        else if (line.startsWith('  ')) rules.at(-1)?.lines.push(line.trim())
      }
      server.middlewares.use((request, response, next) => {
        for (const { prefix, lines } of rules) if (request.url?.startsWith(prefix)) for (const line of lines) {
          if (line.startsWith('! ')) response.removeHeader(line.slice(2))
          else response.setHeader(line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim())
        }
        next()
      })
    },
  }
}

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    cloudflareHeaders(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      devOptions: {
        enabled: true,
      },
      manifest: {
        name: 'PocketArc',
        short_name: 'PocketArc',
        description: 'A private, offline-first Game Boy Advance library and player.',
        id: '/app',
        start_url: '/app',
        scope: '/',
        theme_color: '#F1F3F2',
        background_color: '#F1F3F2',
        display: 'standalone',
        orientation: 'any',
        categories: ['games', 'utilities'],
        icons: [
          { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,data,wasm}'],
        globIgnores: ['**/*.{gba,gb,gbc,sav,state}', 'brand/share.png'],
      }
    })
  ]
})
