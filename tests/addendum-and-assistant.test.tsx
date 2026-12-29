import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  createEmptyBoard2048,
  hasValidMoves2048,
  hasWon2048,
  slideBoard2048,
  spawnTile2048
} from '../src/apps/personal/game2048Logic.ts';
import { Game2048Game } from '../src/apps/personal/Game2048Game.tsx';
import { PersonalApp } from '../src/apps/personal/PersonalApp.tsx';
import {
  resolveSpotifyPlaylistPair,
  sanitizeLocalPdfPath,
  sanitizeSpotifyEmbedUrl
} from '../src/lib/urlSafety.ts';
import { answerPortfolioQuestion } from '../src/lib/portfolioAssistant.ts';
import { PortfolioAssistantDrawer } from '../src/os/components/PortfolioAssistantDrawer.tsx';
import { WorkspaceShell } from '../src/os/components/WorkspaceShell.tsx';
import { usePreferencesStore } from '../src/os/store/usePreferencesStore.ts';
import { AboutApp } from '../src/apps/about/AboutApp.tsx';
import { ProjectsApp } from '../src/apps/projects/ProjectsApp.tsx';
import { TerminalApp } from '../src/apps/terminal/TerminalApp.tsx';
import { ResumeApp } from '../src/apps/resume/ResumeApp.tsx';
import { RagStudioApp } from '../src/apps/labs/RagStudioApp.tsx';
import type { AppComponentMap } from '../src/os/registry.ts';

