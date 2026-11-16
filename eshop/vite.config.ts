import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Single-origin deployment: in production the eshop storefront is served
// from the main platform's origin under the `/eshop/` sub-path (the platform
// build copies eshop's dist into <platform-dist>/eshop). So the built assets
// must be requested with a `/eshop/` prefix.
//
// `base` is driven by an env var so local dev stays at the root (`/`), where
// the Vite dev server serves the app at http://localhost:5173/ and proxies
// `/api` to the price-discovery backend. Set VITE_BASE=/eshop/ at build time
// (the platform build does this) to emit sub-path-relative asset URLs.
//
// A trailing slash is required by Vite for a directory base.
const base = process.env.VITE_BASE || '/'

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5173,
    // Proxy API calls to the price-discovery backend. In single-origin mode,
    // PD is mounted inside tradenxt-server at /eshop-api on port 3000.
    // The frontend uses /api/* paths, which are rewritten to /eshop-api/*.
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        rewrite: (path) => path.replace(/^\/api/, '/eshop-api'),
      },
    },
  },
})
