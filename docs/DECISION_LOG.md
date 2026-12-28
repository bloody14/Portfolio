# Architecture Decision Log (ADR) & Approval Register

> **Purpose:** Record CTO-audited architectural decisions, preserve evaluated alternatives and rejected recommendations, and surface every decision requiring owner approval prior to Phase 1 initialization.  
> **Decision Status Taxonomy:** `APPROVED` | `APPROVED WITH CONDITIONS` | `NEEDS REVISION` | `USER DECISION REQUIRED` | `DEFERRED` | `REJECTED`

---

## 1. Architecture Decision Records

### ADR-001: Frontend Framework & React Static Rendering Strategy
- **Status:** **`USER DECISION REQUIRED`** *(CTO Primary Recommendation: Vite + React 19 SSG `renderToString` + `hydrateRoot`)*
- **Task 00.2 Correction:** Task 00.1 proposed writing static HTML inside `#root` and calling `createRoot()`. Official React behavior proves `createRoot()` destroys existing `#root` DOM children rather than hydrating, causing teardown flash and LCP invalidation.
- **Recommended Decision:** **Vite (`8.4.x`) + React (`19.3.x`) + TypeScript `6.0.2` (`tsc6` via `ADR-015`)** with explicit `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']`, `assetsInlineLimit: 0` (asset `data:` URI suppression only), `modulePreload: { polyfill: false }`, post-build `verify-csp-html.ts` HTML AST gate (`parse5`/`htmlparser2`), and **true build-time Vite SSG (`entry-server.tsx` `renderToString` -> `entry-client.tsx` `await preloadRouteComponent` -> `hydrateRoot` with `{ identifierPrefix: 'os-' }` and `0` cold-SSR `<Suspense>` fallbacks)** over canonical routes (`/`, `/projects`, `/projects/<slug>`, `/resume`, `/terminal`, `/labs/<studio>`, `/404.html`). Initial render uses CSS media queries (no `window`/`matchMedia`/`Date` render branching), `initial={false}`, and `onRecoverableError` zero-mismatch telemetry (`NOT RUN - Phase 0`).
- **Accurate Next.js (`output: 'export'`) Alternative Conditions:** `output: 'export'` *does* support build-time static **`GET` Route Handlers (`export const dynamic = 'force-static'`)** alongside `generateStaticParams`, while still disallowing request-time `POST`/SSE/Middleware/cookies/headers. If owner selects Next.js static export instead, it is `APPROVED WITH CONDITIONS`: requires `/projects/[slug]` static params, `images: { unoptimized: true }`, automated post-build `<meta>` SHA-256 script hashing (omitting `script-src` from CloudFront/ALB HTTP headers), `style-src 'unsafe-inline'` for `next/font`, and `LazyMotion` `domAnimation`.

### ADR-002: Defer Backend, Database, Redis & Live AI Copilot to Phase 7+
- **Status:** **`DEFERRED`** *(Aligned with Static V1 Guardrail)*
- **Decision:** Zero runtime backend, zero database, zero Redis, zero API keys, and zero live LLM calls in Releases 1–4. If Phase 7 is approved later, deploy an isolated **Python FastAPI** container (`/healthz`, exact `Origin` CORS, trusted-proxy IP limits) decoupled via `src/services/PortfolioApiClient`.

### ADR-003: Six-Layer State Separation & Exclusion of `zod` from Initial Shell
- **Status:** **`APPROVED`**
- **Decision:** Separate `useWindowStore`, `useShellUiStore`, per-app domain slices (`useProjectStudioStore`, `useTerminalStore`, `useRagLabStore`), `useUrlSync`, session `usePreferencesStore`, and transient `useRef` drag coords. Run Zod at build/test time and lazy-load `zod` only inside `agent-mcp-studio`, preserving the `<= 160 KB` gz initial `/` JS graph.

### ADR-004: Typography, Styling & Motion Stack (`Plus Jakarta Sans` + `IBM Plex Mono`, `Motion 15` `LazyMotion`)
- **Status:** **`USER DECISION REQUIRED`** *(Font Pairing Pending Owner Confirmation)* / **`APPROVED`** *(Tailwind v4 + CSS Tokens + `motion/react` `LazyMotion` `domAnimation`)*
- **Correction:** Self-host `Plus Jakarta Sans` variable + `IBM Plex Mono` (`400, 600` only) `.woff2` Latin subset with `size-adjust` fallbacks; drop sub-12px `Silkscreen`. Use `motion@15.0.3` (`motion/react` + `motion/react-m`) inside an inner `<m.div>` while pointer-capture dragging translates the outer `<div>`.

