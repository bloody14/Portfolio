import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { clampWindowBounds, createWindowStore } from '../src/os/store/useWindowStore.ts';
import { usePreferencesStore } from '../src/os/store/usePreferencesStore.ts';
import { PersonalApp } from '../src/apps/personal/PersonalApp.tsx';
import { Game2048Game } from '../src/apps/personal/Game2048Game.tsx';
import { BackendStudioApp } from '../src/apps/labs/BackendStudioApp.tsx';
import { WorkspaceShell } from '../src/os/components/WorkspaceShell.tsx';
import { QuickLauncher } from '../src/os/components/QuickLauncher.tsx';
import { answerPortfolioQuestion } from '../src/lib/portfolioAssistant.ts';
import { sanitizeTerminalText } from '../src/lib/terminalParser.ts';
import {
  resolveSpotifyPlaylistPair,
  sanitizeExternalUrl,
  sanitizeSpotifyEmbedUrl
} from '../src/lib/urlSafety.ts';
import { validateHtmlCspDocument } from '../scripts/verify-csp-html.ts';
import { renderRoute } from '../src/entry-server.tsx';
import { AboutApp } from '../src/apps/about/AboutApp.tsx';
import { ProjectsApp } from '../src/apps/projects/ProjectsApp.tsx';
import { TerminalApp } from '../src/apps/terminal/TerminalApp.tsx';
import { ResumeApp } from '../src/apps/resume/ResumeApp.tsx';
import { RagStudioApp } from '../src/apps/labs/RagStudioApp.tsx';
import type { AppComponentMap } from '../src/os/registry.ts';

