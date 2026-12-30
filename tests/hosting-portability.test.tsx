import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  getAppBasePath,
  normalizeBasePath,
  normalizePathname,
  resolveAppAssetUrl,
  resolveAppFromRoute,
  stripAppBasePath,
  withAppBasePath
} from '../src/lib/urlSafety.ts';
import { answerPortfolioQuestion } from '../src/lib/portfolioAssistant.ts';
import { ResumeApp } from '../src/apps/resume/ResumeApp.tsx';
import { OwnerPortraitFrame } from '../src/components/ui/OwnerPortraitFrame.tsx';
import { WorkspaceShell } from '../src/os/components/WorkspaceShell.tsx';
import { AboutApp } from '../src/apps/about/AboutApp.tsx';
import { ProjectsApp } from '../src/apps/projects/ProjectsApp.tsx';
import { TerminalApp } from '../src/apps/terminal/TerminalApp.tsx';
import { RagStudioApp } from '../src/apps/labs/RagStudioApp.tsx';
import { PersonalApp } from '../src/apps/personal/PersonalApp.tsx';
import { APP_DESCRIPTORS, type AppComponentMap } from '../src/os/registry.ts';
import { validateHtmlCspDocument } from '../scripts/verify-csp-html.ts';

const ALL_SSG_ROUTES: readonly { readonly route: string; readonly expectedApp: string }[] = [
  { route: '/', expectedApp: 'about' },
  { route: '/about', expectedApp: 'about' },
  { route: '/projects', expectedApp: 'projects' },
  { route: '/resume', expectedApp: 'resume' },
  { route: '/terminal', expectedApp: 'terminal' },
  { route: '/labs/backend', expectedApp: 'backend-studio' },
  { route: '/labs/rag', expectedApp: 'rag-lab' },
  { route: '/labs/agents-mcp', expectedApp: 'agent-mcp-studio' },
  { route: '/labs/llm', expectedApp: 'llm-studio' },
  { route: '/personal', expectedApp: 'personal' },
  { route: '/404', expectedApp: 'about' }
];

