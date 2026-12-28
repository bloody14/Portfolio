import { describe, expect, it, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { executeTerminalCommand, MAX_TERMINAL_INPUT_CHARS } from '../src/lib/terminalParser.ts';
import { createWindowStore } from '../src/os/store/useWindowStore.ts';
import { WorkspaceShell } from '../src/os/components/WorkspaceShell.tsx';
import { AboutApp } from '../src/apps/about/AboutApp.tsx';
import { ProjectsApp } from '../src/apps/projects/ProjectsApp.tsx';
import { ResumeApp } from '../src/apps/resume/ResumeApp.tsx';
import { TerminalApp } from '../src/apps/terminal/TerminalApp.tsx';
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

describe('Task 01.3 — Safe Simulated Terminal', () => {
  it('supports allowlisted commands and open_app side effects', () => {
    const help = executeTerminalCommand('help');
    expect(help.effect.type).toBe('none');
    expect(help.lines.some((l) => l.text.includes('portfolio-sh'))).toBe(true);

    const openProjects = executeTerminalCommand('open projects');
    expect(openProjects.effect).toEqual({ type: 'open_app', appId: 'projects' });

    const contact = executeTerminalCommand('contact');
    expect(contact.effect).toEqual({ type: 'open_contact' });

    const clear = executeTerminalCommand('clear');
    expect(clear.effect).toEqual({ type: 'clear' });
  });

  it('rejects shell metacharacters, command chaining, and oversized input', () => {
    const chained = executeTerminalCommand('help; rm -rf /');
    expect(chained.effect.type).toBe('none');
    expect(chained.lines[0]?.kind).toBe('error');

    const piped = executeTerminalCommand('about | cat /etc/passwd');
    expect(piped.lines[0]?.kind).toBe('error');

    const subshell = executeTerminalCommand('projects $(whoami)');
    expect(subshell.lines[0]?.kind).toBe('error');

    const oversized = executeTerminalCommand('a'.repeat(MAX_TERMINAL_INPUT_CHARS + 1));
    expect(oversized.lines[0]?.kind).toBe('error');
  });

  it('renders honest empty state for verified projects when none exist', () => {
    const projectsRes = executeTerminalCommand('projects');
    expect(projectsRes.lines.some((l) => l.text.includes('Verified projects loaded: 0'))).toBe(true);
  });
});

describe('Task 01.3 — Window Manager Lifecycle & Multi-Window Store', () => {
  it('handles open, cascade, focus z-order, minimize, maximize/restore, close, and mobile bounds preservation', () => {
    const store = createWindowStore('about');
    expect(store.getState().activeWindowId).toBe('about');
    const desktopBoundsBefore = store.getState().windows.about?.bounds;

    store.getState().openApp('projects', 'Project Studio');
    expect(store.getState().activeWindowId).toBe('projects');
    expect((store.getState().windows.projects?.zIndex ?? 0) > (store.getState().windows.about?.zIndex ?? 0)).toBe(true);

    store.getState().focusApp('about');
    expect(store.getState().activeWindowId).toBe('about');

    store.getState().toggleMaximizeApp('about');
    expect(store.getState().windows.about?.mode).toBe('maximized');
    store.getState().toggleMaximizeApp('about');
    expect(store.getState().windows.about?.mode).toBe('normal');

    store.getState().minimizeApp('about');
    expect(store.getState().windows.about?.isMinimized).toBe(true);
    expect(store.getState().activeWindowId).toBe('projects');

    store.getState().setWorkspaceDimensions(390, 844);
    expect(store.getState().windows.about?.restoreBounds).toEqual(desktopBoundsBefore);

    store.getState().closeApp('projects');
    expect(store.getState().windows.projects).toBeUndefined();
    expect(store.getState().activeWindowId).toBeNull();
  });

  it('auto-maximizes new windows on tablet viewport widths (768..1023px)', () => {
    const store = createWindowStore('about');
    store.getState().setWorkspaceDimensions(820, 900);
    store.getState().openApp('terminal', 'Terminal');
    expect(store.getState().windows.terminal?.mode).toBe('maximized');
  });
});

describe('Task 01.3 — Interactive Desktop OS UI & Terminal Flows', () => {
  it('launches windows via Dock & Desktop Shortcuts, toggles minimize/maximize/close, and runs terminal commands', () => {
    useTerminalStore.getState().clearOutput();

    render(
      <WorkspaceShell
        ssgRoute="/"
        routeComponents={{
          about: AboutApp,
          projects: ProjectsApp,
          resume: ResumeApp,
          terminal: TerminalApp
        }}
      />
    );

    // About window is open by default
    expect(screen.getByText(/About Me — Personal Developer OS/i)).toBeTruthy();

    // Launch Terminal via Desktop Shortcut (ignoring multi-click event.detail > 1)
    const terminalShortcut = screen.getByRole('button', { name: 'Open Terminal' });
    fireEvent.click(terminalShortcut, { detail: 2 });
    expect(screen.queryByLabelText('Terminal Output')).toBeNull();
    fireEvent.click(terminalShortcut, { detail: 1 });

    const input = screen.getByPlaceholderText<HTMLInputElement>('help');
    fireEvent.change(input, { target: { value: 'skills' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByText(/Target Engineering Domains:/i)).toBeTruthy();

    // Run `open projects` command inside terminal
    fireEvent.change(input, { target: { value: 'open projects' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByText(/Verified Case Studies Awaiting Evidence/i)).toBeTruthy();

    // Minimize and Close windows
    fireEvent.click(screen.getByRole('button', { name: 'Minimize Projects' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Terminal' }));

    // Open Contact modal via Dock button
    fireEvent.click(screen.getByRole('button', { name: 'Open Contact Modal' }));
    expect(screen.getByRole('dialog', { name: /Quick Contact/i })).toBeTruthy();
  });

  it('renders verified Project Studio fixture case studies cleanly when verified data is passed', () => {
    render(<ProjectsApp projects={SAMPLE_VERIFIED_FIXTURE} />);
    expect(screen.getByRole('heading', { name: 'Fixture RAG Pipeline' })).toBeTruthy();
    expect(screen.getByText(/Architecture & retrieval pipeline/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Source Repository' }).getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('renders isolated SSR routes without cross-route window leakage', () => {
    const aboutHtml = renderRoute('/');
    const terminalHtml = renderRoute('/terminal');
    expect(aboutHtml).toContain('About Me — Personal Developer OS');
    expect(terminalHtml).toContain('portfolio-sh');
  });
});
