import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import { site } from './src/config/site.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

function privacyPolicyRoutingAndTokens() {
  const rewrite = (req, _res, next) => {
    if (req.url) {
      const qIndex = req.url.indexOf('?');
      const pathname = qIndex >= 0 ? req.url.slice(0, qIndex) : req.url;
      const search = qIndex >= 0 ? req.url.slice(qIndex) : '';
      if (pathname === '/privacy-policy' || pathname === '/privacy-policy/') {
        req.url = '/privacy-policy.html' + search;
      }
    }
    next();
  };

  return {
    name: 'privacy-policy-routing-and-tokens',
    transformIndexHtml(html) {
      return html.replace(/\{\{(\w+)\}\}/g, (match, key) => (key in site ? site[key] : match));
    },
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  base: './',            // relative paths: the dist/ folder works on any host or sub-folder
  plugins: [privacyPolicyRoutingAndTokens()],
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        privacyPolicy: resolve(__dirname, 'privacy-policy.html'),
      },
    },
  },
});
