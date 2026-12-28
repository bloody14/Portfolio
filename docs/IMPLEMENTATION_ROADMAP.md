# Implementation Roadmap — Personal Developer OS

> **Note:** Tasks 00, 00.1 & 00.2 complete **Phase 0 / 0.1 / 0.2** only. Do not initialize packages or write code until open decisions in [DECISION_LOG.md](./DECISION_LOG.md) are approved and Release 1 verification assets are provided.

---

## Phase 0 / 0.1 / 0.2: Repository Inspection, Blueprint, CTO Audit & Cloud-Native Readiness *(Current)*
- **Deliverables:** `34` specifications + `README.md` (`35` files total) in `/docs` covering React SSG (`renderToString` + `hydrateRoot`), AWS/GCP cloud architectures, Docker/K8s, CI/CD OIDC/Terraform, dependency policy, browser matrix, secrets/infrastructure security, and runbooks.
- **Dependencies:** User discovery brief, visual references, and parallel multi-agent reviews.
- **Acceptance Criteria:** Zero application source code/dependencies/cloud resources initialized; all contradictions resolved; zero P0 red-team blockers unresolved.

---

## Release 1: Core Portfolio MVP + Baseline Security & A11y CI
*(Maps to `PRODUCT_ROADMAP.md` Release 1; integrates OS Shell, Window Manager, Portfolio Content, and Baseline CI Security/A11y Gates from day 1.)*
- **Deliverables:**
  1. Approved scaffold (`Vite 8 + React 19 SSG [renderToString + hydrateRoot + preloadRouteComponent + identifierPrefix: 'os-'] + TypeScript 6 [tsc6 via ADR-015] + Tailwind v4 + Motion 15 LazyMotion domAnimation + Zustand 5` recommended per `ADR-001` & [VERSION_AND_DEPENDENCY_POLICY.md](./VERSION_AND_DEPENDENCY_POLICY.md)), explicit `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']`, `assetsInlineLimit: 0` (asset `data:` URI suppression), `modulePreload: { polyfill: false }`, build-time `validate-content.ts` + `verify-csp-html.ts`, self-hosted fonts (`Plus Jakarta Sans` + `IBM Plex Mono` `400, 600`).
  2. Single adaptive `WorkspaceShell` (`Desktop >= 1024px`, `Tablet 768–1023px` auto-maximized + `44px` coarse bars, `Mobile < 768px` App Grid + `100dvh` Sheet + `history.pushState` Back), Right-Edge Single-Click Idempotent Icons, Floating Pill Dock, `Cmd/Ctrl+K` Quick Launcher, and `ContactModal`.
  3. Orthogonal `useWindowStore` (`mode`, `isMinimized`, `focusOrder`, stable JSX order, pointer-capture `translate3d` outer/inner split, `SE` corner resize `>= 1024px`, desktop-bound preservation on mobile resize, `lazyWithRetry` + `AppErrorBoundary`).
  4. Verified **About Me**, **Project Studio** (shipping verified project subset + `maturityStage` + `ClaimEvidence`), and accessible **HTML Resume + Open/Download `/docs/resume.pdf`** (plus verified SIH wording).
  5. Docker/Nginx header-parity test container + Cloud Edge Headers (AWS CloudFront `ResponseHeadersPolicy` + CloudFront Function OR GCP ALB `customResponseHeaders`: `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`) + CI Pipeline (`pnpm exec tsc6 --noEmit`, ESLint, `verify-csp-html.ts` AST gate, Semgrep, Vitest, Playwright served-`dist/` zero-hydration-mismatch/`onRecoverableError`/CSP/E2E/`axe-core`/`scrollWidth <= clientWidth`, `size-limit <= 160 KB`, `gitleaks` `fetch-depth: 0`, `osv-scanner`, LHCI baseline) via Cloud OIDC/WIF ([CI_CD_ARCHITECTURE.md](./CI_CD_ARCHITECTURE.md)).
- **Dependencies:** Owner approval of `ADR-001`, `ADR-012` (AWS vs GCP), `ADR-013` (Browser floor), `ADR-004` (Fonts), verified bio/links, verified project evidence (`>= 2` projects), SIH wording, and scrubbed `resume.pdf`.
- **Acceptance Criteria:** Meets all Release 1 gates in [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) and `SEC-01`–`06`, `SEC-09`, `SEC-12`–`13`.
- **Risks & Mitigations:** *Risk:* Missing verified projects delays launch. *Mitigation:* Ship Release 1 with verified subset cleanly while excluding unverified drafts at build time.

