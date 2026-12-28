import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: ['chrome111', 'edge111', 'firefox128', 'safari16.4'],
    assetsInlineLimit: 0,
    manifest: true,
    modulePreload: {
      polyfill: false,
      resolveDependencies(_filename, deps) {
        // Keep secondary Release 2-3 lazy studio chunks off the initial `/` preload graph
        return deps.filter((dep) => !dep.includes('studio') && !dep.includes('terminal') && !dep.includes('rag-lab'));
      }
    }
  }
});
