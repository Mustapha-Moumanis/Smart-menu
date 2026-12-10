import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // relative asset URLs so the build can be served from any sub-path
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1600,
    rolldownOptions: {
      input: {
        // landing page
        main: 'index.html',
        // guest menu opened from the table QR code
        menu: 'menu.html',
      },
    },
  },
})
