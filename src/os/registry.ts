import type { ComponentType } from 'react';
import type { AppId, IntegrityTier } from '../data/verified/types.ts';

export interface AppDescriptor {
  readonly id: AppId;
  readonly label: string;
  readonly windowTitle: string;
  readonly routePath: string;
  readonly integrityTier: IntegrityTier | null;
  readonly shortcutCategory: 'core' | 'systems' | 'ai-lab';
}

export type AppComponent = ComponentType<{
  readonly onOpenApp?: (id: AppId) => void;
  readonly onOpenContact?: () => void;
}>;

export type AppComponentMap = Readonly<Partial<Record<AppId, AppComponent>>>;

export const APP_DESCRIPTORS: readonly AppDescriptor[] = [
  { id: 'about', label: 'About Me', windowTitle: 'About Me — Personal Developer OS', routePath: '/', integrityTier: null, shortcutCategory: 'core' },
  { id: 'projects', label: 'Projects', windowTitle: 'Project Studio — Verified Case Studies', routePath: '/projects', integrityTier: null, shortcutCategory: 'core' },
  { id: 'resume', label: 'Resume', windowTitle: 'Resume & Achievements', routePath: '/resume', integrityTier: null, shortcutCategory: 'core' },
  { id: 'terminal', label: 'Terminal', windowTitle: 'portfolio-sh (Simulated Terminal)', routePath: '/terminal', integrityTier: 'simulated_demonstration', shortcutCategory: 'systems' },
  { id: 'backend-studio', label: 'Backend', windowTitle: 'Backend Engineering Workspace', routePath: '/labs/backend', integrityTier: 'educational_visualization', shortcutCategory: 'systems' },
  { id: 'system-design', label: 'Sys Design', windowTitle: 'System Design & Architecture Studio', routePath: '/labs/system-design', integrityTier: 'educational_visualization', shortcutCategory: 'systems' },
  { id: 'rag-lab', label: 'RAG Lab', windowTitle: 'Generative AI & RAG Lab', routePath: '/labs/rag', integrityTier: 'working_local_demonstration', shortcutCategory: 'ai-lab' },
  { id: 'agent-mcp-studio', label: 'Agents & MCP', windowTitle: 'AI Agent & MCP Studio', routePath: '/labs/agents-mcp', integrityTier: 'simulated_demonstration', shortcutCategory: 'ai-lab' },
  { id: 'llm-studio', label: 'LLM Studio', windowTitle: 'AI, DL & LLM Engineering Studio', routePath: '/labs/llm', integrityTier: 'working_local_demonstration', shortcutCategory: 'ai-lab' }
];
