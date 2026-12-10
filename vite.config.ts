import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    // CSP (SECURITY §8) has no font-src, so inlined data: fonts would be blocked. Ship every asset as a file.
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    strictPort: true,
    // Architecture §8: Vite dev proxies /api to `wrangler pages dev` on :8788.
    proxy: { '/api': 'http://localhost:8788' },
  },
});
