import type { AppId } from './data/verified/types.ts';
import type { AppComponent, AppComponentMap } from './os/registry.ts';
import { AboutApp } from './apps/about/AboutApp.tsx';
import { ProjectsApp } from './apps/projects/ProjectsApp.tsx';
import { TerminalApp } from './apps/terminal/TerminalApp.tsx';

export type DynamicAppLoader = () => Promise<{ default: AppComponent }>;

export const ROUTE_COMPONENT_LOADERS: Readonly<Record<AppId, DynamicAppLoader>> = {
  about: () => Promise.resolve({ default: AboutApp }),
  projects: () => Promise.resolve({ default: ProjectsApp }),
  terminal: () => Promise.resolve({ default: TerminalApp }),
  resume: async () => ({ default: (await import('./apps/resume/ResumeApp.tsx')).ResumeApp }),
  'backend-studio': () => Promise.resolve({ default: ProjectsApp }),
  'system-design': () => Promise.resolve({ default: ProjectsApp }),
  'rag-lab': () => Promise.resolve({ default: ProjectsApp }),
  'agent-mcp-studio': () => Promise.resolve({ default: ProjectsApp }),
  'llm-studio': () => Promise.resolve({ default: ProjectsApp })
};

export async function loadAppComponentById(appId: AppId): Promise<AppComponent> {
  const loaded = await ROUTE_COMPONENT_LOADERS[appId]();
  return loaded.default;
}

export async function preloadAppComponentMap(appId: AppId): Promise<AppComponentMap> {
  const baseMap: Record<string, AppComponent> = {
    about: AboutApp,
    projects: ProjectsApp,
    terminal: TerminalApp
  };
  if (baseMap[appId] !== undefined) {
    return baseMap as AppComponentMap;
  }
  const loaded = await loadAppComponentById(appId);
  return { ...(baseMap as AppComponentMap), [appId]: loaded };
}
