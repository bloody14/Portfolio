# Frontend Architecture — Personal Developer OS

> **Scope:** Directory layout, Vite SSG (`renderToString` + `hydrateRoot`) deterministic hydration pipeline, single adaptive shell, 6-layer state separation, `LazyMotion` bundle hygiene, and `AppErrorBoundary` recovery.

---

## 1. Proposed Directory Structure

```text
├── docker/
│   └── nginx/                       # CI/preview static Nginx header-parity config (example docs only)
├── infra/                           # Future Terraform modules/envs (AWS primary / GCP alternative)
├── public/
│   ├── docs/resume.pdf              # Verified metadata-scrubbed resume PDF (outside /assets/*)
│   └── fonts/                       # Self-hosted Latin .woff2 fonts (Plus Jakarta Sans, IBM Plex Mono)
├── scripts/
│   ├── validate-content.ts          # Build-time Zod gate (blocks drafts & unsourced claims)
│   ├── prerender-ssg.ts             # Build-time Vite SSR runner calling entry-server renderToString -> dist/
│   └── verify-csp-html.ts           # Post-build HTML5 AST gate (parse5/htmlparser2) verifying CSP invariants
├── src/
│   ├── entry-server.tsx             # Deterministic Node SSG renderer (renderToString, identifierPrefix: 'os-')
│   ├── entry-client.tsx             # Awaits preloadRouteComponent(ssgRoute) -> hydrateRoot + onRecoverableError
│   ├── os/                          # OS shell & window manager (never imports src/apps domain logic)
│   │   ├── components/              # WorkspaceShell, TopMenuBar, FloatingDock, WindowFrame, QuickLauncher, ContactModal
│   │   ├── store/                   # useWindowStore, useShellUiStore, usePreferencesStore
│   │   ├── hooks/                   # usePointerDrag, useCornerResize, useViewportTier, useUrlSync, useKeyboardShortcuts
│   │   └── registry.ts              # Central AppRegistry (9 AppIds -> preloadable lazyWithRetry factories + IntegrityTier)
│   ├── apps/                        # 9 decoupled singleton apps (each owns internal store slice if stateful)
│   │   ├── about/                   # Eagerly bundled for instant LCP & zero-CLS hydration on /
│   │   ├── projects/                # Release 1 (owns useProjectStudioStore)
│   │   ├── resume/                  # Release 1 (accessible HTML + WebP preview + /docs/resume.pdf)
│   │   ├── terminal/                # Release 2 (owns useTerminalStore <= 200 lines)
│   │   ├── backend-studio/          # Release 2
│   │   ├── system-design/           # Release 2
│   │   ├── rag-lab/                 # Release 3 (owns useRagLabStore)
│   │   ├── agent-mcp-studio/        # Release 3 (lazy-loads Zod for boundary sandbox)
│   │   └── llm-studio/              # Release 3 (ML/DL, GQA VRAM math, Production AI)
│   ├── services/                    # Phase 7+ API adapter seam (PortfolioApiClient + AbortController + search fallback)
│   ├── components/
│   │   ├── ui/                      # RetroButton, IntegrityBadge, ExternalLink, Tabs, CodeBlock, ErrorDialog
│   │   └── icons/                   # Static JSX SVG icon system (< 3 KB each)
│   ├── data/
│   │   ├── verified/                # Audited JSON/TS portfolio data bundled in dist/
│   │   └── drafts/                  # Internal staging ONLY — excluded by .dockerignore & never imported by src/
│   └── lib/                         # Pure helpers (urlSafety, safeJsonParse, terminalParser, chunker, rrfSearch, vramCalc)
└── vite.config.ts                   # Explicit build.target (FF 128+), assetsInlineLimit: 0, modulePreload.polyfill: false, manifest: true
```

---

## 2. Deterministic SSG Hydration & Single Adaptive Shell

