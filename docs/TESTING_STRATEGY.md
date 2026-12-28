# Testing Strategy — Personal Developer OS

> **Purpose:** Risk-based, 13-layer quality and security verification plan aligned with [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) and [SECURITY_TEST_MATRIX.md](./SECURITY_TEST_MATRIX.md).  
> **Current Status:** `NOT RUN - Phase 0` (no code or dependencies installed).

---

## 1. Test Environments & Mandatory Fixtures

### 1.1 Test Environments
1. **Fast PR Unit/Schema Runner (`ubuntu-latest`, pinned Node 26 LTS):** `pnpm exec tsc6 --noEmit`, ESLint security rules, `scripts/validate-content.ts`, `scripts/verify-csp-html.ts` (`parse5`/`htmlparser2` HTML AST scan), Vitest + React Testing Library (`jsdom`).
2. **Production Static Parity Container (`Docker Nginx` on `http://127.0.0.1:4173`):** Serves the compiled `dist/` directory (`renderToString` SSG) with exact CloudFront/ALB security and cache header parity ([DOCKER_ARCHITECTURE.md](./DOCKER_ARCHITECTURE.md)). **Never run hydration, CSP, bundle-size, or Lighthouse tests against a dev server.**
3. **Cross-Browser & Assistive Matrix ([BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md)):** Playwright projects (`chromium`, `firefox`, `webkit`, `mobile-chrome`, `mobile-safari`), plus manual Release 4 NVDA (Windows), VoiceOver (macOS/iOS), and TalkBack (Android) checks.

### 1.2 Mandatory Test Fixtures (`tests/fixtures/`)
- `portfolio.valid.fixture.ts` — 2 verified projects with complete 9-section case studies & `ClaimEvidence`.
- `portfolio.invalid.fixture.ts` — `pending_verification` items, unsourced metrics, and `javascript:`/`//` URLs asserting build gate rejection.
- `rag-golden-corpus.fixture.json` — Curated ~20 KB corpus + 15 golden queries (including 3 out-of-domain queries expecting below-cutoff refusal).
- `adversarial-payloads.fixture.ts` — XSS, prototype-pollution keys, BiDi/ANSI escapes, 5 MB DoS strings, `depth > 20` nested JSON, malformed `localStorage`.
- `resume-missing.fixture` — Absent `/docs/resume.pdf` verifying graceful accessible fallback.

---

## 2. Thirteen-Layer Testing Architecture

