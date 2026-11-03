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
    // API_URL stays server-side (Vite proxy here, `server.mjs` in production): not in the bundle.
    envPrefix: ['VITE_'],
    resolve: {
      alias: { '@': fromRoot('./src') },
    },
    server: {
      // 5173 is the storefront: both can run side by side.
      port: 5174,
      // Same-origin /api in development: the SameSite=Lax cookie is first-party and no CORS is
      // needed. `secure: false` accepts the .NET dev certificate.
      proxy: { '/api': { target: apiOrigin(env.API_URL), changeOrigin: true, secure: false } },
    },
  };
});
