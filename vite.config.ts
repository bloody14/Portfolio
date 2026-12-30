import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { normalizeBasePath } from './src/lib/urlSafety.ts';

const PORTFOLIO_BASE_PATH = normalizeBasePath(process.env['PORTFOLIO_BASE_PATH']);

function rewritePublicFontsCssPlugin(basePath: string): Plugin {
  return {
    name: 'rewrite-public-fonts-base',
    enforce: 'pre',
    transform(code, id) {
      if (basePath !== '/' && id.replaceAll('\\', '/').endsWith('/src/styles/fonts.css')) {
        return code.replaceAll('url("/fonts/', `url("${basePath}fonts/`);
      }
      return null;
    }
  };
}

const PREVIEW_CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  'frame-src https://open.spotify.com',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');

const LAZY_APP_PREFIXES = [
  'aboutapp',
  'projectsapp',
  'terminalapp',
  'resumeapp',
  'backendstudioapp',
  'ragstudioapp',
  'agentlabapp',
  'llmstudioapp',
  'personalapp',
  'studiochrome'
];

export default defineConfig({
  base: PORTFOLIO_BASE_PATH,
  plugins: [rewritePublicFontsCssPlugin(PORTFOLIO_BASE_PATH), react(), tailwindcss()],
  preview: {
    headers: {
      'Content-Security-Policy': PREVIEW_CSP,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    }
  },
  build: {
    target: ['chrome111', 'edge111', 'firefox128', 'safari16.4'],
    assetsInlineLimit: 0,
    manifest: true,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/scheduler')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
          return undefined;
        }
      }
    },
    modulePreload: {
      polyfill: false,
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => {
          const lower = dep.toLowerCase();
          return !LAZY_APP_PREFIXES.some((prefix) => lower.includes(prefix));
        });
      }
    }
  }
});