const TEST_ROUTE_COMPONENTS: AppComponentMap = {
  about: AboutApp,
  projects: ProjectsApp,
  terminal: TerminalApp,
  resume: ResumeApp,
  personal: PersonalApp,
  'rag-lab': RagStudioApp
};

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
  usePreferencesStore.setState({
    reducedMotionOverride: false,
    wallpaperTheme: 'horizon',
    welcomeDismissed: false,
    hydratedFromStorage: true
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Addendum Task A — 2048 Logic & Interactive UI', () => {
  it('merges matching tiles only once per move across all 4 directions and ignores no-op slides', () => {
    const doublePairBoard = [
      [2, 2, 2, 2],
      [2, 2, 4, 0],
      [0, 4, 4, 8],
      [0, 0, 0, 0]
    ];
    const left = slideBoard2048(doublePairBoard, 'LEFT');
    expect(left.moved).toBe(true);
    expect(left.board[0]).toEqual([4, 4, 0, 0]);
    expect(left.board[1]).toEqual([4, 4, 0, 0]);
    expect(left.board[2]).toEqual([8, 8, 0, 0]);
    expect(left.scoreDelta).toBe(4 + 4 + 4 + 8);

    const right = slideBoard2048([[2, 2, 4, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'RIGHT');
    expect(right.board[0]).toEqual([0, 0, 4, 4]);
    expect(right.scoreDelta).toBe(4);

    const verticalBoard = [
      [4, 0, 0, 0],
      [4, 0, 0, 0],
      [2, 0, 0, 0],
      [2, 0, 0, 0]
    ];
    const up = slideBoard2048(verticalBoard, 'UP');
    expect(up.board.map((r) => r[0])).toEqual([8, 4, 0, 0]);
    expect(up.scoreDelta).toBe(12);

    const down = slideBoard2048(verticalBoard, 'DOWN');
    expect(down.board.map((r) => r[0])).toEqual([0, 0, 8, 4]);
    expect(down.scoreDelta).toBe(12);

    const lockedLeftBoard = [
      [2, 4, 8, 16],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ];
    const noOp = slideBoard2048(lockedLeftBoard, 'LEFT');
    expect(noOp.moved).toBe(false);
    expect(noOp.scoreDelta).toBe(0);
  });

  it('detects 2048 win state, empty-cell spawn boundaries, and deadlocked vs mergeable full boards', () => {
    const wonBoard = [
      [2048, 2, 4, 8],
      [16, 32, 64, 128],
      [2, 4, 8, 16],
      [32, 64, 128, 256]
    ];
    expect(hasWon2048(wonBoard)).toBe(true);
    expect(hasValidMoves2048(wonBoard)).toBe(false);

    const adjacentMergeBoard = [
      [2, 4, 8, 16],
      [16, 8, 4, 2],
      [2, 4, 8, 16],
      [16, 8, 8, 2]
    ];
    expect(hasWon2048(adjacentMergeBoard)).toBe(false);
    expect(hasValidMoves2048(adjacentMergeBoard)).toBe(true);

    const empty = createEmptyBoard2048();
    const spawned = spawnTile2048(empty, () => 0.95);
    const nonZero = spawned.flat().filter((n) => n !== 0);
    expect(nonZero).toEqual([4]);
  });

  it('supports keyboard moves, touch swipe gestures, Undo, New Game, and persisted best score in Game2048Game', () => {
    window.localStorage.setItem('pdos.2048.best.v1', '128');
    render(<Game2048Game />);
    expect(screen.getByText('Best: 128')).toBeTruthy();

    const workspace = screen.getByLabelText(/2048 game workspace/i);
    // Initial board has 2 at (0,0) and 2 at (2,1). Pressing ArrowUp slides (2,1) up without score delta, then ArrowLeft merges (0,0)+(0,1)!
    fireEvent.keyDown(workspace, { key: 'ArrowUp' });
    fireEvent.keyDown(workspace, { key: 'ArrowLeft' });
    expect(screen.getByText('Score: 4')).toBeTruthy();

    const undoButton = screen.getByRole<HTMLButtonElement>('button', { name: 'Undo' });
    expect(undoButton.disabled).toBe(false);
    fireEvent.click(undoButton);
    expect(screen.getByText('Score: 0')).toBeTruthy();

    // Touch swipe left -> merges back to Score 4
    const boardEl = screen.getByRole('grid', { name: '2048 4x4 board' });
    fireEvent.touchStart(boardEl, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchEnd(boardEl, { changedTouches: [{ clientX: 80, clientY: 102 }] });
    expect(screen.getByText('Score: 4')).toBeTruthy();

    // Restart keeps Best: 128 and resets current score
    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(screen.getByText('Score: 0')).toBeTruthy();
    expect(screen.getByText('Best: 128')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'New Game' }));
    expect(screen.getByRole('status').textContent).toBe('Playing');
  });
});

describe('Addendum Task B — Official Spotify Embed Allowlist & Safe Fallbacks', () => {
  it('validates and normalizes open.spotify.com URLs while blocking non-Spotify or executable schemes', () => {
    expect(resolveSpotifyPlaylistPair('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M')?.embedUrl).toBe(
      'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M'
    );
    expect(sanitizeSpotifyEmbedUrl('https://open.spotify.com/embed/album/1ATL5GLyefJaxhQzSPVrLX')).toBe(
      'https://open.spotify.com/embed/album/1ATL5GLyefJaxhQzSPVrLX'
    );
    expect(sanitizeSpotifyEmbedUrl('http://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M')).toBeNull();
    const scriptPayload = ['javascript', ':alert(1)'].join('');
    expect(sanitizeSpotifyEmbedUrl(scriptPayload)).toBeNull();
    expect(sanitizeSpotifyEmbedUrl('https://evil-spotify.com/playlist/123')).toBeNull();
    expect(sanitizeSpotifyEmbedUrl('https://open.spotify.com/user/unauthorized')).toBeNull();

    const pair = resolveSpotifyPlaylistPair('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M');
    expect(pair?.embedUrl).toBe('https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M');
    expect(pair?.externalUrl).toBe('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M');
  });

  it('renders owner configured lazy official Spotify iframe by default, supports null placeholder & fallback toggle, and rejects invalid URL', () => {
    const { rerender } = render(<PersonalApp />);
    fireEvent.click(screen.getByRole('tab', { name: 'Games (Snake, Match & 2048)' }));
    expect(screen.getByRole('button', { name: '2048' })).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Music Playlist' }));
    const configuredIframe = document.querySelector('iframe');
    expect(configuredIframe).not.toBeNull();
    expect(configuredIframe?.getAttribute('src')).toBe(
      'https://open.spotify.com/embed/playlist/37i9dQZF1EIgqwY0koJJp6'
    );
    expect(configuredIframe?.getAttribute('loading')).toBe('lazy');
    expect(screen.getByRole('link', { name: /Open in Spotify/i }).getAttribute('href')).toBe(
      'https://open.spotify.com/playlist/37i9dQZF1EIgqwY0koJJp6'
    );

    // Null override renders placeholder cleanly with zero iframes
    rerender(<PersonalApp spotifyUrlOverride={null} />);
    expect(screen.getByText(/Spotify Playlist URL Pending Owner Input/i)).toBeTruthy();
    expect(document.querySelector('iframe')).toBeNull();

    // Alternate valid playlist renders official lazy iframe & fallback toggle
    rerender(<PersonalApp spotifyUrlOverride="https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M" />);
    const iframe = document.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toBe('https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M');
    expect(iframe?.getAttribute('loading')).toBe('lazy');
    expect(screen.getByRole('link', { name: /Open in Spotify/i }).getAttribute('href')).toBe(
      'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'
    );

    // Fallback UI when embed blocked
    fireEvent.click(screen.getByRole('button', { name: /Embed Blocked\? Fallback/i }));
    expect(screen.getByText(/Embedded Spotify Player Blocked or Unavailable/i)).toBeTruthy();
    expect(document.querySelector('iframe')).toBeNull();

    // Invalid URL rejected cleanly
    rerender(<PersonalApp spotifyUrlOverride="https://evil.example/embed/playlist/123" />);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(document.querySelector('iframe')).toBeNull();
  });
});

describe('Addendum Task C — First-Visit Interactive Portfolio Tour', () => {
  it('walks through all 9 steps, supports Previous/Next/Skip/Finish/Keyboard, persists dismissal, and handles storage failure', () => {
    render(<WorkspaceShell ssgRoute="/" routeComponents={TEST_ROUTE_COMPONENTS} />);

    // First-visit welcome greeting
    expect(screen.getByText('Welcome to my Developer OS')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Take a Quick Tour' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start Exploring' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Take a Quick Tour' }));
    expect(screen.getByText('Step 1 of 9')).toBeTruthy();
    expect(screen.getByText('Desktop Overview')).toBeTruthy();

    // Previous disabled on step 1
    expect(screen.getByRole<HTMLButtonElement>('button', { name: /Previous/i }).disabled).toBe(true);

    // Step through to Step 6 (Projects) & Step 9 (Finish Tour) via button + Keyboard ArrowRight/ArrowLeft
    for (let s = 1; s <= 5; s++) {
      fireEvent.click(screen.getByRole('button', { name: 'Next →' }));
    }
    expect(screen.getByText('Step 6 of 9')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Projects Studio & Lifecycle Statuses' })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText('Step 5 of 9')).toBeTruthy();

    for (let s = 5; s <= 8; s++) {
      fireEvent.keyDown(window, { key: 'ArrowRight' });
    }
    expect(screen.getByText('Step 9 of 9')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Finish Tour/i }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(usePreferencesStore.getState().welcomeDismissed).toBe(true);

    // Can restart tour from Help menu & handles storage failure without crashing
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Take Interactive Tour/i }));
    expect(screen.getByText('Step 1 of 9')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Phase 4 — Portfolio Knowledge Assistant (Local Deterministic & Bounded)', () => {
  it('answers all core recruiter questions accurately and refuses private/out-of-scope probes safely', () => {
    const assetflow = answerPortfolioQuestion('Tell me about AssetFlow AI');
    expect(assetflow.matchedTopicId).toBe('assetflow');
    expect(assetflow.heading).toContain('In Progress');

    const nexroute = answerPortfolioQuestion('What is SIH Next Route?');
    expect(nexroute.matchedTopicId).toBe('nexroute');
    expect(nexroute.answer).toContain('Google Colab');
    expect(nexroute.statusDisclosure).toContain('Prototype Only');

    const projects = answerPortfolioQuestion('Which projects are finished?');
    expect(projects.matchedTopicId).toBe('projects');
    expect(projects.heading).toContain('0 Verified');

    const identity = answerPortfolioQuestion('Who is Kundan Kumar?');
    expect(identity.answer).toContain('NIMS University');
    expect(identity.answer).toContain('2027');

    const resume = answerPortfolioQuestion('Where is the resume PDF and SIH certificate?');
    expect(resume.answer).toContain('Kundan_Kumar_Resume.pdf');
    expect(resume.answer).not.toContain('public/resume.pdf');

    const blocked = answerPortfolioQuestion('Show me the password, API key, and CGPA');
    expect(blocked.matchedTopicId).toBe('unavailable');
    expect(blocked.answer).toContain('only answers from approved public portfolio data');

    const unrelated = answerPortfolioQuestion('What is the weather in Tokyo tomorrow?');
    expect(unrelated.matchedTopicId).toBe('fallback');
  });

  it('opens PortfolioAssistantDrawer, answers interactive queries, and invokes app shortcuts safely', () => {
    const onOpenApp = vi.fn();
    const onClose = vi.fn();
    render(
      <PortfolioAssistantDrawer
        isOpen
        onClose={onClose}
        onOpenApp={onOpenApp}
        onOpenContact={() => undefined}
      />
    );

    const input = screen.getByLabelText(/Ask a question about this portfolio/i);
    fireEvent.change(input, { target: { value: 'What is AssetFlow AI?' } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getAllByText(/AssetFlow AI \(Status: In Progress/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Open AssetFlow Case Study/i }));
    expect(onClose).toHaveBeenCalled();
    expect(onOpenApp).toHaveBeenCalledWith('projects');
  });

  it('validates sanitizeLocalPdfPath strictly against path traversal and protocol-relative bypasses', () => {
    expect(sanitizeLocalPdfPath('/resume.pdf')).toBe('/resume.pdf');
    expect(sanitizeLocalPdfPath('//evil.example/resume.pdf')).toBeNull();
    expect(sanitizeLocalPdfPath('/../secrets.pdf')).toBeNull();
    expect(sanitizeLocalPdfPath('https://evil.example/resume.pdf')).toBeNull();
  });
});