const ROUTE_COMPONENTS: AppComponentMap = {
  about: AboutApp,
  projects: ProjectsApp,
  terminal: TerminalApp,
  resume: ResumeApp,
  'rag-lab': RagStudioApp,
  personal: PersonalApp
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Task 02.1 — Multi-Host Portability (Cloudflare Pages + GitHub Pages Backup)', () => {
  it('resolves all 11 SSG routes accurately under both root (/) and GitHub Pages (/Portfolio/) base paths', () => {
    expect(normalizeBasePath(undefined)).toBe('/');
    expect(normalizeBasePath('/')).toBe('/');
    expect(normalizeBasePath('/Portfolio')).toBe('/Portfolio/');
    expect(normalizeBasePath('Portfolio/')).toBe('/Portfolio/');
    expect(getAppBasePath()).toBe('/');

    for (const entry of ALL_SSG_ROUTES) {
      // Root host (Cloudflare Pages / AWS / local)
      expect(resolveAppFromRoute(entry.route, '/')).toBe(entry.expectedApp);
      // Subpath host (GitHub Pages: /Portfolio/...)
      const ghRoute = withAppBasePath(entry.route, '/Portfolio/');
      expect(resolveAppFromRoute(ghRoute, '/Portfolio/')).toBe(entry.expectedApp);
      expect(stripAppBasePath(ghRoute, '/Portfolio/')).toBe(entry.route);
    }

    // Direct refresh with trailing slash or /404.html on GitHub Pages
    expect(normalizePathname('/Portfolio/labs/rag/', '/Portfolio/')).toBe('/labs/rag');
    expect(resolveAppFromRoute('/Portfolio/labs/rag/', '/Portfolio/')).toBe('rag-lab');
    expect(normalizePathname('/Portfolio/404.html', '/Portfolio/')).toBe('/404');
    expect(resolveAppFromRoute('/Portfolio/unknown-nested/route', '/Portfolio/')).toBe('about');
  });

  it('prefixes static PDF, images, and history URLs cleanly for root and subpath hosting', () => {
    expect(resolveAppAssetUrl('/resume.pdf', '/')).toBe('/resume.pdf');
    expect(resolveAppAssetUrl('/resume.pdf', '/Portfolio/')).toBe('/Portfolio/resume.pdf');
    expect(resolveAppAssetUrl('/images/profile-matrix.svg', '/Portfolio/')).toBe('/Portfolio/images/profile-matrix.svg');
    expect(resolveAppAssetUrl('/fonts/ibm-plex-mono-latin-400-normal.woff2', '/Portfolio/')).toBe(
      '/Portfolio/fonts/ibm-plex-mono-latin-400-normal.woff2'
    );

    // Public resume & AssetFlow/profile assets exist cleanly on disk for static copy to dist/
    expect(fs.existsSync(path.resolve('public/resume.pdf'))).toBe(true);
    expect(fs.existsSync(path.resolve('public/images/profile-matrix.svg'))).toBe(true);
    expect(fs.existsSync(path.resolve('public/fonts/plus-jakarta-sans-latin-wght-normal.woff2'))).toBe(true);

    render(<ResumeApp />);
    const dl = screen.getByRole('link', { name: /Download Temporary Resume/i });
    expect(dl.getAttribute('href')).toBe('/resume.pdf');

    render(<OwnerPortraitFrame src="/images/profile-matrix.svg" alt="Profile test" />);
    expect(screen.getByAltText('Profile test').getAttribute('src')).toBe('/images/profile-matrix.svg');
  });

  it('validates CSP and SRI across both root (/assets/) and GitHub Pages (/Portfolio/assets/) HTML structures', () => {
    const fakeSri = `sha384-${'A'.repeat(64)}`;
    const cfHtml = `<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css" integrity="${fakeSri}" crossorigin="anonymous"><script type="module" src="/assets/index.js" integrity="${fakeSri}" crossorigin="anonymous"></script></head><body><div id="root"></div></body></html>`;
    const ghHtml = `<!doctype html><html><head><link rel="stylesheet" href="/Portfolio/assets/index.css" integrity="${fakeSri}" crossorigin="anonymous"><script type="module" src="/Portfolio/assets/index.js" integrity="${fakeSri}" crossorigin="anonymous"></script></head><body><div id="root"></div></body></html>`;

    expect(validateHtmlCspDocument(cfHtml, 'cf.html', '/assets/')).toEqual([]);
    expect(validateHtmlCspDocument(ghHtml, 'gh.html', '/Portfolio/assets/')).toEqual([]);
    expect(validateHtmlCspDocument(ghHtml, 'gh-mismatch.html', '/assets/').length).toBeGreaterThan(0);
  });

  it('provides full local assistant and nested route interaction without any external network calls', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const answer = answerPortfolioQuestion('Tell me about NexRoute.');
    expect(answer.providerMode).toBe('local_deterministic');
    expect(answer.answer).toContain('PROTOTYPE');
    expect(fetchSpy).not.toHaveBeenCalled();

    window.history.replaceState(null, '', '/projects');
    render(<WorkspaceShell ssgRoute="/projects" routeComponents={ROUTE_COMPONENTS} />);
    expect(screen.getByRole('heading', { level: 2, name: /AssetFlow AI/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Apps' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /RAG Studio/i }));
    expect(window.location.pathname).toBe('/labs/rag');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('configures Cloudflare Pages _headers, GitHub Pages .nojekyll, and backup workflow without touching AWS workflows', () => {
    expect(APP_DESCRIPTORS).toHaveLength(9);

    const headersFile = fs.readFileSync(path.resolve('public/_headers'), 'utf8');
    expect(headersFile).toContain("connect-src 'self'");
    expect(headersFile).toContain('frame-src https://open.spotify.com');
    expect(headersFile).toContain('X-Frame-Options: DENY');
    expect(headersFile).toContain('/assets/*');
    expect(headersFile).toContain('public, max-age=31536000, immutable');
    expect(headersFile).toContain('/resume.pdf');

    expect(fs.existsSync(path.resolve('public/.nojekyll'))).toBe(true);

    const ghPagesWorkflow = fs.readFileSync(path.resolve('.github/workflows/deploy-github-pages.yml'), 'utf8');
    expect(ghPagesWorkflow).toContain('permissions: {}');
    expect(ghPagesWorkflow).toContain('persist-credentials: false');
    expect(ghPagesWorkflow).toContain('pages: write');
    expect(ghPagesWorkflow).toContain('PORTFOLIO_BASE_PATH');
    expect(ghPagesWorkflow).toContain('dist/.nojekyll');
    expect(ghPagesWorkflow).not.toMatch(/AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY|aws s3/);

    const usesMatches = [...ghPagesWorkflow.matchAll(/uses:\s+([^\s#]+)/g)].map((m) => m[1]!);
    expect(usesMatches.length).toBeGreaterThanOrEqual(5);
    for (const ref of usesMatches) {
      expect(ref).toMatch(/^[^@]+@[0-9a-f]{40}$/);
    }
  });
});