### ADR-005: Visual Direction & Deferred Alternate Theme
- **Status:** **`APPROVED`** *(Warm Tactile Workstation)* / **`DEFERRED`** *(Alternate `platinum-accessible` Theme)*
- **Decision:** Preserve Warm Tactile Workstation (`#F6F1E4`, `#EDE4D0`, `#6BA6AB`/`#1F6E75`, `#4C6B50`, `#E6B85C`, `#B84A39`/`#943425`, `#1F201E`/`#2E2A26`). Defer persisted `platinum-accessible` toggle to avoid anti-FOUC inline `<head>` scripts breaking `script-src 'self'`; support CSS `@media (prefers-contrast: more)` and `prefers-reduced-motion: reduce)` natively.

### ADR-006: Strict 4-Tier Integrity Classification & 3-Axis Project Evidence Policy
- **Status:** **`APPROVED`**
- **Decision:** Standardize every interactive tab on one of `Educational Visualization`, `Simulated Demonstration`, `Working Local Demonstration`, or `Verified Production Integration` (blocked in Releases 1–4 CI). Enforce `recordStatus`, 6-stage `maturityStage`, and `ClaimEvidence`, excluding `draft`/`pending_verification` items at build time.

### ADR-007: Single Adaptive Responsive Shell & Bottom-Right Corner Resize
- **Status:** **`APPROVED`**
- **Decision:** Render one `WorkspaceShell` mounting only non-minimized windows (preserving inputs and `scrollTop` in per-app slices), auto-maximizing Tablet (`768–1023px`) windows with `44px` coarse bars, rendering Mobile App Grid + `100dvh` Sheet (`← All Apps`) + `pushState` Back `< 768px`, and providing Bottom-Right (`SE`) resize (`>= 1024px`).

### ADR-008: Safe Allowlisted Simulated Terminal (`portfolio-sh`)
- **Status:** **`APPROVED`**
- **Decision:** Frozen `Map` allowlist parser (`256`-char command cap, `200`-line ring buffer, shell metacharacter rejection, C0/C1/ANSI/BiDi stripping).

### ADR-009: Canonical Static Path Routing & Debounced History Sync
- **Status:** **`APPROVED`**
- **Decision:** Canonical routes `/`, `/projects/<verified-slug>`, `/resume`, `/terminal`, `/labs/<studio>`, and `/404.html`, normalizing legacy `/?app=` post-mount with `>= 250ms` debounced `try/catch` `history.replaceState`.

### ADR-010: Accessible HTML Resume + Direct `/docs/resume.pdf` Open/Download
- **Status:** **`APPROVED`** *(PDF `<iframe>` & `pdf.js` `REJECTED`)*
- **Decision:** Semantic HTML Resume + static WebP preview + top-level Open/Download links to `/docs/resume.pdf`, preserving strict global `object-src 'none'; frame-src 'none'; frame-ancestors 'none'`.

### ADR-011: Strict 9-App Cap & Consolidation of ML/DL Foundations
- **Status:** **`APPROVED`** *(Standalone 10th `ml-dl-studio` `REJECTED`)*
- **Decision:** Keep 9 singleton `AppId`s + Quick Contact Modal; house concise **ML & Deep Learning Foundations** and **Production AI / LLMOps** inside `llm-studio` alongside exact **GQA KV-Cache VRAM math**.

### ADR-012: Cloud Hosting Provider (AWS vs. Google Cloud — Vercel/Netlify Excluded)
- **Status:** **`USER DECISION REQUIRED`** *(CTO Primary Recommendation: **AWS** `S3 + CloudFront + ACM + Route 53`)*
- **Decision:** Per owner policy excluding Vercel and Netlify, compare AWS and Google Cloud ([CLOUD_ARCHITECTURE.md](./CLOUD_ARCHITECTURE.md)). Recommend **AWS** for Releases 1–4 (`~$0.50/mo` **illustrative fixed Route 53 zone baseline only—not a guaranteed total bill**, assuming usage remains within CloudFront's 1 TB/mo Always Free tier and excluding domain registration, non-Alias excess DNS queries, log archival, and optional KMS/WAF vs. GCP External ALB forwarding rule's `~$18.25/mo` standing floor + per-GiB CDN egress), retaining **Google Cloud** (`GCS + Cloud CDN + External ALB` or Phase 7 `Cloud Run`) as the documented alternative/migration option. Zero third-party JS analytics in V1 (`connect-src 'self'`).

