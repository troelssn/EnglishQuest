import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the site from /EnglishQuest/.
export default defineConfig({
  base: '/EnglishQuest/',
  plugins: [react()],
})
