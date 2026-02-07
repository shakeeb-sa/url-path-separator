import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // repository name is url-path-separator
  base: process.env.NODE_ENV === 'production' ? '/url-path-separator/' : '/',
})