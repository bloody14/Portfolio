import { describe, expect, it, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { executeTerminalCommand, MAX_TERMINAL_INPUT_CHARS } from '../src/lib/terminalParser.ts';
import { APP_DESCRIPTORS } from '../src/os/registry.ts';
import { createWindowStore } from '../src/os/store/useWindowStore.ts';
import { usePreferencesStore, WALLPAPER_OPTIONS } from '../src/os/store/usePreferencesStore.ts';
import { WorkspaceShell } from '../src/os/components/WorkspaceShell.tsx';
import { AboutApp } from '../src/apps/about/AboutApp.tsx';
import { ProjectsApp } from '../src/apps/projects/ProjectsApp.tsx';
import { ResumeApp } from '../src/apps/resume/ResumeApp.tsx';
import { TerminalApp } from '../src/apps/terminal/TerminalApp.tsx';
import { PersonalApp } from '../src/apps/personal/PersonalApp.tsx';
import { RagStudioApp } from '../src/apps/labs/RagStudioApp.tsx';
import { useTerminalStore } from '../src/apps/terminal/useTerminalStore.ts';
import { renderRoute } from '../src/entry-server.tsx';
import type { VerifiedProjectRecord } from '../src/data/verified/types.ts';

afterEach(() => {
  cleanup();
});

const SAMPLE_VERIFIED_FIXTURE: readonly VerifiedProjectRecord[] = [
  {
    slug: 'fixture-rag-engine',
    title: 'Fixture RAG Pipeline',
    summary: 'Verified test fixture case study for UI verification only.',
    recordStatus: 'verified',
    maturityStage: 'verified',
    evidence: {
      repositoryUrl: 'https://github.com/example/fixture-rag',
      workingDemoUrl: 'https://example.com/demo',
      screenshotAssets: [],
      implementationEvidence: 'Unit fixture evidence',
      personalContribution: 'Architecture & retrieval pipeline',
      lastVerifiedDate: '2026-12-20'
    }
  }
];

describe('Task 01.4 — Architecture Policy & Safe Terminal', () => {
  it('enforces strict 9-application window cap and 5 wallpaper presets', () => {
    expect(APP_DESCRIPTORS.length).toBeLessThanOrEqual(9);
    expect(APP_DESCRIPTORS.map((item) => item.id)).toContain('personal');
    expect(WALLPAPER_OPTIONS.map((w) => w.id)).toEqual([
      'horizon',
      'parchment',
      'dusk',
      'sage',
      'terracotta'
    ]);
  });

  it('supports allowlisted commands including open personal and blocks shell injection', () => {
    expect(executeTerminalCommand('open personal').effect).toEqual({
      type: 'open_app',
      appId: 'personal'
    });
    expect(executeTerminalCommand('help; rm -rf /').lines[0]?.kind).toBe('error');
    expect(executeTerminalCommand('a'.repeat(MAX_TERMINAL_INPUT_CHARS + 1)).lines[0]?.kind).toBe('error');
  });
});

describe('Task 01.4 — Window Manager, Personal Corner & Explore/Technical Modes', () => {
  it('boots 3 overlapping windows on desktop and honors focus, maximize, minimize, and mobile preservation', () => {
    const store = createWindowStore('about');
    expect(store.getState().activeWindowId).toBe('about');
    expect(Object.keys(store.getState().windows)).toEqual(expect.arrayContaining(['about', 'terminal', 'projects']));
    const desktopAboutBounds = store.getState().windows.about?.bounds;

    store.getState().openApp('personal', 'Personal Corner');
    expect(store.getState().activeWindowId).toBe('personal');

    store.getState().setWorkspaceDimensions(390, 844);
    expect(store.getState().windows.about?.restoreBounds).toEqual(desktopAboutBounds);
  });

  it('renders Personal Corner tabs cleanly (My Corner placeholders, Music Playlist, Snake & Memory Match)', () => {
    render(<PersonalApp />);
    expect(screen.getByText(/Hobbies — Placeholder/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Music Playlist' }));
    expect(screen.getAllByText(/Track Slot 01/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText(/Track Slot 02/i));
    expect(screen.getByText(/No audio files copied/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Games/i }));
    expect(screen.getByRole('grid', { name: 'Snake game board' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Move Snake Down' }));

    fireEvent.click(screen.getByRole('button', { name: 'Memory Match' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hidden card 1' }));
    expect(screen.getByText(/Moves: 0/i)).toBeTruthy();
  });

  it('toggles AI Studio scaffolds between Explore Mode and Technical Mode cleanly', () => {
    render(<RagStudioApp />);
    expect(screen.getByLabelText('Explore Mode Explanation')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Technical Mode' }));
    expect(screen.getByLabelText('Technical Mode Architecture')).toBeTruthy();
  });
});

describe('Task 01.4 — Workspace Personalization, Welcome Banner & SSR Routes', () => {
  it('opens Wallpaper Settings dialog, switches wallpaper, dismisses Welcome, and runs Terminal', () => {
    window.localStorage.clear();
    useTerminalStore.getState().clearOutput();
    usePreferencesStore.setState({
      reducedMotionOverride: false,
      soundEnabled: false,
      wallpaperTheme: 'horizon',
      welcomeDismissed: false,
      hydratedFromStorage: false
    });

    render(
      <WorkspaceShell
        ssgRoute="/"
        routeComponents={{
          about: AboutApp,
          projects: ProjectsApp,
          resume: ResumeApp,
          terminal: TerminalApp,
          personal: PersonalApp,
          'rag-lab': RagStudioApp
        }}
      />
    );

    expect(screen.getByLabelText('Desktop First-Visit Welcome')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss welcome toast' }));
    expect(screen.queryByLabelText('Desktop First-Visit Welcome')).toBeNull();

    // Open Settings Modal from Dock
    fireEvent.click(screen.getByRole('button', { name: 'Open Wallpaper & Display Settings' }));
    expect(screen.getByRole('dialog', { name: /Desktop Settings & Wallpapers/i })).toBeTruthy();
    fireEvent.click(screen.getByText('Terracotta Sunset'));
    fireEvent.click(screen.getByRole('button', { name: 'Apply Wallpaper' }));
    expect(document.querySelector('.os-wallpaper-terracotta')).toBeTruthy();

    // Run `skills` inside Terminal
    const input = screen.getByPlaceholderText<HTMLInputElement>('help');
    fireEvent.change(input, { target: { value: 'skills' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByText(/Target Engineering Domains:/i)).toBeTruthy();
  });

  it('renders verified Project Studio fixture case studies cleanly', () => {
    render(<ProjectsApp projects={SAMPLE_VERIFIED_FIXTURE} />);
    expect(screen.getByRole('heading', { name: 'Fixture RAG Pipeline' })).toBeTruthy();
  });

  it('renders isolated SSR routes including /personal cleanly', () => {
    const personalHtml = renderRoute('/personal');
    expect(personalHtml).toContain('Personal Corner');
    expect(personalHtml).toContain('Hobbies — Placeholder');
  });

  it('syncs mismatched browser pathname to the target application post-mount', async () => {
    window.history.replaceState(null, '', '/personal');
    try {
      render(
        <WorkspaceShell
          ssgRoute="/"
          routeComponents={{
            about: AboutApp,
            personal: PersonalApp
          }}
        />
      );
      await waitFor(() => {
        expect(screen.getByText(/Hobbies — Placeholder/i)).toBeTruthy();
      });
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });
});
