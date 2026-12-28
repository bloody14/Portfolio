# Acceptance Criteria & Quality Gates — Personal Developer OS

> **Purpose:** Single authoritative source of truth for Release 1–4 and deferred Phase 7 behavioral, performance, accessibility, security, and CI failure gates.

---

## 1. Risk-Based Test Coverage & Measurement Principles

- Avoid meaningless `100%` line-coverage vanity targets. Measure **risk-based behavioral invariants**:
  - **Critical Pure Logic (`src/lib/` + `useWindowStore`):** `>= 90%` branch coverage plus explicit invariant tests for clamping, z-index normalization, allowlisted terminal parsing, URL sanitization, RAG chunking/RRF, Zod tool boundary validation, and GQA VRAM formulas.
  - **Verified Content Gate (`src/data/`):** `100%` of production records pass Zod strict schemas with `recordStatus === 'verified'` and `0` unverified strings leaking into `dist/`.
  - **UI & Viewport Matrix:** `100%` of active release `AppId`s and viewports (`320px`, `375px`, `639px`, `767px`, `768px`, `1024px`, `1440px`) pass smoke, overflow, and `axe-core` checks.

---

## 2. Reproducible Performance & Bundle Measurement Protocol

1. **Test Artifact Rule:** All hydration, E2E, CSP, bundle-size, and Lighthouse CI checks MUST execute against the **compiled static production bundle (`dist/`)** served inside the Docker/Nginx header-parity container enforcing CloudFront/ALB rules—never against a local dev server.
2. **Initial JS Byte Budget (`<= 160 KB` gzipped):** Measured across the **complete initial route JS dependency graph** required to paint `/` + `AboutMe` (entry module + `LazyMotion` `domAnimation` + initial chunks). Lazy Studio modules (`backend-studio`, `system-design`, `rag-lab`, `agent-mcp-studio`, `llm-studio`, `terminal`) must transfer **`0 bytes`** on initial `/` load.
3. **Lighthouse CI (LHCI) Environment:**
   - Runner: GitHub Actions `ubuntu-latest`, `3`–`5` runs per URL (`median-run` aggregation).
   - Emulation: Lighthouse Mobile preset (`412x823`, simulated 4G `150ms` RTT / `1.6 Mbps`, `4x` CPU slowdown) + Desktop preset (`1350x940`, broadband).
   - Thresholds: `Performance >= 0.95`, `Accessibility >= 0.95`, `Best Practices >= 0.95`, `SEO >= 0.90`, `LCP <= 2000ms` (desktop; `<= 2500ms` warning / `<= 2000ms` target on throttled mobile via static pre-painted HTML hero), `CLS <= 0.02`, **`TBT <= 150ms`** (mobile; `<= 50ms` desktop).
4. **Interaction Latency (Replacing Lab INP):** Playwright Chromium (`4x` CPU throttle) with `PerformanceObserver` (`type: 'event'`, `durationThreshold: 16`) across dock click, `Cmd/Ctrl+K` filtering, tab switching, and `5,000`-char chunking: CI hard gate **`<= 150ms`**, local engineering target **`<= 100ms`**. (CrUX field `INP <= 200ms` applies post-launch only.)

---

## 3. Release-by-Release Acceptance Criteria

### Release 1: Core Portfolio MVP + Baseline Security & A11y CI
- **Recruiter Clarity & SSG Hydration:** Cold canonical routes render pre-rendered content immediately (`renderToString` + `hydrateRoot` with `{ identifierPrefix: 'os-' }`, `0` cold-SSR `<Suspense>` fallbacks, `onRecoverableError` capturing `0` errors, `MutationObserver` confirming `0` `#root` child teardown, and `javaScriptEnabled: false` preserving readable semantic HTML + `/docs/resume.pdf` links; `NOT RUN - Phase 0`); role (**AI Engineer | Backend & SDE**), core stack, top verified project CTA, **Resume**, **GitHub**, **LinkedIn**, and **Contact** are accessible in `<= 2` clicks.
- **Window Manager:** Single-click/Enter idempotent icon opening, pointer-capture drag (`translate3d`), Bottom-Right corner resize (`>= 1024px`), `Maximize/Restore`, Dock minimize/restore toggle, stable JSX DOM ordering (zero scroll loss on focus), z-index normalization, debounced `reclampAllWindows()`, and full keyboard equivalence.
- **Responsive Mobile & Tablet:** `< 768px` renders Mobile App Launcher Grid + `100dvh` App Sheet (`← All Apps`) + `history.pushState` Back support; `768px–1023px` auto-maximizes windows with `44px` coarse touch controls; `document.documentElement.scrollWidth <= document.documentElement.clientWidth` everywhere (`320px–1440px`).
- **Baseline Security & A11y Gates Active in CI:** `script-src 'self'`, `object-src 'none'`, `frame-src 'none'`, `frame-ancestors 'none'`, zero `securitypolicyviolation` events, zero `@axe-core/playwright` critical/serious violations, focus ring `>= 3:1` contrast on teal bars, `gitleaks`, OSV/Trivy, and `0` unverified projects in `dist/`.

