import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The proxy keeps the request path (`/api/…`), so the target is the API's origin without `/api`. */
const apiOrigin = (url: string | undefined) =>
  (url ?? 'http://localhost:5115').replace(/\/+$/, '').replace(/\/api$/, '');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss()],
    envPrefix: ['VITE_', 'API_URL'],
    resolve: {
      alias: { '@': fromRoot('./src') },
    },
    server: {
      port: 5174,
    },
  };
});