const ROUTE_COMPONENTS: AppComponentMap = {
  about: AboutApp,
  projects: ProjectsApp,
  terminal: TerminalApp,
  resume: ResumeApp,
  personal: PersonalApp,
  'backend-studio': BackendStudioApp,
  'rag-lab': RagStudioApp
};

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  usePreferencesStore.setState({
    reducedMotionOverride: false,
    wallpaperTheme: 'horizon',
    welcomeDismissed: true,
    hydratedFromStorage: true
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Master Mission Release Hardening — Security, Window Bounds, Perf & QA', () => {
  it('enforces y + height <= workspace.height - DOCK_RESERVE_PX at 1024x768', () => {
    const store = createWindowStore('about');
    store.getState().setWorkspaceDimensions(918, 732, 1024);
    store.getState().openApp('personal');
    const personal = store.getState().windows.personal!;
    expect(personal.bounds.y + personal.bounds.height).toBeLessThanOrEqual(732 - 84);

    const clamped = clampWindowBounds(
      { x: 40, y: 300, width: 740, height: 620 },
      { width: 918, height: 732 },
      360,
      280,
      true
    );
    expect(clamped.y + clamped.height).toBeLessThanOrEqual(732 - 84);
  });

  it('hides occluded Spotify iframe cleanly without unmounting and validates strict sandbox/URL rules', () => {
    const { rerender } = render(<PersonalApp isWindowOccluded={false} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Music Playlist' }));
    const visibleIframe = document.querySelector('iframe');
    expect(visibleIframe).not.toBeNull();
    expect(visibleIframe?.getAttribute('sandbox')).toContain('allow-scripts');
    expect(visibleIframe?.className).not.toContain('invisible');

    rerender(<PersonalApp isWindowOccluded />);
    expect(document.querySelector('iframe')).toBeNull();
    expect(screen.getByText(/Spotify Player Hidden While Covered/i)).toBeTruthy();

    rerender(<PersonalApp isWindowOccluded={false} />);
    expect(document.querySelector('iframe')).not.toBeNull();

    expect(
      sanitizeSpotifyEmbedUrl('https://open.spotify.com/embed/playlist/37i9dQZF1EIgqwY0koJJp6?theme=0&autoplay=1')
    ).toBe('https://open.spotify.com/embed/playlist/37i9dQZF1EIgqwY0koJJp6?theme=0');
    expect(
      resolveSpotifyPlaylistPair('https://open.spotify.com/intl-en/playlist/37i9dQZF1EIgqwY0koJJp6')?.embedUrl
    ).toBe('https://open.spotify.com/embed/playlist/37i9dQZF1EIgqwY0koJJp6');
    expect(sanitizeExternalUrl('mailto:')).toBeNull();
  });

  it('rejects dangerous HTML constructs in verify-csp-html AST validator', () => {
    const cleanHtml =
      '<!doctype html><html><head><link rel="stylesheet" href="/assets/a.css" integrity="sha384-' +
      'A'.repeat(64) +
      '"><script type="module" src="/assets/a.js" integrity="sha384-' +
      'B'.repeat(64) +
      '"></script></head><body><div>OK</div></body></html>';
    expect(validateHtmlCspDocument(cleanHtml, 'clean.html')).toEqual([]);

    const dirtyFixtures = [
      '<html><body><script>alert(1)</script></body></html>',
      '<html><body><div onclick="x()">x</div></body></html>',
      '<html><head><base href="https://evil.test/"></head><body></body></html>',
      '<html><head><meta http-equiv="refresh" content="0;url=https://evil.test/"></head></html>',
      '<html><body><object data="x"></object><embed src="y"></body></html>',
      '<html><body><svg><foreignObject><b>hi</b></foreignObject><a xlink:href="javascript:alert(1)">k</a></svg></body></html>',
      '<html><body><img srcset="data:image/svg+xml,<svg/> 1x"></body></html>',
      '<html><body><iframe srcdoc="<script>1</script>" src="https://open.spotify.com/embed/playlist/37i9dQZF1EIgqwY0koJJp6"></iframe></body></html>'
    ];
    for (const bad of dirtyFixtures) {
      expect(validateHtmlCspDocument(bad, 'bad.html').length).toBeGreaterThan(0);
    }
  });

  it('renders all 11 static routes via renderRoute and handles popstate navigation safely', () => {
    for (const route of [
      '/',
      '/about',
      '/projects',
      '/resume',
      '/terminal',
      '/labs/backend',
      '/labs/rag',
      '/labs/agents-mcp',
      '/labs/llm',
      '/personal',
      '/404'
    ]) {
      const html = renderRoute(route);
      expect(html.length).toBeGreaterThan(100);
    }

    render(<WorkspaceShell ssgRoute="/" routeComponents={ROUTE_COMPONENTS} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open Contact Modal' }));
    expect(screen.getByRole('dialog')).toBeTruthy();

    window.history.pushState(null, '', '/projects');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(screen.queryByText(/Verified Contact/i)).toBeNull();
  });

  it('blocks split-token assistant probes, reflects 5 AssetFlow screens, strips zero-width terminal chars & validates 2048 storage', () => {
    const assetflow = answerPortfolioQuestion('Tell me about AssetFlow AI');
    expect(assetflow.answer).toContain('5 owner-supplied staging UI screenshots');
    expect(assetflow.answer).not.toContain('one preview screenshot');

    expect(answerPortfolioQuestion('What is your api key?').matchedTopicId).toBe('unavailable');
    expect(answerPortfolioQuestion("What are Kundan's passwords?").matchedTopicId).toBe('unavailable');
    expect(answerPortfolioQuestion('Tell me about Kundan Kumar projects').matchedTopicId).toBe('projects');

    const stripped = sanitizeTerminalText('he\u200blp\u{E0041}');
    expect(stripped).toBe('help');

    window.localStorage.setItem('pdos.2048.best.v1', '128abc');
    render(<Game2048Game />);
    expect(screen.getByText('Best: 0')).toBeTruthy();
    cleanup();

    window.localStorage.setItem('pdos.2048.best.v1', '999999999');
    render(<Game2048Game />);
    expect(screen.getByText('Best: 10000000')).toBeTruthy();
  });

  it('safely handles corrupt preferences storage, QuickLauncher search, and Backend DLQ retry loop', () => {
    window.localStorage.setItem('pdos.prefs.v1', '{"__proto__":{"p":1},"wallpaperTheme":"invalid-theme"}');
    usePreferencesStore.getState().hydratePreferences();
    expect(usePreferencesStore.getState().wallpaperTheme).toBe('horizon');
    expect(({} as Record<string, unknown>)['p']).toBeUndefined();

    const onSelectApp = vi.fn();
    render(
      <QuickLauncher
        isOpen
        onClose={() => undefined}
        onSelectApp={onSelectApp}
        onOpenSettings={() => undefined}
      />
    );
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'rag' } });
    fireEvent.click(screen.getByRole('button', { name: /RAG Studio/i }));
    expect(onSelectApp).toHaveBeenCalledWith('rag-lab');
    cleanup();

    render(<BackendStudioApp />);
    fireEvent.click(screen.getByRole('tab', { name: /3\. Queues & SSE/i }));
    fireEvent.click(screen.getByRole('button', { name: /1\. Enqueue Job/i }));
    for (let attempt = 0; attempt < 3; attempt++) {
      fireEvent.click(screen.getByRole('button', { name: /2\. Worker Pick Up/i }));
      fireEvent.click(screen.getByRole('button', { name: /3\. Simulate Failure/i }));
    }
    expect(screen.getAllByText(/Dead-Letter/i).length).toBeGreaterThan(0);
  });
});
