import type { AppId } from './types.ts';

export interface TourStepDescriptor {
  readonly id: string;
  readonly stepNumber: number;
  readonly title: string;
  readonly description: string;
  readonly simulationNote?: string;
  readonly desktopTargetId: string;
  readonly mobileTargetId: string;
  readonly appToOpen?: AppId;
  readonly requireMobileHome?: boolean;
}

export const PORTFOLIO_TOUR_STEPS: readonly TourStepDescriptor[] = [
  {
    id: 'desktop-overview',
    stepNumber: 1,
    title: 'Desktop Overview',
    description:
      'Welcome to Personal Developer OS. Instead of a static scroll page, this interactive computer workspace organizes Kundan Kumar’s profile, projects, AI engineering demonstrations, and resume into familiar application windows.',
    desktopTargetId: 'desktop-workspace',
    mobileTargetId: 'mobile-home-hero',
    requireMobileHome: true
  },
  {
    id: 'open-close-apps',
    stepNumber: 2,
    title: 'Opening & Closing Applications',
    description:
      'Click any folder or app icon along the left desktop column (or tap tiles on mobile) to open an application. Close or minimize windows anytime using the top-left window buttons.',
    desktopTargetId: 'desktop-icons',
    mobileTargetId: 'mobile-apps-grid',
    requireMobileHome: true
  },
  {
    id: 'window-controls-dock',
    stepNumber: 3,
    title: 'Window Controls & Floating Dock',
    description:
      'Drag window title bars to arrange multiple windows side by side, double-click title bars to maximize, or use the bottom Dock to focus, minimize, and restore open apps with a single click.',
    desktopTargetId: 'floating-dock',
    mobileTargetId: 'mobile-quick-dock'
  },
  {
    id: 'launcher-terminal',
    stepNumber: 4,
    title: 'Quick Search Launcher & Terminal',
    description:
      'Press Ctrl/Cmd+K or click Search to jump to any program instantly. Want a command-line walkthrough? Open Terminal (portfolio-sh) to run safe, read-only commands like about, projects, and skills.',
    simulationNote: 'Terminal runs a safe simulated allowlist with zero OS shell execution.',
    desktopTargetId: 'top-search',
    mobileTargetId: 'top-search'
  },
  {
    id: 'about-expertise',
    stepNumber: 5,
    title: 'About Me & Technical Skills Explorer',
    description:
      'Explore Kundan Kumar’s education (B.Tech CSE, NIMS University 2027), engineering approach, and Domains A–I covering Backend Engineering, Deep Learning, Transformers, RAG, Agents, and DevOps Basics.',
    desktopTargetId: 'window-about',
    mobileTargetId: 'window-about',
    appToOpen: 'about'
  },
  {
    id: 'projects-studio',
    stepNumber: 6,
    title: 'Projects Studio & Lifecycle Statuses',
    description:
      'Filter between Verified, In Progress, Prototype, and Planned cards. AssetFlow AI (In Progress) and SIH Next Route (Prototype) stay honestly separated from promoted verified work until code and benchmarks are finalized.',
    desktopTargetId: 'window-projects',
    mobileTargetId: 'window-projects',
    appToOpen: 'projects'
  },
  {
    id: 'engineering-studios',
    stepNumber: 7,
    title: 'Backend, RAG, Agent & LLM Studios',
    description:
      'Try four hands-on educational labs: test JWT/RBAC, Redis caching, and DevOps CI/CD in Backend Studio, hybrid document ranking in RAG Studio, schema boundaries in Agent Lab, and GPU VRAM estimation in LLM Lab.',
    simulationNote: 'These four studios are deterministic local demonstrations—no paid external AI APIs or backend server.',
    desktopTargetId: 'window-rag-lab',
    mobileTargetId: 'window-rag-lab',
    appToOpen: 'rag-lab'
  },
  {
    id: 'personal-corner',
    stepNumber: 8,
    title: 'Personal Corner, Mini Games & Music',
    description:
      'Switch gears inside Personal Corner with offline Snake, Memory Match, and 2048 games plus an official Spotify Playlist embed slot (placeholder shown until playlist link is supplied).',
    desktopTargetId: 'window-personal',
    mobileTargetId: 'window-personal',
    appToOpen: 'personal'
  },
  {
    id: 'resume-contact',
    stepNumber: 9,
    title: 'Resume PDF, SIH Certificates & Contact',
    description:
      'Download the temporary resume PDF, view Smart India Hackathon Participation & Nomination certificates, ask questions in the top-bar Assistant (Ask), or open verified Email, GitHub, and LinkedIn channels.',
    desktopTargetId: 'window-resume',
    mobileTargetId: 'window-resume',
    appToOpen: 'resume'
  }
];
