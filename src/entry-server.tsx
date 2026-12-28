import { renderToString } from 'react-dom/server';
import { App } from './App.tsx';
import type { AppComponentMap } from './os/registry.ts';
import { resolveAppFromRoute } from './lib/urlSafety.ts';
import { AboutApp } from './apps/about/AboutApp.tsx';
import { ProjectsApp } from './apps/projects/ProjectsApp.tsx';
import { ResumeApp } from './apps/resume/ResumeApp.tsx';
import { TerminalApp } from './apps/terminal/TerminalApp.tsx';
import { PersonalApp } from './apps/personal/PersonalApp.tsx';
import { BackendStudioApp } from './apps/labs/BackendStudioApp.tsx';
import { RagStudioApp } from './apps/labs/RagStudioApp.tsx';
import { AgentLabApp } from './apps/labs/AgentLabApp.tsx';
import { LlmStudioApp } from './apps/labs/LlmStudioApp.tsx';
import type { AppId } from './data/verified/types.ts';

const SYNC_SERVER_COMPONENTS: Readonly<Record<AppId, NonNullable<AppComponentMap[AppId]>>> = {
  about: AboutApp,
  projects: ProjectsApp,
  resume: ResumeApp,
  terminal: TerminalApp,
  'backend-studio': BackendStudioApp,
  'rag-lab': RagStudioApp,
  'agent-mcp-studio': AgentLabApp,
  'llm-studio': LlmStudioApp,
  personal: PersonalApp
};

export function renderRoute(ssgRoute: string): string {
  const appId = resolveAppFromRoute(ssgRoute);
  const routeComponents: AppComponentMap = {
    about: AboutApp,
    projects: ProjectsApp,
    terminal: TerminalApp,
    [appId]: SYNC_SERVER_COMPONENTS[appId]
  };
  return renderToString(<App ssgRoute={ssgRoute} routeComponents={routeComponents} />, {
    identifierPrefix: 'os-'
  });
}
