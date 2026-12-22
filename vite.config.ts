import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/nyc-toll-tracker-3d/',
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
