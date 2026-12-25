import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// The site lives in a folder of its own on GitHub Pages.
export default defineConfig({
  base: '/mogoj/',
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', globals: true },
})