### Release 2: Developer Terminal, Backend Workspace & System Design Studio
- **Terminal (`portfolio-sh`):** Allowlisted `Map` parser supporting `help`, `about`, `projects [slug]`, `skills`, `backend`, `ai`, `resume`, `contact`, `open <app>`, `clear`; `256`-char input cap, `200`-line ring buffer, BiDi/control-char stripping, `ArrowUp/Down` history, `Tab` autocomplete.
- **Backend Workspace & System Design Studio:** Interactive API/JWT-RBAC/Cache-Queue/Observability tabs and HLD/LLD blueprints; `< 640px` mobile step-flow fallback; embedded OpenAPI/RFC 7807 snippets validated in CI; canonical `IntegrityBadge` rendered on every tab; lazy chunks `0 bytes` on `/` boot.

### Release 3: GenAI & RAG Lab, AI Agent & MCP Studio, AI/DL & LLM Studio
- **GenAI & RAG Lab:** Local deterministic chunker (`<= 5,000` chars), golden-corpus BM25 vs Cosine vs RRF inspector (`Recall@K`, `MRR`, `nDCG@K`, `hit rate` IR metrics), below-cutoff refusal thresholds, and RAGAS eval concepts.
- **AI Agent & MCP Studio:** Agent lifecycle & error-recovery trace stepper, Zod `extra="forbid"` tool boundary sandbox (plus `depth <= 20` JSON bomb guard), HITL confirmation gate simulation, and MCP Host/Client/Server JSON-RPC 2.0 + security boundaries.
- **AI, DL & LLM Studio:** Dedicated **ML & Deep Learning Foundations** tab, **Production AI / LLMOps** tab, LoRA/QLoRA explorer, and **Architecture-Aware VRAM Calculator** computing exact Weight + GQA KV-Cache (`2 * L * n_kv * d_h * B * S * b_kv / 8`) separately from explicitly labeled Activation & CUDA overhead estimates.

### Release 4: Hardening, Cross-Browser Sign-Off & Production Cutover
- Full 5-project Playwright matrix ([BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md)), visual screenshot regression baselines (`animations: 'disabled'`, masked clock), manual NVDA + VoiceOver + TalkBack + physical iOS/Android check, `200%` zoom & `320px` reflow verification, complete `SEC-01`–`SEC-13` Adversarial Matrix sign-off, live AWS CloudFront (or GCP Cloud CDN) security header & smoke verification, and OIDC/WIF production deployment.

### Phase 7 *(Deferred)*: Optional FastAPI Backend & Read-Only AI Copilot
- Triggered only on explicit approval; requires passing `SEC-14`–`SEC-24`, SQLi/Text-to-SQL AST isolation, rate-limit `429` & daily spend circuit breaker tests, buffered/verified Top-K `chunk_id` provenance checks, and Phase 7 retrieval/faithfulness/red-team eval suite (`Recall@5 >= 0.95`, `Faithfulness >= 0.98`, `0%` secret leak).

---

## 4. Hard CI Build-Failure Conditions

A PR or Release build MUST fail if any of the following occur:
1. TypeScript (`pnpm exec tsc6 --noEmit`), ESLint security rules (banning `any`, `eval`, `Function`, `dangerouslySetInnerHTML`, raw `<a target="_blank">`, `src/os -> src/apps` imports), `scripts/verify-csp-html.ts` HTML AST + SRI gate, container digest placeholder check (`@sha256:[0-9a-f]{64}`), or Vitest fails.
2. Any record in `dist/` fails `VerifiedContentSchema`, leaks `pending_verification`/`UNVERIFIED` markers, or has non-`https:`/`mailto:` links.
3. Initial `/` JS transfer exceeds `160 KB` gzipped or lazy Studio chunks load on `/`.
4. Playwright detects JS errors, unexpected dialogs, `securitypolicyviolation`, horizontal overflow (`scrollWidth > clientWidth`), or `>= 1` `critical`/`serious` `axe-core` issue.
5. `gitleaks` detects secrets, `osv-scanner` / `trivy` reports unmitigated High/Critical CVEs, lockfile install fails, or Lighthouse CI misses threshold gates.
