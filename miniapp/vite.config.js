import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const api = 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    allowedHosts: true, // ngrok domenlari uchun
    proxy: {
      '/api': api,
      '/uploads': api,
    },
  },
  preview: {
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': api,
      '/uploads': api,
    },
  },
});
