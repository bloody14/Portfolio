import type { AppId } from './data/verified/types.ts';
import type { AppComponent, AppComponentMap } from './os/registry.ts';

export type DynamicAppLoader = () => Promise<{ default: AppComponent }>;

export const ROUTE_COMPONENT_LOADERS: Readonly<Record<AppId, DynamicAppLoader>> = {
  about: async () => ({ default: (await import('./apps/about/AboutApp.tsx')).AboutApp }),
  projects: async () => ({ default: (await import('./apps/projects/ProjectsApp.tsx')).ProjectsApp }),
  terminal: async () => ({ default: (await import('./apps/terminal/TerminalApp.tsx')).TerminalApp }),
  resume: async () => ({ default: (await import('./apps/resume/ResumeApp.tsx')).ResumeApp }),
  'backend-studio': async () => ({
    default: (await import('./apps/labs/BackendStudioApp.tsx')).BackendStudioApp
  }),
  'rag-lab': async () => ({
    default: (await import('./apps/labs/RagStudioApp.tsx')).RagStudioApp
  }),
  'agent-mcp-studio': async () => ({
    default: (await import('./apps/labs/AgentLabApp.tsx')).AgentLabApp
  }),
  'llm-studio': async () => ({
    default: (await import('./apps/labs/LlmStudioApp.tsx')).LlmStudioApp
  }),
  personal: async () => ({
    default: (await import('./apps/personal/PersonalApp.tsx')).PersonalApp
  })
};

export async function loadAppComponentById(appId: AppId): Promise<AppComponent> {
  const loaded = await ROUTE_COMPONENT_LOADERS[appId]();
  return loaded.default;
}

export async function preloadAppComponentMap(appId: AppId): Promise<AppComponentMap> {
  if (appId === 'about') {
    const [about, projects, terminal] = await Promise.all([
      loadAppComponentById('about'),
      loadAppComponentById('projects'),
      loadAppComponentById('terminal')
    ]);
    return { about, projects, terminal };
  }
  const [about, projects, terminal, target] = await Promise.all([
    loadAppComponentById('about'),
    loadAppComponentById('projects'),
    loadAppComponentById('terminal'),
    loadAppComponentById(appId)
  ]);
  return { about, projects, terminal, [appId]: target };
}
