import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Plain CSS. Without this Vite would pick up the website's Tailwind setup from the parent folder.
  css: { postcss: {} },
  server: {
    port: 5174,
    proxy: { '/api': 'http://localhost:4100' },
  },
  preview: {
    port: 4173,
    proxy: { '/api': 'http://localhost:4100' },
  },
});
