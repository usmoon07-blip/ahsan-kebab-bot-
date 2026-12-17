import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const api = 'http://localhost:3000';

export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  server: {
    port: 5174,
    proxy: { '/api': api, '/uploads': api },
  },
  preview: {
    port: 5174,
    proxy: { '/api': api, '/uploads': api },
  },
});
