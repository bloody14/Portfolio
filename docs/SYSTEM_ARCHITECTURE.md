# System Architecture — Personal Developer OS

> **Architectural Stance:** Static-first, build-time pre-rendered React SSG application hosted on **AWS** (recommended) or **Google Cloud** in Releases 1–4, cleanly decoupled from an optional deferred Phase 7+ FastAPI container service. *(Vercel and Netlify are excluded as primary production hosts.)*

---

## 1. Current Repository Baseline

- **Inspected State:** `c:\Users\user\OneDrive\Desktop\portfolio` holds only `/docs` specifications (`0` application source files, `0` `package.json`, `0` `.git` history).
- **Execution Constraint:** No framework, cloud resource, or dependency has been initialized. Framework (`ADR-001`), font pairing (`ADR-004`), browser support floor (`ADR-013`), and cloud provider (`ADR-012`) remain **`USER DECISION REQUIRED`**.

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    Visitor["Visitor Browser (Desktop, Tablet, or Mobile)"] --> EdgeCDN["Cloud Edge (AWS CloudFront + Route 53 [Rec] / GCP Cloud CDN + Ext ALB)"]
    EdgeCDN --> StaticRoutes["Pre-Rendered SSG HTML (/index.html, /projects/<slug>, /404.html)"]
    StaticRoutes --> AppBundle["Vite + React 19 SSG Bundle (renderToString -> hydrateRoot, <= 160 KB gz)"]

    subgraph ClientApp["Client Boundary (Releases 1-4 - Zero Runtime Server, Zero API Keys)"]
        AppBundle --> URLAdapter["Canonical Path & Debounced History Sync"]
        AppBundle --> OSKernel["Adaptive WorkspaceShell + Window Store (Zustand)"]
        OSKernel --> Apps["9 Singleton App Modules (Preloaded Route + Lazy Remainder)"]
        Apps --> VerifiedData["Build-Time Validated Static Portfolio Data"]
        Apps --> LocalEngines["Local Engines (Terminal, Chunker, RRF, GQA VRAM Math)"]
        AppBundle -. "Service Interface Seam" .-> ServiceAdapter["src/services/PortfolioApiClient"]
    end

    subgraph DeferredPhase7["Optional Phase 7 Container (Deferred - Not Built in V1)"]
        FastAPI["Isolated FastAPI Container (AWS ECS Fargate / GCP Cloud Run, /healthz)"]
        Guardrails["Trusted-Proxy Rate Limiter + Budget Circuit Breaker"]
        VerifiedRAG["Verified Portfolio Corpus Index"]
        LLMAPI["Managed LLM / Email APIs (Secrets Manager)"]
        FastAPI --> Guardrails --> VerifiedRAG --> LLMAPI
    end

    ServiceAdapter -. "HTTPS + Exact Origin CORS (Phase 7 Only)" .-> FastAPI
```

---

## 3. React Static Rendering Correction & Framework Evaluation (`ADR-001`)

### 3.1 Rendering Architecture Evaluation (Resolving the `#root` + `createRoot()` Contradiction)
Task 00.1 mistakenly proposed injecting static HTML inside `#root` and calling `createRoot()`. Per official React DOM behavior, **`createRoot()` clears/destroys all existing children inside `#root`** rather than hydrating them, causing DOM teardown/rebuild flashes, LCP invalidation, and brittle template duplication.

| Evaluation Criterion | **Option A: Vite Build-Time SSG (`renderToString` + `hydrateRoot`)** *(Recommended)* | **Option B: Separate Static Shell Outside `#root` + `createRoot`** | **Option C1: Pure Vite CSR SPA (`<head>` SEO + `<noscript>`)** | **Option C2: Next.js App Router (`output: 'export'`)** *(Conditional Alternative)* |
| --- | --- | --- | --- | --- |
| **SEO & Initial HTML** | **Excellent:** Full semantic `<header>`, `<main>`, `<h1>`, and case-study copy in first-byte HTML plus per-route OG/JSON-LD. | Weak (`<noscript>` ignored with JS) or duplicates HTML templates/landmarks outside `#root`. | Good `<head>` OG/JSON-LD, but `#root` arrives empty until JS boots. | **Excellent:** Full prerendered HTML + Metadata API. |
| **Accessibility & JS-Disabled** | **Excellent:** Single clean landmark tree pre-hydration; static HTML & links work natively with CSS when JS is off. | Sibling shell risks dual `<main>` landmarks and focus/scroll loss during swap. | Clean landmarks once JS runs; `<noscript>` summary only without JS. | **Excellent:** Real semantic HTML/links work without JS. |
| **Hydration Correctness** | **High (Enforced):** `renderToString` renders zero async `<Suspense>` fallbacks (all data synchronous; `entry-server.tsx` uses static route resolver while `entry-client.tsx` calls `await preloadRouteComponent(ssgRoute)` before `hydrateRoot()`), matching `{ identifierPrefix: 'os-' }` for `useId`, `data-ssg-route`, CSS breakpoints, exclusive `prerender-ssg.ts` `<head>`, and `onRecoverableError` telemetry (`NOT RUN - Phase 0`). | `N/A` (B2 suffers visible DOM swap flicker & CLS risk). | `N/A` (`createRoot` into empty `#root`). | Framework-managed client/RSC hydration (`Suspense` required around `useSearchParams`). |
| **CSP (`script-src 'self'`)** | **Native Pass (Verified via HTML AST):** Emits same-origin `/assets/*.js` modules, sets `assetsInlineLimit: 0` (no `data:` assets) + `modulePreload: { polyfill: false }`, zero `window.__INITIAL_STATE__`, validated post-build via `parse5`/`htmlparser2` (`verify-csp-html.ts`). | B2 requires inline `<head>` hide script (violates `script-src 'self'`). | Native Pass (if `verify-csp-html.ts` passes). | **Fails HTTP `script-src 'self'`:** Emits inline `self.__next_f.push(...)`; requires `<meta>` SHA-256 script hashing + dropping `script-src` from CloudFront/ALB HTTP headers. |
| **Maintainability & Perf** | **Optimal:** Explicit `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']`; single shared React tree; fast LCP (`CLS = 0`); `<= 160 KB` gz initial JS budget. | Poor (two disconnected HTML templates drift). | Simple build, slower mobile LCP. | Tight/over-budget `<= 160 KB` gz risk (~90–130+ KB Flight baseline). |