---

## Release 2: Developer Terminal, Backend Workspace & System Design Studio
- **Deliverables:**
  1. **Developer Terminal (`terminal`):** Allowlisted frozen `Map` CLI (`help`, `about`, `projects [slug]`, `skills`, `backend`, `ai`, `resume`, `contact`, `open <app>`, `clear`), `256`-char cap, `200`-line ring buffer, BiDi/control-char strip, `ArrowUp/Down`, `Tab` autocomplete.
  2. **Backend Engineering Workspace (`backend-studio`):** 5 interactive tabs (`API Contract`, `Auth/JWT/RBAC`, `DB & Redis Cache`, `Async Queue & SSE/WS`, `Distributed Systems & Observability`) + `safeJsonParse`.
  3. **System Design Studio (`system-design`):** Build-time JSX SVG HLD/LLD blueprints with `< 640px` vertical step-flow fallback and trade-offs.
- **Dependencies:** Release 1 OS Shell, lazy chunk infrastructure, and shared `<IntegrityBadge>`.
- **Acceptance Criteria:** Passes Release 2 gates (`SEC-07`–`08`), OpenAPI/RFC7807 JSON validation tests, `0 bytes` fetched on `/` initial load, and `< 640px` zero overflow.

---

## Release 3: GenAI & RAG Lab, Agent & MCP Studio, AI/DL & LLM Studio
- **Deliverables:**
  1. **Generative AI & RAG Lab (`rag-lab`):** Ingestion/indexing explorer, local deterministic chunker (`<= 5,000` chars), golden-corpus BM25 + Cosine + RRF hybrid inspector, IR evaluation calculator (`Recall@K`, `MRR`, `nDCG@K`), and hallucination guardrails.
  2. **AI Agent & MCP Studio (`agent-mcp-studio`):** State-graph lifecycle & error-recovery trace, lazy-loaded **Zod `strict()`** tool boundary sandbox (`depth <= 20` bomb guard), HITL confirmation simulator, and MCP JSON-RPC 2.0 + security boundary explorer.
  3. **AI, DL & LLM Studio (`llm-studio`):** **ML & Deep Learning Foundations** tab, Tokenization/Prefill-Decode serving mechanics, **Architecture-Aware GQA VRAM Calculator** (`2 * L * n_kv * d_h * B * S * b_kv / 8` + explicit weight quant + labeled Activation/CUDA estimates), LoRA/QLoRA matrix, and **Production AI / LLMOps** tab.
- **Dependencies:** Release 1 UI kit, curated ~20 KB corpus fixture, and analytical VRAM test oracles.
- **Acceptance Criteria:** Passes Release 3 gates (`SEC-10`–`11`, `SEC-18`–`22` simulation bounds), golden RAG monotonicity tests, and analytical VRAM accuracy `<= 0.5%`.

---

## Release 4: Cross-Browser Hardening, Accessibility Certification & Production Cutover
- **Deliverables:** Full 5-project Playwright matrix ([BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md)), Linux CI visual screenshot regression baselines, manual NVDA + VoiceOver + TalkBack + physical iOS/Android check, `200%` zoom & `320px` reflow verification, full `SEC-01`–`SEC-13` Adversarial Matrix sign-off, CycloneDX SBOM + provenance, Terraform IaC apply (OIDC + manual Prod gate), and production AWS CloudFront (or GCP Cloud CDN) cutover + smoke checks ([DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md)).
- **Dependencies:** Releases 1–3 feature freeze.
- **Acceptance Criteria:** Complete sign-off across all 13 test layers in [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) and zero high/critical CVEs.

---

## Phase 7: Optional FastAPI Backend & Read-Only AI Copilot *(Deferred)*
- **Deliverables:** *Triggered ONLY upon explicit owner approval and budget:* Isolated digest-pinned non-root FastAPI container (`/healthz`), verified Contact email endpoint (`Turnstile` + CRLF strip), and Read-Only Portfolio AI Copilot (single-pass verified-corpus RAG, calibrated cosine refusal cutoff, buffered Top-K `chunk_id` validation pre-flush, daily cost circuit breaker -> local search fallback, optional SQL AST-isolated synthetic `Text-to-SQL` sandbox).
- **Dependencies:** Live Release 4 site + approved hosting/API budget + passing `SEC-14`–`SEC-24` and Phase 7 retrieval/faithfulness/red-team eval suite (`Recall@5 >= 0.95`, `Faithfulness >= 0.98`, `0%` secret leak).
