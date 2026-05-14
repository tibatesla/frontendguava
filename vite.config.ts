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
    }),
  ],
  server: {
    // Allows the ngrok host to bypass header security checks
    allowedHosts: [
      'delay-reformer-santa.ngrok-free.dev'
    ],
    // Essential for Hot Module Replacement (HMR) to work over the tunnel
    hmr: {
      host: 'delay-reformer-santa.ngrok-free.dev',
      clientPort: 443,
      protocol: 'wss',
    },
  },
})