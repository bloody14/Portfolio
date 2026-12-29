import { hydrateRoot } from 'react-dom/client';
import './styles/main.css';
import { App } from './App.tsx';
import { loadAppComponentById, preloadAppComponentMap } from './appRegistry.ts';
import { resolveAppFromRoute } from './lib/urlSafety.ts';

interface HydrationErrorRecord {
  readonly message: string;
  readonly componentStack: string;
}

declare global {
  interface Window {
    __portfolioHydrationErrors?: HydrationErrorRecord[];
  }
}

async function boot(): Promise<void> {
  const rootEl = document.getElementById('root');
  if (rootEl === null) {
    throw new Error('Root element #root is missing.');
  }
  const ssgRoute = rootEl.dataset.ssgRoute ?? window.location.pathname;
  const appId = resolveAppFromRoute(ssgRoute);
  const routeComponents = await preloadAppComponentMap(appId);

  window.__portfolioHydrationErrors = [];

  hydrateRoot(
    rootEl,
    <App ssgRoute={ssgRoute} routeComponents={routeComponents} loadAppComponent={loadAppComponentById} />,
    {
    identifierPrefix: 'os-',
    onRecoverableError(error, errorInfo) {
      const msg = error instanceof Error ? error.message : String(error);
      window.__portfolioHydrationErrors?.push({
        message: msg,
        componentStack: errorInfo.componentStack ?? ''
      });
      console.error('[hydrateRoot:onRecoverableError]', msg, errorInfo.componentStack);
    }
  });
}

void boot();
