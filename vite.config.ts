import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the site from /EnglishQuest/.
export default defineConfig({
  base: '/EnglishQuest/',
  plugins: [react()],
  // The 3D house (three.js) is one lazily loaded chunk of about 1 MB.
  build: { chunkSizeWarningLimit: 1100 },
})
