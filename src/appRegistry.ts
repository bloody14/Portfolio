import type { AppId } from './data/verified/types.ts';
import type { AppComponent, AppComponentMap } from './os/registry.ts';
import { AboutApp } from './apps/about/AboutApp.tsx';

export type DynamicAppLoader = () => Promise<{ default: AppComponent }>;

export const ROUTE_COMPONENT_LOADERS: Readonly<Record<AppId, DynamicAppLoader>> = {
  about: () => Promise.resolve({ default: AboutApp }),
  projects: async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp }),
  resume: async () => ({ default: (await import('./apps/resume/ResumeApp.tsx')).ResumeApp }),
  terminal: async () => ({ default: (await import('./apps/terminal/TerminalApp.tsx')).TerminalApp }),
  'backend-studio': async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp }),
  'system-design': async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp }),
  'rag-lab': async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp }),
  'agent-mcp-studio': async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp }),
  'llm-studio': async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp })
};

export async function loadAppComponentById(appId: AppId): Promise<AppComponent> {
  const loaded = await ROUTE_COMPONENT_LOADERS[appId]();
  return loaded.default;
}

export async function preloadAppComponentMap(appId: AppId): Promise<AppComponentMap> {
  if (appId === 'about') {
    return { about: AboutApp };
  }
  const loaded = await loadAppComponentById(appId);
  return { about: AboutApp, [appId]: loaded };
}
