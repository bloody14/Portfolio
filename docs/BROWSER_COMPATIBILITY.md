# Cross-Browser & Device Compatibility — Personal Developer OS

> **Execution Status:** `NOT RUN - Phase 0` *(Zero application code, tests, or browser runs have been executed.)*

---

## 1. Browser & Device Support Policy

| Platform / Browser | Technical Feature Floor *(Tailwind v4 + DOM/CSP Minimums)* | Policy Support Target *(Assumed Audience)* | Approval Status |
| --- | --- | --- | --- |
| **Desktop Google Chrome** | `>= 111` (Tailwind v4 `@property`/`color-mix`, `100dvh`, `inert`) | Latest 2 major releases (`N`, `N-1`) *(or `>= 111` floor)* | **`USER DECISION REQUIRED`** |
| **Desktop Microsoft Edge** | `>= 111` (Chromium parity + Tailwind v4) | Latest 2 major releases (`N`, `N-1`) *(or `>= 111` floor)* | **`USER DECISION REQUIRED`** |
| **Desktop Mozilla Firefox** | `>= 128` (Tailwind v4 `@property` in FF 128; `inert` in 112) | Latest 2 major releases (`N`, `N-1`) *(or `>= 128` floor)* | **`USER DECISION REQUIRED`** |
| **Desktop Apple Safari (macOS)** | `>= 16.4` (Tailwind v4 `@property`/`color-mix` in 16.4; `inert` in 15.5) | Latest 2 major releases (`N`, `N-1`) *(or `>= 16.4` floor)* | **`USER DECISION REQUIRED`** |
| **Mobile Safari on iOS** | `>= 16.4` (Tailwind v4 `@property`/`color-mix`, `inert`, `100dvh`) | Latest 2 major iOS releases *(or `>= 16.4` floor)* | **`USER DECISION REQUIRED`** |
| **Mobile Chrome on Android** | `>= 111` (Tailwind v4, `100dvh`, `inert`, `touch-action`) | Latest 2 major releases *(or `>= 111` floor)* | **`USER DECISION REQUIRED`** |

- **Unsupported Legacy Browsers:** IE11, pre-Chromium EdgeHTML, Opera Mini proxy browsers, Chrome/Edge `< 111`, Firefox `< 128`, and Safari/iOS `< 16.4`.

### 1.1 Explicit Vite `build.target`, JS Transpilation vs. CSS Feature Policy & Fallback
- **Explicit Build Configuration (`ADR-013` Alignment):** Vite 8's implicit default (`build.target: 'baseline-widely-available'`) transpiles JS/CSS to **`Firefox >= 114`** alongside Chrome/Edge `111` and Safari `16.4`. To eliminate implicit mismatch with our **`Firefox >= 128`** Tailwind CSS v4 policy, `vite.config.ts` MUST set explicit targets:
  ```ts
  build: {
    target: ['chrome111', 'edge111', 'firefox128', 'safari16.4'],
    // Vite's build.cssTarget inherits build.target automatically under Lightning CSS minification
  }
  ```
  *(Mobile `Chrome Android >= 111` aligns cleanly with `chrome111`; `iOS Safari >= 16.4` shares the `safari16.4` WebKit engine floor.)*
- **JS Transpilation vs. CSS Support & Zero Auto-Polyfills:** `build.target` governs Oxc ECMAScript syntax transforms and Lightning CSS minification only—Vite does **not** inject JS runtime polyfills (`modulePreload: { polyfill: false }`). Standard ES2022–2023 syntax needs zero polyfills across `>= 111 / >= 128 / >= 16.4`; optional DOM APIs (`navigator.clipboard`, `localStorage`, `ResizeObserver`) MUST be feature-detected (`try/catch`). Tailwind CSS v4's `@property`, `color-mix()`, and `@layer` cannot be polyfilled for Safari `< 16.4` or Firefox `< 128`.
- **Graceful Fallback for Older Unsupported Browsers:** Because canonical routes ship full pre-rendered semantic HTML (`renderToString()`), older browsers lacking modern CSS `@property` or interactive JS hydration still render readable document hierarchy, project copy, navigation links, and top-level `/docs/resume.pdf` access cleanly rather than a blank `#root`.

---

