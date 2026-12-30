import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Relative asset paths: GitHub Pages serves the app from a sub-folder.
  base: './',
  build: {
    // The first versions with light-dark(). With older targets the build rewrites it.
    cssTarget: ['chrome123', 'safari17.5', 'firefox128'],
  },
})
