import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three')) return 'three-vendor'
            if (id.includes('gsap') || id.includes('lenis')) return 'motion-vendor'
            if (id.includes('framer-motion')) return 'framer-vendor'
            if (id.includes('lucide-react')) return 'icons-vendor'
          }
        },
      },
    },
  },
})
