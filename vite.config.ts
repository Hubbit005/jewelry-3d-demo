import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  base: '/jewelry-3d-demo/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        // Three.js in its own chunk: it loads after first paint and caches across deploys.
        manualChunks: {three: ['three']},
      },
    },
  },
});
