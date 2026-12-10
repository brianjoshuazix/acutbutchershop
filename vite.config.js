import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const expandedRoute = (server) => { server.middlewares.use((request, response, next) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/expandedview' && ['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(302, { Location: `/expandedview/${url.search}` });
    response.end();
    return;
  }
  next();
}); };

export default defineConfig({
  plugins: [{ name: 'expanded-view-route', configureServer: expandedRoute, configurePreviewServer: expandedRoute }],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        expandedview: fileURLToPath(new URL('./expandedview/index.html', import.meta.url)),
      },
    },
  },
});