```mermaid
flowchart TD
    BuildSSG["Build Step: vite build && vite build --ssr"] --> RenderStr["entry-server.tsx renderToString(initialPath) -> dist/*.html"]
    RenderStr --> PreloadClient["Browser loads HTML -> entry-client.tsx awaits preloadRouteComponent(pathname)"]
    PreloadClient --> Hydrate["hydrateRoot(#root, <App />, { onRecoverableError }) — Zero DOM Teardown"]
    Hydrate --> PostMount["useEffect Post-Mount: matchMedia Resize, Live Clock, Legacy ?app= Redirect, localStorage"]
    Hydrate --> WorkspaceShell["WorkspaceShell (Single Adaptive DOM Tree — CSS Breakpoints on Pass 1)"]

    WorkspaceShell --> WindowLayer["WindowLayer (Stable JSX Order + CSS zIndex)"]
    WindowLayer --> WindowFrame["WindowFrame (Outer translate3d Wrapper -> Inner LazyMotion domAnimation)"]
    WindowFrame --> ErrorBound["AppErrorBoundary (Outside App, Inside Chrome)"]
    ErrorBound --> AppMod["Active App Module (Initial Route Eager/Preloaded; Siblings Lazy)"]
```

### Mandatory Zero-Mismatch & Hydration Validation Invariants
1. **No `createRoot` Over Pre-Filled `#root`:** Calling `createRoot` destroys pre-rendered nodes. `entry-client.tsx` MUST call `hydrateRoot()` against HTML produced by the exact shared React component tree via `renderToString()` (NOT `renderToStaticMarkup()`).
2. **Pre-Resolved Data & Synchronous Cold-Route Resolution (Handling `renderToString` Suspense Limits):** React documents that `renderToString()` does **not** await async Suspense data and immediately emits `fallback` HTML if a component suspends. Therefore:
   - *Data:* Zero runtime HTTP fetches or async Promises on initial route render—all `src/data/verified/` records import synchronously.
   - *Server (`entry-server.tsx`):* Resolves the canonical route app via synchronous static map (`getRouteComponentSync(ssgRoute)`), **never** wrapping the initial cold route in `React.lazy()` / suspending `<Suspense>`.
   - *Client (`entry-client.tsx`):* Reads `root.dataset.ssgRoute` (ensuring `/404.html` served under an unknown path like `/bad-slug` hydrates `/404` identically before `useEffect`), executes `await preloadRouteComponent(ssgRoute)` **before** calling `hydrateRoot()`, and mounts the resolved component synchronously (`0 bytes` of the other 8 lazy studios loaded on `/`). `<Suspense fallback={<WindowLoadingSkeleton />}>` is used strictly *after* hydration for user-opened sibling lazy apps.
3. **Consistent `useId` & Deterministic Initial UI:** Both `renderToString(<App ... />, { identifierPrefix: 'os-' })` and `hydrateRoot(rootEl, <App ... />, { identifierPrefix: 'os-', onRecoverableError })` pass identical `identifierPrefix` and identical initial DOM structure. Never read `window.innerWidth`, `matchMedia`, `Date.now()`, `Math.random()`, or `localStorage` during Pass 1 render; show deterministic static placeholder text until post-mount `useEffect` initializes interactive listeners, clock ticks, `/?app=` normalization, and sanitized `localStorage` preferences.
4. **Exclusive `<head>` Ownership in `prerender-ssg.ts`:** Because React 19 natively hoists `<title>` and `<meta>` elements rendered in JSX, render SEO `<title>`, canonical `<link>`, OpenGraph, and JSON-LD tags **exclusively** in `prerender-ssg.ts` `<head>` generation (never inside `<App />`) so tags never duplicate or mismatch during hydration.
5. **CSS-First Breakpoints & Synchronous `LazyMotion`:** CSS `@media` rules align desktop/tablet/mobile Pass-1 visuals cleanly before JS runs; wrap `<LazyMotion features={domAnimation} strict>` synchronously and set `initial={false}` on the cold-route pre-rendered window (`opacity: 1`).
6. **Hydration Error Telemetry & CI Validation Gate:** Inside the external `/assets/*.js` `entry-client.tsx` module (zero inline HTML `<script>`), `onRecoverableError` appends structured error records to `window.__portfolioHydrationErrors` (capped diagnostic hook inspected by Playwright `page.evaluate()`). Playwright attaches `page.addInitScript()` `MutationObserver` *before* `entry-client.tsx` runs to prove zero `#root` child teardown alongside `0` console mismatch errors and `javaScriptEnabled: false` full semantic `<main>`/`<h1>` content verification (`NOT RUN - Phase 0`).
7. **Zero Duplicate DOM Landmarks & Per-App Slices:** Never mount hidden duplicate desktop/mobile shells. Unmount minimized window bodies while preserving inputs and saved `scrollTop` inside per-app Zustand slices.

