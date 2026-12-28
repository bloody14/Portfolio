import { loadAppComponentById } from './appRegistry.ts';
import { WorkspaceShell } from './os/components/WorkspaceShell.tsx';
import type { AppComponentMap } from './os/registry.ts';

export interface AppProps {
  readonly ssgRoute: string;
  readonly routeComponents: AppComponentMap;
}

export function App({ ssgRoute, routeComponents }: AppProps) {
  return (
    <WorkspaceShell
      ssgRoute={ssgRoute}
      routeComponents={routeComponents}
      loadAppComponent={loadAppComponentById}
    />
  );
}