## 2. 18-Area Functional Compatibility & Verification Matrix

| # | Area | Cross-Browser Architecture & Risk Mitigation | Verification Method | Status |
| --- | --- | --- | --- | --- |
| **1** | **Window Dragging** | Outer `<div>` uses `translate3d(round(x), round(y), 0)`; inner `<m.div>` handles open/close (`WINDOW_MANAGER_ARCHITECTURE.md`). `4px` threshold, `Escape` revert, `user-select` cleanup, button non-drag guard. | Playwright (`chromium`, `firefox`, `webkit`) | `NOT RUN` |
| **2** | **Window Resizing** | Single Bottom-Right (`SE`) corner grip (`>= 1024px`, hidden when maximized), un-animated `rAF` clamping (`360x280` min). Crossing `< 768px` preserves desktop `bounds`. | Playwright (`chromium`, `firefox`, `webkit`) | `NOT RUN` |
| **3** | **Minimize / Maximize** | Orthogonal `mode` + `isMinimized` + `restoreBounds`; per-app stores preserve inputs/`scrollTop` when minimized; Tablet (`768–1023px`) auto-maximizes. | Vitest + RTL + Playwright (`chromium`, `firefox`, `webkit`) | `NOT RUN` |
| **4** | **Z-Index & Focus** | Stable JSX key render order (`zIndex` via CSS only—prevents scroll reset on focus); normalization when `nextZIndex > 450`; `inert` + `aria-hidden` on exiting wrappers (`Safari 16.4+`, `FF 128+`, `Chrome 111+`). | Vitest + Playwright (`chromium`, `firefox`, `webkit`) | `NOT RUN` |
| **5** | **Keyboard Navigation** | Initial focus stays on `<body>` (1st `Tab` reaches Skip link); `<button>` shortcuts + Arrow keys; `Cmd/Ctrl+K`; `#1F201E` + `#FFFDF7` focus ring on `#6BA6AB` teal bar; macOS Safari `Option+Tab` tested manually. | Playwright + `@axe-core/playwright` + Manual macOS/Win | `NOT RUN` |
| **6** | **Touch Interactions** | `44px` bars & non-overlapping `44x44px` title controls on `pointer: coarse` / `< 1024px`; single-click idempotent (`event.detail > 1` guarded) icons; `@media (hover: hover)` prevents sticky touch hover states. | Playwright (`hasTouch: true`) + Physical iOS/Android | `NOT RUN` |
| **7** | **Pointer Events** | `touch-action: none` on title bar & `SE` grip; `touch-action: pan-y` on content; `setPointerCapture` on capturing element; handles `pointercancel`, `lostpointercapture`, `window.blur`, `visibilitychange`. | Playwright synthetic `pointercancel` + Real Mobile | `NOT RUN` |
| **8** | **Responsive Layout** | Single adaptive `WorkspaceShell` (no duplicate DOM landmarks); CSS-deterministic initial SSG render; `< 640px` step-flow diagrams; `scrollWidth <= clientWidth` across `320px–1440px` + `200%` zoom. | Playwright (`320–1440px`) + `javaScriptEnabled: false` check | `NOT RUN` |
| **9** | **Browser History** | Safari enforces 100 `pushState`/`replaceState` calls per 10–30s (`SecurityError`): debounce `replaceState` `>= 250ms` inside `try/catch`; `pushState` on Mobile App Sheet for native Back. | Playwright (`webkit`, `chromium`, `firefox`) 150-call stress test + Real iOS | `NOT RUN` |
| **10** | **Deep Linking** | Canonical static SSG routes (`/projects/<slug>`, `/labs/<studio>?tab=`, `/resume`, `/terminal`, `/404.html`) + one-time `/?app=` adapter; strict pure-TS allowlists (`SEC-01`, `SEC-03`). | Playwright across 3 engines | `NOT RUN` |
| **11** | **`localStorage` Safety** | Non-sensitive prefs only (`<= 2048` bytes, proto-stripped); reads strictly inside `useEffect` post-hydration (prevents SSR mismatch); wrapped in `try/catch` for `SecurityError`/`QuotaExceededError`. | Vitest + Playwright storage-fault injection | `NOT RUN` |
| **12** | **Font Rendering** | Self-hosted `Plus Jakarta Sans` + `IBM Plex Mono` (`400`, `600` `.woff2`), Latin subset, `font-display: swap`, calibrated `size-adjust` fallback (`Chrome 92+`, `FF 89+`, `Safari 15.4+`). | LHCI + Playwright + Win ClearType / macOS CoreText check | `NOT RUN` |
| **13** | **SVG Rendering** | Static JSX SVGs (`< 3 KB`, explicit `viewBox`, `1.75px` strokes, `1–2px` Safari viewBox padding); zero runtime Mermaid or `<foreignObject>` (`SEC-05`). | CI SVG audit + Playwright across 3 engines | `NOT RUN` |
| **14** | **Reduced Motion** | `<MotionConfig reducedMotion="user">` + CSS `@media (prefers-reduced-motion: reduce)` + Top Bar session toggle; un-animated `rAF` `SE` resize remains active. | Playwright `emulateMedia({ reducedMotion: 'reduce' })` | `NOT RUN` |
| **15** | **Dialogs & Modals** | `QuickLauncher` & `ContactModal` (`role="dialog"`, `aria-modal`, `inert` background, `Escape` focus return, `overscroll-behavior: contain` blocking iOS background scroll, clipboard denial fallback). | Playwright + `@axe-core/playwright` | `NOT RUN` |
| **16** | **PDF Open / Download** | Semantic HTML Resume + top-level `/docs/resume.pdf` Open (`noopener`) & Download links (`Content-Disposition: inline`; zero `<iframe>` / zero `pdf.js`). iOS opens inline native Safari viewer cleanly; missing-PDF UI fallback handled. | Playwright (`chromium`, `firefox`, `webkit`) + Real iOS/Android | `NOT RUN` |
| **17** | **Error Handling** | `lazyWithRetry` (`sessionStorage`-guarded chunk skew reload) + per-window `AppErrorBoundary` + genuine HTTP `404` `/404.html` fallback. | Playwright route-abort `500` chunk injection | `NOT RUN` |
| **18** | **Mobile Navigation** | `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `h-[100dvh]`, `env(safe-area-inset-bottom)` dock clearance, `← All Apps` header + Back support. | Playwright (`mobile-chrome`, `mobile-safari`) + Physical phones | `NOT RUN` |

---

## 3. Playwright Browser Projects & Real-Device Manual Matrix

### 3.1 Automated Playwright Projects (Run Against Docker/Nginx Parity `dist/` Server)
- **`chromium` (`1440x900`, `1280x800`, `1024x768`, Tablet `768x1024` `hasTouch: true`):** Every PR + `main`.
- **`firefox` (`1440x900`, `1024x768`):** `main` + Release tags.
- **`webkit` (`1440x900`, `1024x768`, Tablet `768x1024` `hasTouch: true`):** `main` + Release tags.
- **`mobile-chrome` (`393x851`, `375x812`, `320x568`, `639x812`, `hasTouch: true`):** Every PR + `main`.
- **`mobile-safari` (`390x844`, `375x667`, `hasTouch: true`):** `main` + Release tags.

### 3.2 Physical Device & Screen Reader Manual Sign-Off (Release 4)
*(Required because CI emulation cannot catch live iOS toolbar `100dvh` collapse, notch insets, iOS Share Sheet PDF save, ClearType/CoreText font hinting, or real VoiceOver/NVDA/TalkBack traversal.)*
- **Windows 11 + NVDA (Chrome & Firefox):** Skip link, Arrow-key desktop icons, `aria-live`, `200%` zoom, ClearType crispness (`NOT RUN`).
- **macOS + VoiceOver (Safari):** `Option+Tab` keyboard access, `#6BA6AB` focus rings, 150-call history stress, `prefers-contrast: more` (`NOT RUN`).
- **Physical iPhone (iOS Safari + VoiceOver):** Touch target `44px` spacing, `100dvh` + `viewport-fit=cover` notch clearance, swipe-back `pushState`, PDF Share Sheet save (`NOT RUN`).
- **Physical Android (Chrome + TalkBack):** TalkBack Sheet navigation, hardware Back gesture, PDF Download manager, `320–412px` zero horizontal scroll (`NOT RUN`).