---

## 3. Six-Layer State Separation

1. **Window Manager Geometry (`useWindowStore`):** `windows: Record<AppId, WindowInstance>`, `focusOrder: AppId[]`, `activeWindowId`, `nextZIndex`. Atomic per-window selectors + `useShallow` for ID lists.
2. **Global Shell Overlays (`useShellUiStore`):** Ephemeral UI (`isLauncherOpen`, `isContactModalOpen`, `openMenuId`, `liveAnnouncement`, `viewportTier` post-mount).
3. **App-Specific Domain State (`src/apps/<app>/store.ts`):** `useProjectStudioStore`, `useTerminalStore` (`<= 200` lines), `useRagLabStore` (`<= 5,000` chars), VRAM slider params, plus saved `scrollTop` offsets preserved across minimize and `768px` resize.
4. **URL & History Sync (`useUrlSync`):** Canonical paths + debounced `>= 250ms` `try/catch` `history.replaceState` + `pushState` on mobile sheet open.
5. **Session UI Preferences (`usePreferencesStore`):** `reducedMotionOverride`, `soundEnabled` (`false` default). Any `localStorage` preference reads strictly inside `useEffect` (`<= 2048` bytes, prototype-stripped, never storing auth tokens or PII).
6. **Transient Gesture Refs (`useRef`):** Drag/resize pointer coords updated via `translate3d` / `rAF` and committed once on `pointerup`/`lostpointercapture`.

---

## 4. Lazy Loading, Bundle Hygiene & Resilience

- **Initial `/` JS Graph (`<= 160 KB` gz):** `AboutMe`, `WorkspaceShell`, `FloatingDock`, `LazyMotion` (`domAnimation`), and `entry-client` stay compact by excluding `zod` from the initial bundle (pure TS ~0.3 KB allowlists in shell; `zod` lazy-loads only inside `agent-mcp-studio`).
- **`build.target`, `assetsInlineLimit: 0` & `modulePreload` Hygiene:** Explicit `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']` (`cssTarget` inherits) aligns JS/CSS minification with our Tailwind v4 browser floor (`ADR-013`). `assetsInlineLimit: 0` disables Base64 `data:` asset URIs under `img-src 'self'`/`font-src 'self'` (independent of inline-script safety). `build.modulePreload: { polyfill: false }` prevents Vite from injecting an inline modulepreload polyfill `<script>` (filtering lazy studios via `resolveDependencies`), while `scripts/verify-csp-html.ts` runs an HTML5 AST parser (`parse5`/`htmlparser2`) proving zero inline scripts, `<style>` tags, or `on*` handlers across `dist/**/*.html`.
- **`lazyWithRetry` + `AppErrorBoundary`:** Recovers cleanly from post-deploy chunk skew and isolates crashes inside the window body (`--color-terracotta` error dialog) while keeping title controls & sibling apps live.
- **Accessible HTML Resume:** Native semantic HTML + optional WebP thumbnail + Open/Download `/docs/resume.pdf` links (zero PDF `<iframe>` or `pdf.js`).