### 3.2 Accurate Next.js `output: 'export'` Capabilities vs. Restrictions
| Feature | Support Under `output: 'export'` | Technical Scope & Impact |
| --- | --- | --- |
| **Static `GET` Route Handlers (`export const dynamic = 'force-static'`)** | **Supported (Build-Time Only)** | Runs once during `next build` to emit static assets (`/sitemap.xml`, `/robots.txt`, `/api/projects.json`). |
| **`POST`/`PUT`/`DELETE` Route Handlers, SSE Streams, `cookies()`, `headers()`, Middleware, Server Actions** | **Unsupported (Requires Runtime Server)** | Cannot handle dynamic Contact `POST`, SSE Copilot streaming, or per-request CSP nonces on S3+CloudFront / GCS+Cloud CDN. |
| **Future Phase 7 FastAPI Integration** | **Zero Advantage Over Vite** | Isolated FastAPI container on ECS Fargate / Cloud Run still communicates externally via HTTPS + exact `Origin` CORS. |

- **Conditions if Owner Selects Next.js (`output: 'export'`) Instead:** Must use `/projects/[slug]` `generateStaticParams`, `images: { unoptimized: true }`, automated post-build `<meta>` SHA-256 script hashing (omitting `script-src` from CloudFront/ALB HTTP headers), `style-src 'unsafe-inline'` for `next/font`, and `LazyMotion` `domAnimation`.

---

## 4. Content, Evidence & Verification Data Architecture

Portfolio verification (`src/data/verified/`) executes at **build and CI test time** (`scripts/validate-content.ts`)—**excluding `zod` from the initial client `/` JS bundle** ([VERSION_AND_DEPENDENCY_POLICY.md](./VERSION_AND_DEPENDENCY_POLICY.md)).

```ts
export type RecordStatus = 'draft' | 'pending_verification' | 'verified';
export type ProjectMaturityStage = 'concept' | 'in_progress' | 'implemented' | 'tested' | 'deployed' | 'verified';
export type IntegrityTier =
  | 'educational_visualization'
  | 'simulated_demonstration'
  | 'working_local_demonstration'
  | 'verified_production_integration'; // Blocked in Releases 1-4 CI
```
- **Invariants:** `src/data/drafts/` is never bundled (`0` draft leaks in `dist/`); numeric claims require `ClaimEvidence` provenance ([EVIDENCE_AND_VERIFICATION_POLICY.md](./EVIDENCE_AND_VERIFICATION_POLICY.md)); external links enforce `https:` / `mailto:` only without userinfo.

---

## 5. Canonical Static Routing & History Synchronization

- **Canonical Pre-Rendered Paths:** `/`, `/projects`, `/projects/<verified-slug>`, `/resume`, `/terminal`, `/labs/<studio>` (`backend`, `system-design`, `rag`, `agents-mcp`, `llm`), and `/404.html`.
- **Cloud Edge Routing & `data-ssg-route` Parity:** CloudFront Functions (`viewer-request`) / GCP ALB URL Map rewrite extensionless subpaths to `<path>/index.html`, returning genuine **HTTP `404`** via `/404.html`. `prerender-ssg.ts` stamps `data-ssg-route` on `#root` so `/404.html` hydrates cleanly as `/404` even when `window.location.pathname` is `/nonexistent-slug` (preventing hydration mismatch), and owns all `<head>` metadata exclusively.
- **History & Legacy Query Normalization:** Post-mount `useEffect` normalizes legacy `/?app=...&item=...` queries via `history.replaceState` debounced `>= 250ms` inside `try/catch` (avoiding Safari's 100-call/10–30s `SecurityError`).
