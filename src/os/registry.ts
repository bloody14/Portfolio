import type { ComponentType } from 'react';
import type { AppId, IntegrityTier } from '../data/verified/types.ts';

export interface AppDescriptor {
  readonly id: AppId;
  readonly label: string;
  readonly windowTitle: string;
  readonly shortDescription: string;
  readonly routePath: string;
  readonly integrityTier: IntegrityTier | null;
  readonly shortcutCategory: 'core' | 'ai-lab' | 'personal';
}

export type AppComponent = ComponentType<{
  readonly onOpenApp?: (id: AppId) => void;
  readonly onOpenContact?: () => void;
  readonly isWindowOccluded?: boolean;
}>;

export type AppComponentMap = Readonly<Partial<Record<AppId, AppComponent>>>;

export const APP_DESCRIPTORS: readonly AppDescriptor[] = [
  {
    id: 'about',
    label: 'About Me',
    windowTitle: 'Finder — About Me',
    shortDescription: 'Developer background, career focus & quick desktop guide.',
    routePath: '/',
    integrityTier: null,
    shortcutCategory: 'core'
  },
  {
    id: 'projects',
    label: 'Projects',
    windowTitle: 'Project Studio',
    shortDescription: 'Verified software & AI engineering case studies.',
    routePath: '/projects',
    integrityTier: null,
    shortcutCategory: 'core'
  },
  {
    id: 'resume',
    label: 'Resume',
    windowTitle: 'Resume & Achievements',
    shortDescription: 'Qualifications, experience & downloadable resume status.',
    routePath: '/resume',
    integrityTier: null,
    shortcutCategory: 'core'
  },
  {
    id: 'terminal',
    label: 'Terminal',
    windowTitle: 'Terminal',
    shortDescription: 'Interactive safe portfolio command console (portfolio-sh).',
    routePath: '/terminal',
    integrityTier: 'simulated_demonstration',
    shortcutCategory: 'core'
  },
  {
    id: 'backend-studio',
    label: 'Backend Studio',
    windowTitle: 'Backend & System Design Studio',
    shortDescription: 'Interactive preview of APIs, caching, databases & scalability.',
    routePath: '/labs/backend',
    integrityTier: 'educational_visualization',
    shortcutCategory: 'ai-lab'
  },
  {
    id: 'rag-lab',
    label: 'RAG Studio',
    windowTitle: 'RAG Studio',
    shortDescription: 'Explore how document search, chunking & citations work.',
    routePath: '/labs/rag',
    integrityTier: 'working_local_demonstration',
    shortcutCategory: 'ai-lab'
  },
  {
    id: 'agent-mcp-studio',
    label: 'Agent Lab',
    windowTitle: 'Agent Lab',
    shortDescription: 'Discover how AI assistants safely plan & call tools.',
    routePath: '/labs/agents-mcp',
    integrityTier: 'simulated_demonstration',
    shortcutCategory: 'ai-lab'
  },
  {
    id: 'llm-studio',
    label: 'LLM & Model Lab',
    windowTitle: 'LLM & Model Lab',
    shortDescription: 'Understand AI model sizes, memory, quantization & speed.',
    routePath: '/labs/llm',
    integrityTier: 'working_local_demonstration',
    shortcutCategory: 'ai-lab'
  },
  {
    id: 'personal',
    label: 'Personal Corner',
    windowTitle: 'Personal Corner — Interests, Music & Games',
    shortDescription: 'Hobbies, music playlist links & offline Snake / Memory games.',
    routePath: '/personal',
    integrityTier: null,
    shortcutCategory: 'personal'
  }
];

export const CANONICAL_APP_IDS: readonly [AppId, ...AppId[]] = [
  'about',
  'projects',
  'resume',
  'terminal',
  'backend-studio',
  'rag-lab',
  'agent-mcp-studio',
  'llm-studio',
  'personal'
];

export const CANONICAL_APP_ID_SET: ReadonlySet<AppId> = new Set<AppId>(CANONICAL_APP_IDS);
