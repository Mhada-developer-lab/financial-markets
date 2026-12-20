import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'firebase-auth',
              test: /node_modules[\\/]@firebase[\\/]auth(?:[\\/]|$)/,
              priority: 20,
            },
            {
              name: 'firebase-firestore',
              test: /node_modules[\\/]@firebase[\\/]firestore(?:[\\/]|$)/,
              priority: 20,
            },
            {
              name: 'firebase-storage',
              test: /node_modules[\\/]@firebase[\\/]storage(?:[\\/]|$)/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
})
