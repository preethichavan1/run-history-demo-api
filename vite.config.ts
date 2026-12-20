import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Any request to /api/... is passed on to the API server on port 3001.
    // The browser only ever talks to Vite, so it never needs CORS in development.
    proxy: {
      '/api': 'http://localhost:3001',
    },
    // In an online playground (like KodeKloud) the page is opened through the
    // playground's own web address, so Vite must accept that address.
    // "npm run start:playground" turns this on. On your own computer it stays off.
    allowedHosts: process.env.PLAYGROUND ? true : undefined,
  },
})
