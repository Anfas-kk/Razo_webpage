import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createCatalogApiMiddleware } from './server/catalogApi.js';

function razoCatalogPlugin() {
  const middleware = createCatalogApiMiddleware(process.cwd(), { base: '/Razo_webpage/' });
  return {
    name: 'razo-catalog-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  base: '/Razo_webpage/',
  plugins: [react(), razoCatalogPlugin()],
  server: {
    port: 3000,
    open: false,
    host: true
  }
});
