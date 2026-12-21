import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [{
    // Convex imports a compiled WebAssembly.Module. Node's native WASM loader
    // instead tries to resolve the wasm-bindgen imports as npm packages.
    load(id) {
      if (id.includes('/password-hash-wasm/') && id.endsWith('.wasm')) {
        const bytes = readFileSync(id).toString('base64')
        return `export default new WebAssembly.Module(Uint8Array.from(atob('${bytes}'), c => c.charCodeAt(0)))`
      }
    },
    name: 'convex-password-wasm'
  }],
  test: {
    environment: 'edge-runtime',
    include: ['app/**/*.test.ts', 'convex/**/*.test.ts', 'server/**/*.test.ts'],
    server: {
      deps: {
        inline: ['convex-test', 'password-hash-wasm']
      }
    }
  }
})
