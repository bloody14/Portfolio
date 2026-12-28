# Performance & Accessibility Specification — Personal Developer OS

> **Standard:** High-craft engineering delivers fast load times on constrained 4G mobile networks and seamless navigation via keyboard or screen readers.

---

## 1. Performance Budgets & Measurement Protocol

*(Measurement environment and CI thresholds are defined authoritatively in [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md).)*

| Metric | Target Budget | Architectural Enforcement & Measurement |
| --- | --- | --- |
| **LCP (Largest Contentful Paint)** | Desktop `<= 2.0s`; Mobile target `<= 2.0s` (`<= 2.5s` throttled warning) | Zero splash screen; SSR pre-rendered semantic HTML (`renderToString` + `hydrateRoot` + preloaded route chunk); self-hosted `.woff2` fonts (`font-display: swap` + `size-adjust`). |
| **TBT & Interaction Latency** *(Replacing lab INP)* | LHCI **`TBT <= 150ms`** (mobile median), `<= 50ms` (desktop); Playwright Event Timing **`<= 150ms`** CI (`<= 100ms` local); Field CrUX `INP <= 200ms` | Selector-isolated Zustand slices; GPU `translate3d` outer drag wrapper; zero runtime `zod` in initial shell; `lazyWithRetry` code-splitting. |
| **CLS (Cumulative Layout Shift)** | `<= 0.02` | Fixed Top Menu Bar (`38px` fine / `44px` coarse) & Dock reserves; explicit `width`/`height`; CSS font metric overrides. |
| **Full Initial `/` JS Graph** | **`<= 160 KB` gzipped** (entry + `LazyMotion` `domAnimation` + `AboutMe`) | Excludes `zod` from initial shell; lazy-loads Releases 2–3 studios (`0 bytes` fetched on initial `/`). |

---

## 2. Asset, Font & Animation Optimization

- **Fonts (Self-Hosted Only):** `Plus Jakarta Sans` (variable `.woff2`) + `IBM Plex Mono` (`400` and `600` `.woff2` only) under `/public/fonts/`, Latin subset, `font-display: swap`, and explicit `@font-face` `size-adjust` / ascent-descent fallback metrics. Zero external Google Fonts CDN calls; sub-12px `Silkscreen` font omitted.
- **Images, CSS/JS Target & Vector Diagrams:** Set `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']` (`cssTarget` inherits automatically under Lightning CSS) and `build.modulePreload: { polyfill: false }` to eliminate unnecessary Firefox `114` down-leveling and inline modulepreload scripts. Set `build.assetsInlineLimit: 0` solely to avoid Base64 `data:` asset URIs (inline-script/handler elimination is enforced separately via HTML AST inspection). Use compiled build-time JSX vector SVGs (`< 3 KB` each) and pre-optimized responsive `AVIF`/`WebP` screenshots (`loading="lazy"`) inside unopened case studies.
- **Animation Discipline:**
  - Animate **only** `transform` and `opacity` inside the inner `<m.div>` (`LazyMotion` `domAnimation` only; no `domMax` layout projection).
  - Un-animated interactive Bottom-Right (`SE`) pointer resize updates `width`/`height` via `requestAnimationFrame` directly on the outer frame (exempt from CSS animation transitions).
  - Wrap root app in `<MotionConfig reducedMotion="user">`, enforce CSS `@media (prefers-reduced-motion: reduce)` and `@media (prefers-contrast: more)`, and expose a session-only Top Bar `Reduce Motion` toggle (zero `<head>` anti-FOUC inline script).

---

## 3. WCAG 2.1 AA Accessibility Requirements

### 3.1 Semantic Landmarks & Structure
- One adaptive `WorkspaceShell` renders `<header aria-label="OS Menu Bar">`, `<main aria-label="Developer Workspace">`, and `<nav aria-label="Application Dock">`—never duplicating DOM landmarks or IDs across breakpoints.
- Open windows render `role="region"` (`role="dialog"` for `QuickLauncher` and `ContactModal`) with `aria-labelledby="<window-title-id>"` and clean heading hierarchy (`<h1>` inside active primary view).

### 3.2 Keyboard Navigation, Touch Ergonomics & Focus Management
- **Initial Load Focus:** Remains naturally on `<body>` so the very first `Tab` lands on **"Skip to active application"**.
- **Desktop Shortcuts & Dock:** `<button>` elements inside `<ul>` support `Tab` + Arrow-key navigation (`Enter`/`Space` activates; moving focus never opens).
- **Non-Overlapping `44x44px` Touch Targets:** Under `@media (pointer: coarse)` or `< 1024px`, Top Bar & Window Title Bars expand to `44px` height so `Minimize`, `Maximize/Restore`, and `Close` buttons sit inside non-overlapping `44x44px` hit areas.
- **Deterministic Focus Restoration:** Closing/minimizing the focused window moves focus to the next top window in `focusOrder` or back to the triggering Dock/Desktop button (`lastTriggerRef`). Modals restore focus on `Escape`.
- **High-Contrast Focus Rings:** `2px solid #1F6E75` + `2px #FFFDF7` on light surfaces; **`2px solid #1F201E` (`5.97:1`) + `2px #FFFDF7`** inside `#6BA6AB` teal bars.

### 3.3 Screen Reader Announcements & Accessible Resume
- Polite live region (`aria-live="polite" aria-atomic="true"`) announces window launches, `Contact` clipboard copy confirmations, and terminal output summaries.
- All interactive SVG diagrams synchronize with structured text/step tables (and adapt to vertical step-flows `< 640px`).
- **Accessible Resume:** Rendered natively as semantic HTML + direct Open/Download `/docs/resume.pdf` links (avoiding broken PDF `<iframe>` scrolling on iOS Safari and WASM-heavy `pdf.js`).

---

## 4. Error Handling & Browser Compatibility

- **Supported Browsers:** Governed by [BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md) (`ADR-013`: Tailwind v4 + DOM feature floor `Chrome/Edge >= 111`, `Firefox >= 128`, `Safari/iOS >= 16.4`, `Android Chrome >= 111` vs rolling `N / N-1` pending owner decision).
- **Assistive Tech Verification:** Automated `@axe-core/playwright` + manual NVDA (Windows), VoiceOver (macOS/iOS), and TalkBack (Android) validation (`NOT RUN - Phase 0`).
- **Resilience:** `try/catch` guards on `localStorage` (`SecurityError`) and debounced `history.replaceState` (preventing Safari's 100-call/30s `SecurityError`); `lazyWithRetry` + per-window `AppErrorBoundary` isolating component/chunk-skew faults cleanly; static `/404.html` fallback inside the OS shell.