### ADR-013: Minimum Supported Browser Policy Floor
- **Status:** **`USER DECISION REQUIRED`**
- **Decision:** Tailwind CSS v4 (`@property`, `color-mix()`, `@layer`) plus `inert`/`100dvh`/`size-adjust`/`style-src-attr` set a hard technical floor of **Chrome/Edge `>= 111`, Firefox `>= 128`, Safari/iOS `>= 16.4`, Android Chrome `>= 111`** (matched explicitly via Vite `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']`, with `build.cssTarget` inheriting automatically under Lightning CSS and overriding Vite 8's default Firefox `114`; if older Safari `15.5` or FF `112` support is required instead, Tailwind must downgrade to `v3.4`). Owner must confirm whether SLA commits to rolling `N / N-1` evergreen releases or down to the technical floor ([BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md)).

### ADR-014: Optional Kubernetes Profile & IaC Strategy
- **Status:** **`DEFERRED`** *(Kubernetes Optional)* / **`APPROVED WITH CONDITIONS`** *(Terraform Split Env Dirs + OIDC)*
- **Decision:** Defer Kubernetes (`EKS`/`GKE`) until multi-service mesh (`>= 4–5` services) or GPU serving thresholds trigger ([KUBERNETES_ARCHITECTURE.md](./KUBERNETES_ARCHITECTURE.md)); standard Phase 7 backend favors **ECS Fargate** or **Cloud Run**. Use Terraform (`>= 1.11`, S3 `use_lockfile = true` / GCS state, split `envs/` directories, OIDC/WIF keyless auth, manual prod approval) when provisioning AWS/GCP resources ([CI_CD_ARCHITECTURE.md](./CI_CD_ARCHITECTURE.md)).

### ADR-015: TypeScript 6 Compatibility Package (`tsc6` CLI & Single-Compiler Alignment)
- **Status:** **`APPROVED`** *(Option A Selected Over Dual TS 6/7 CLI)*
- **Decision:** Pin `typescript@npm:@typescript/typescript6@6.0.2` (`Option A`) to satisfy `typescript-eslint@8.77.0` (`>=4.8.4 <6.1.0`) and keep IDE (`typescript.tsdk`), ESLint typed linting, and CI (`pnpm exec tsc6 --noEmit`) aligned on a single compiler binary (`tsc6`, explicitly acknowledging `@typescript/typescript6` exposes `tsc6`, NOT `tsc`). Reject `Option B` (dual TS 6 API + TS 7 `tsc`/`tsgo` CLI) to avoid split type semantics until `typescript-eslint` supports TS 7 natively ([VERSION_AND_DEPENDENCY_POLICY.md](./VERSION_AND_DEPENDENCY_POLICY.md)).

---

## 2. Open Decisions & Verification Inputs Required from Owner

| # | Decision / Input Item | Status | Blocker Scope |
| --- | --- | --- | --- |
| **1** | **Frontend Framework & SSG (`ADR-001`):** Vite + React 19 SSG (`renderToString` + `hydrateRoot`) *[Rec]* vs. Next.js `output: 'export'` | **`USER DECISION REQUIRED`** | Blocks Release 1 scaffolding (`Task 01`). |
| **2** | **Primary Cloud Provider (`ADR-012`):** AWS (`S3 + CloudFront + ACM + Route 53`) *[Rec]* vs. Google Cloud (`GCS + Cloud CDN + External ALB`) | **`USER DECISION REQUIRED`** | Blocks Terraform/CI cloud deploy setup. |
| **3** | **Browser Support Floor (`ADR-013`):** Rolling `N / N-1` evergreen vs. Tailwind v4 floor (`Chrome/Edge >=111`, `FF >=128`, `Safari/iOS >=16.4`) | **`USER DECISION REQUIRED`** | Blocks Release 1 Playwright/QA policy lock. |
| **4** | **Font Pairing (`ADR-004`):** `Plus Jakarta Sans` + `IBM Plex Mono` self-hosted `.woff2` | **`USER DECISION REQUIRED`** | Blocks Release 1 typography setup. |
| **5** | **Verified Developer Identity:** Full name, headline, degree/university, graduation year, email, GitHub, LinkedIn | **`USER DECISION REQUIRED`** | Blocks Release 1 `About Me` & `Contact` content. |
| **6** | **Verified Project Portfolio:** Repos, commits, working URLs (if any), stacks, architectures & personal contribution for candidate projects (`>= 2` verified flagships required) | **`USER DECISION REQUIRED`** | Blocks Release 1 `Project Studio` publication. |
| **7** | **Scrubbed `resume.pdf` + Verified SIH Recognition Wording & Certifications** | **`USER DECISION REQUIRED`** | Blocks Release 1 `Resume & Achievements`. |
| **8** | **Future Phase 7 FastAPI / Read-Only Copilot Timing (`ADR-002`)** | **`DEFERRED`** *(Owner confirmation optional)* | Excluded from Releases 1–4 by default. |
