import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import sitemap from 'vite-plugin-sitemap'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sitemap({
      hostname: 'https://guavaresortbutere.com',
      dynamicRoutes: [
        '/',
        '/rooms',
        '/dining',
        '/experience',
        '/corporate',
        '/gallery',
        '/about',
        '/contact',
        '/terms-of-service',
        '/privacy-policy',
        '/faq'
      ],
      // REMOVE outDir if it's there, or ensure it is 'dist'
      // By default, it uses the Vite build output directory
    }),
  ],
})