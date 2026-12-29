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
import { OWNER_CONTACTS, PORTFOLIO_FOUNDATION } from '../src/data/verified/shell.ts';
import { DRAFT_PROJECT_CASE_STUDIES } from '../src/data/verified/candidateCaseStudies.ts';
import { EDITABLE_OWNER_CONTENT } from '../src/data/verified/ownerContent.ts';
import { TECHNICAL_EXPERTISE_GROUPS } from '../src/data/verified/expertise.ts';
import { ContactModal } from '../src/os/components/ContactModal.tsx';
import { BackendStudioApp } from '../src/apps/labs/BackendStudioApp.tsx';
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

describe('Task 01.7 Content Integrity — Verified Gate ([]), 13-Field Case Studies & Owner Structure', () => {
  it('maintains verifiedProjects: [] until evidence sign-off while staging AssetFlow AI & SIH Next Route cleanly', () => {
    expect(PORTFOLIO_FOUNDATION.verifiedProjects).toEqual([]);
    expect(DRAFT_PROJECT_CASE_STUDIES.map((item) => [item.slug, item.currentDevelopmentStatus])).toEqual([
      ['assetflow-ai', 'in_progress'],
      ['sih-next-route', 'prototype']
    ]);

    expect(Object.keys(EDITABLE_OWNER_CONTENT.skills)).toEqual([
      'aiMlSkills',
      'backendEngineeringSkills',
      'databases',
      'devopsAndCloud',
      'frontendTechnologies',
      'coreComputerScience'
    ]);
    expect(EDITABLE_OWNER_CONTENT.skills.frontendTechnologies.pendingConfirmationNotes).toMatch(
      /NOT claimed merely because/i
    );

    const allLabels = TECHNICAL_EXPERTISE_GROUPS.flatMap((group) =>
      group.subgroups.flatMap((sub) => sub.items.map((skill) => skill.label))
    );
    expect(allLabels.some((label) => label.toLowerCase().includes('mongodb'))).toBe(false);
    expect(TECHNICAL_EXPERTISE_GROUPS.map((g) => g.code)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']);
  });

  it('renders Kundan Kumar About hero, NIMS 2027 bio, Expertise explorer, DevOps Basics & temporary PDF link', () => {
    render(<AboutApp />);
    expect(screen.getAllByText('Kundan Kumar').length).toBeGreaterThan(0);
    expect(screen.getByText(/First-Time Visitor Guide — How to Use This Portfolio OS/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /GitHub Profile/i })).toBeTruthy();
    const aboutResumeLink = screen.getByRole('link', { name: /Resume \(Temp PDF\)/i });
    expect(aboutResumeLink.getAttribute('href')).toBe('/resume.pdf');
    expect(aboutResumeLink.getAttribute('download')).toBe('Kundan_Kumar_Resume.pdf');

    fireEvent.click(screen.getByRole('button', { name: /About & Focus/i }));
    expect(screen.getByText(/NIMS University, Jaipur, graduating in 2027/i)).toBeTruthy();
    expect(screen.getByText(/Portfolio React\/Tailwind UI ≠ Claimed Owner Skill/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Expertise \(A–I\)/i }));
    expect(screen.getByText(/Artificial Neural Networks \(ANN\)/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /I\. Infrastructure and DevOps Basics/i }));
    expect(screen.getByText(/Reverse Proxy & TLS Basics/i)).toBeTruthy();
  });

  it('distinguishes Verified (0), In Progress (AssetFlow AI), Prototype (SIH Next Route), and Planned cards safely', () => {
    render(<ProjectsApp />);
    expect(screen.getByRole('button', { name: 'Verified (0)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'In Progress (1)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Prototype (1)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Planned (0)' })).toBeTruthy();

    // Active AssetFlow AI card shows Demo URL, 5 screenshots, Pending Repository label, and Pending evaluation
    expect(screen.getByRole('link', { name: /Live Demo/i })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Source Repository/i })).toBeNull();
    expect(screen.getByText(/Repository URL: Pending Verification/i)).toBeTruthy();
    expect(screen.getAllByRole('img', { name: /AssetFlow AI interface screenshot/i }).length).toBe(5);

    // Switch to SIH Next Route (Prototype)
    fireEvent.click(screen.getByRole('button', { name: /SIH Next Route/i }));
    expect(screen.getByText(/Delivery Table \(Expected Deliverables\)/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Source Repository/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /SIH_Research_Evidence/i })).toBeTruthy();
    expect(screen.getByText(/Live Demo: Prototype Only \(Not Deployed\)/i)).toBeTruthy();

    // Switch to Verified (0) filter -> explicit gate empty state
    fireEvent.click(screen.getByRole('button', { name: 'Verified (0)' }));
    expect(screen.getByText(/Verified Case Studies Awaiting Owner Sign-Off \(0 promoted\)/i)).toBeTruthy();
  });

  it('renders SIH recognition with Participation & Nomination certificates link, LinkedIn/Repo contacts, temporary Resume PDF CTA & DevOps tab', () => {
    expect(OWNER_CONTACTS.linkedinUrl).toBe('https://www.linkedin.com/in/kundan-kumar-95b72824a');
    expect(OWNER_CONTACTS.portfolioRepositoryUrl).toBe('https://github.com/bloody14/Portfolio');
    expect(OWNER_CONTACTS.resumePdfUrl).toBe('/resume.pdf');

    render(<ResumeApp />);
    expect(screen.getAllByText(/Team NEXROUTE/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/NOT be represented as a national-level final winner or national finalist/i)).toBeTruthy();
    const certLink = screen.getByRole('link', { name: /SIH Certificates \(Participation & Nomination\)/i });
    expect(certLink.getAttribute('href')).toBe(
      'https://drive.google.com/drive/folders/1sr5rDe8BDcGBxTYizQq37j2uTYbi5vDx?usp=sharing'
    );
    expect(screen.queryByRole('heading', { name: 'Certifications' })).toBeNull();
    const downloadLink = screen.getByRole('link', { name: /Download Temporary Resume \(PDF\)/i });
    expect(downloadLink.getAttribute('href')).toBe('/resume.pdf');
    expect(downloadLink.getAttribute('download')).toBe('Kundan_Kumar_Resume.pdf');
    expect(screen.getByText(/Temporary Resume Attached \(Will Be Revised Later\)/i)).toBeTruthy();

    render(<ContactModal isOpen onClose={() => undefined} />);
    expect(screen.getByRole('link', { name: /SINGHKUNDAN620519@GMAIL\.COM/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /^github\.com\/bloody14\s*↗$/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /kundan-kumar-95b72824a/i }).getAttribute('href')).toBe(
      'https://www.linkedin.com/in/kundan-kumar-95b72824a'
    );
    expect(screen.getByRole('link', { name: /github\.com\/bloody14\/Portfolio/i }).getAttribute('href')).toBe(
      'https://github.com/bloody14/Portfolio'
    );

    render(<BackendStudioApp />);
    fireEvent.click(screen.getByRole('tab', { name: /5\. DevOps Basics & CI\/CD/i }));
    expect(screen.getByText(/Linux & Nginx Reverse Proxy/i)).toBeTruthy();
  });

  it('restores auto-maximized mobile/tablet windows on widen and blocks %/() terminal metacharacters', () => {
    const store = createWindowStore('about');
    store.getState().setWorkspaceDimensions(664, 880, 768);
    expect(store.getState().windows.about?.mode).toBe('maximized');
    expect(store.getState().windows.about?.bounds.width).toBe(648);
    expect(store.getState().windows.about?.autoMaximizedByViewport).toBe(true);

    store.getState().setWorkspaceDimensions(1330, 820, 1440);
    expect(store.getState().windows.about?.mode).toBe('normal');
    expect(store.getState().windows.about?.autoMaximizedByViewport).toBe(false);

    // Explicit manual maximize stays maximized when viewport resizes slightly
    store.getState().toggleMaximizeApp('about');
    store.getState().setWorkspaceDimensions(1366, 800);
    expect(store.getState().windows.about?.mode).toBe('maximized');

    const blocked = executeTerminalCommand('projects %(whoami)');
    expect(blocked.lines.some((line) => line.kind === 'error')).toBe(true);
  });
});