| Layer | Tools | Execution Scope | Behavioral & Risk-Based Target |
| --- | --- | --- | --- |
| **1. Static, HTML AST & Schema** | `tsc6`, ESLint, `validate-content.ts`, `verify-csp-html.ts` (`parse5`/`htmlparser2`) | Every commit & PR | `100%` of `src/data/verified/` pass Zod schemas (`0` drafts in `dist/`); bans `any`, `eval`, `dangerouslySetInnerHTML`, `src/os -> src/apps` imports; HTML AST parser verifies `0` inline `<script>`/`<style>`/`on*` attrs/`data:` assets (`assetsInlineLimit: 0` + `modulePreload.polyfill: false`) and only same-origin `/assets/*.js` refs. |
| **2. Unit Logic** | **Vitest** | Every commit & PR | `>= 90%` branch coverage across `src/lib/` + `useWindowStore` (clamping, z-index renormalization, desktop-bound protection on mobile resize, `sanitizeExternalUrl`, terminal `Map` parser, `safeJsonParse`, RAG chunker/RRF, GQA VRAM oracle). |
| **3. Component** | **Vitest + RTL** | Every PR | Window chrome controls, Dock minimize/focus toggle, `QuickLauncher`, `ContactModal` clipboard fallback, `IntegrityBadge` (canonical 4 tiers), `AppErrorBoundary`, HTML Resume missing-PDF state. |
| **4. Integration** | **Vitest + RTL** | Every PR | Zustand <-> URL canonical path sync & debounced `replaceState`, selector isolation (`renderCount` proof during drag), `localStorage` post-mount fallback, `aria-live` announcements. |
| **5. End-to-End & Hydration *(Future Suite — NOT RUN)*** | **Playwright** | Every PR (`chromium`, `mobile-chrome`) / `main` (all 5 projects) | Served `dist/` walkthroughs across `/`, `/projects/<slug>`, `/resume`, `/terminal`, `/labs/*`, and `/404.html`: Recruiter `<= 2`-click flow, multi-window drag/SE resize/maximize/restore, canonical & legacy `/?app=` sync, **`0` cold-SSR `<Suspense>` fallbacks**, deterministic `identifierPrefix: 'os-'` `useId` parity, **`window.__portfolioHydrationErrors.length === 0` (`onRecoverableError`)**, **pre-hydration `addInitScript` `MutationObserver` zero `#root` child teardown proof**, `0` console mismatch warnings (`#418`/`#425`), and **`javaScriptEnabled: false` readable semantic HTML & `/docs/resume.pdf` navigation**. |
| **6. API Contract** | Vitest (Rel 2) / Pytest (Phase 7) | Rel 2+ / Phase 7 | **Rel 2:** Validates OpenAPI 3.1 / RFC 7807 snippets embedded in Backend Studio. **Phase 7:** OpenAPI schema conformance, `extra="forbid"` `422`, SSE chunk framing. |
| **7. Accessibility** | **`@axe-core/playwright`** + Manual Audit | Rel 1+ PRs & Rel 4 sign-off | `0` critical/serious `axe-core` issues across `320px–1440px`, focus ring `>= 3:1` on `#6BA6AB`, keyboard-only full traversal, `prefers-reduced-motion` + `prefers-contrast: more`, manual NVDA/VoiceOver/TalkBack pass in Rel 4. |
| **8. Security / Adversarial** | Vitest + Playwright + `gitleaks` + `osv-scanner` | Rel 1+ PRs (`SEC-01`–`13`) / Phase 7 (`SEC-14`–`24`) | `securitypolicyviolation` listener + `dialog` listener on served `dist/`; full 24-case matrix in [SECURITY_TEST_MATRIX.md](./SECURITY_TEST_MATRIX.md). |
| **9. Regression & Visual** | **Playwright** `toHaveScreenshot()` | Rel 4 / `main` | Linux CI snapshots (`animations: 'disabled'`, masked clock) at `1440x900` & `375x812`; backward-compat URL & corrupt-storage regression locks. |
| **10. Performance** | **LHCI** + Playwright Event Timing + `size-limit` | Rel 1+ (`main`/PR budget) | `<= 160 KB` gz full initial `/` JS graph; lazy Studio chunks `0 bytes` on `/`; SVGs `< 3 KB`; LHCI `TBT <= 150ms` & Playwright Event Timing `<= 150ms` CI (`<= 100ms` local). |
| **11. Cross-Browser** | **Playwright** (5 projects per [BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md)) | `main` & Release tags | `setPointerCapture` / `pointercancel`, `100dvh`, Safari 100-call `replaceState` throttle, clipboard denial fallback, physical iOS Safari & Android Chrome verification in Rel 4. |
| **12. Mobile** | **Playwright** (`hasTouch: true`) | Rel 1+ PRs | `document.documentElement.scrollWidth <= document.documentElement.clientWidth` across `320px`, `375px`, `639px`, `767px`, `768px`, `1024px`, `1440px`; state preservation across `768px` resize; `< 640px` step-flow diagrams; mobile Back `pushState`. |
| **13. Failure Injection** | **Vitest + Playwright** route intercept | Rel 1+ PRs | `localStorage` `SecurityError`/`QuotaExceededError`; `500` on lazy Studio chunk triggers isolated `AppErrorBoundary` + `lazyWithRetry`; `pointercancel` mid-drag; `clipboard.writeText` rejection. |

---

## 3. AI Evaluation Strategy (Deterministic Releases vs. Phase 7)

### Releases 1–4 (`rag-lab`, `agent-mcp-studio`, `llm-studio` — Active in Rel 3)
- **Golden IR Retrieval Tests:** Assert deterministic chunk overlap invariants (`overlap < chunkSize`), verify Hybrid RRF outperforms or matches single retrievers on `rag-golden-corpus.fixture.json`, verify `Recall@K`, `MRR`, and `nDCG@K` analytical outputs, and confirm out-of-domain queries trigger below-threshold refusal cleanly without network calls.
- **Agent & Math Oracles:** Verify Zod `strict()` rejects malformed/extra tool parameters, HITL pauses mutating tools (`delete_record`, `send_email`), and GQA VRAM calculations match analytical hand-verified fixtures (`Llama-3.1-8B` $128\text{ KiB/tok}$ vs `Llama-2-7B` $512\text{ KiB/tok}$ vs `Gemma-2-9B` $d_h=256$) within `<= 0.5%`.
- **Anti-Masquerade Audit:** Build fails if any Releases 1–4 module declares `verified_production_integration`.

### Phase 7 *(Deferred — Required Only if Live Copilot Enabled)*
- **Retrieval & Grounding:** `>= 50–100` golden query benchmark (`Recall@5 >= 0.95`, `MRR >= 0.85`, `nDCG@5 >= 0.85`, unanswerable abstention accuracy `>= 0.95`), deterministic entity/metric allowlist check (`chunk_id ∈ retrieved_top_k`), and LLM-judge/NLI `Faithfulness >= 0.98`.
- **Adversarial Prompt & Cost Gates:** `>= 30` prompt-injection/exfiltration fixtures (`0%` secret leak, `0%` XSS, `>= 98%` safe refusal), worst-case prompt `<= 2,600` input / `<= 350` output tokens, fallback search `p95 <= 150ms`, Copilot E2E `p95 <= 4.5s`, and `429 Retry-After` + spend circuit breaker verification.
