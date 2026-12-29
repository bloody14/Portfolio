import { WorkspaceShell } from './os/components/WorkspaceShell.tsx';
import type { AppComponent, AppComponentMap } from './os/registry.ts';
import type { AppId } from './data/verified/types.ts';

export interface AppProps {
  readonly ssgRoute: string;
  readonly routeComponents: AppComponentMap;
  readonly loadAppComponent?: ((appId: AppId) => Promise<AppComponent>) | undefined;
}

export function App({ ssgRoute, routeComponents, loadAppComponent }: AppProps) {
  return (
    <WorkspaceShell
      ssgRoute={ssgRoute}
      routeComponents={routeComponents}
      {...(loadAppComponent !== undefined ? { loadAppComponent } : {})}
    />
  );
}
