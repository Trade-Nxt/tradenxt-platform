import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 5176,
    proxy: {
      // Serve eshop at /eshop/ by proxying to the eshop dev server (port 5173)
      // This creates a single-origin dev experience matching production
      '/eshop': {
        target: 'http://localhost:5173',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/eshop/, ''),
        ws: true, // WebSocket support for HMR
      },
    },
  }
})
