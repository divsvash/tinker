import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// One knob decides where the site lives. `/` for the dev server and a custom
// domain, `/<repo>/` for a GitHub Pages project page. The Pages workflow fills
// this in from the repository name, so nothing here is tied to one repo.
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
