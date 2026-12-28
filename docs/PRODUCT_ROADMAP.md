# Product Roadmap — Personal Developer OS

> **Purpose:** Organize delivery into four disciplined production-quality releases (`Release 1–4`) plus an explicitly deferred `Phase 7` backend/Copilot milestone—ensuring security and accessibility gates run from Release 1 onward.

---

## 1. Four-Release Plan + Deferred Phase 7

| Release | Scope Summary | Target Audience Value | Dependencies & Entry Gates |
| --- | --- | --- | --- |
| **Phase 0 / 0.1 / 0.2 — Blueprint, CTO Audit & Cloud Readiness** *(Current)* | `34` specifications + `README.md` (`35` files) covering React SSG hydration, AWS/GCP cloud architectures, Docker/K8s, CI/CD, versioning, browser compatibility, secrets, and runbooks. | Eliminates CSP/hydration/cloud/version gaps before scaffolding begins. | User approval of `ADR-001`, `ADR-012`, `ADR-013`, `ADR-004`, and verified portfolio inputs. |
| **Release 1 — Core Portfolio MVP + Baseline CI** | Desktop OS Shell, Window Manager (drag + SE resize + keyboard), Mobile OS (`<768px`), Tablet mode (`768–1023px`), About Me Recruiter Hub, Verified Project Studio (shipping verified subset first), HTML/PDF Resume, Quick Contact Modal + **Release 1 Security (`script-src 'self'`), Zero-Hydration-Mismatch Gate, A11y (`axe-core`), Bundle (`<=160 KB`), `gitleaks` & Schema CI Gates**. | Full recruiter-ready MVP communicating AI + Backend SDE identity cleanly and securely on day 1. | Approved `ADR-001`, `ADR-012`, `ADR-013`, `ADR-004`; verified bio, links, `resume.pdf`, SIH wording, and verified project evidence (`>= 2` projects). |
| **Release 2 — Backend & CLI Systems** | Developer Terminal (`portfolio-sh`), Backend Engineering Workspace (`backend-studio`), System Design Studio (`system-design`) including `<640px` vertical diagram fallback & OpenAPI/RFC7807 schema CI checks. | Deep proof of Backend, API, DB, caching, and distributed systems engineering. | Release 1 Window Manager, lazy chunk isolation, and shared JSX SVG components. |
| **Release 3 — Applied AI, RAG, Agents & LLM Studios** | Generative AI & RAG Lab (`rag-lab`), AI Agent & MCP Studio (`agent-mcp-studio`), AI, DL & LLM Engineering Studio (`llm-studio` with ML/DL foundations, Production AI/LLMOps & exact GQA KV-cache VRAM calculator). | Deep proof of applied AI/GenAI engineering with strict 4-tier integrity badges and deterministic eval suites. | Release 1 UI kit, curated ~20 KB corpus, lazy-loaded Zod sandbox, and math oracles. |
| **Release 4 — Hardening, Cross-Browser QA & Cloud Cutover** | Full 5-project browser matrix, visual screenshot baselines, manual NVDA + VoiceOver + TalkBack + physical iOS/Android check, `200%` zoom/`320px` reflow audit, `SEC-01`–`SEC-13` sign-off, live AWS CloudFront (or GCP Cloud CDN) header/smoke verification & polish. | Production certification across browsers, assistive tech, and cloud edge headers. | Releases 1–3 feature freeze & OIDC/Terraform prod gate. |
| **Phase 7 *(Deferred)* — Optional FastAPI & Read-Only AI Copilot** | Isolated hardened FastAPI container (ECS Fargate / Cloud Run, `/healthz`), verified Contact email API, optional Read-Only Portfolio AI Copilot grounded strictly in verified corpus (buffered Top-K verification, daily cost circuit breaker -> local search fallback). | Live interactive Q&A *only if* justified by hosting budget and security sign-off. | Explicit owner approval, Secrets Manager setup, API budget, and passing `SEC-14`–`SEC-24`. |

---

## 2. Prioritization Matrix (MoSCoW)

### Must Have (Releases 1–4 Core)
- Immediate visual + textual clarity of **AI Engineer with strong Backend & SDE foundations** (`<= 30s` / `<= 2` clicks).
- Warm Tactile Workstation design system (`#F6F1E4` cream, `#EDE4D0` beige, `#6BA6AB`/`#1F6E75` muted teal, `#4C6B50` sage, `#1F201E`/`#2E2A26` charcoal, hard shadows, crisp `2px` borders).
- 9 singleton `AppId`s (`about`, `projects`, `resume`, `terminal`, `backend-studio`, `system-design`, `rag-lab`, `agent-mcp-studio`, `llm-studio`) + Quick Contact Modal.
- Strict build-time exclusion of `draft` / `pending_verification` projects (`0` leaks in `dist/`).
- Canonical static SEO routes (`/projects/<slug>`) + legacy `/?app=` boot adapter.
- Native `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'` CSP, WCAG 2.1 AA, and `prefers-reduced-motion` / `prefers-contrast: more`.

### Should Have
- `Cmd/Ctrl + K` Quick Launcher / Spotlight palette.
- Left/Right desktop window half-snap presets alongside SE corner resize and Maximize.
- Session-only `Reduce Motion` and `Sound` (default OFF) toggles in Top Menu Bar.

### Could Have (Non-Blocking Polish)
- Client browser telemetry readout inside a tiny OS status popover (honestly labeled as client `performance.memory` / FPS, never fake server CPU).
- Copy-as-Markdown summary export inside verified Project Studio case studies.

### Won't Have / Rejected for V1
- **Rejected:** Standalone 10th `ml-dl-studio` app (consolidated concisely inside `llm-studio`), `<iframe>` PDF embed / `pdf.js`, persisted `platinum-accessible` theme switcher (anti-FOUC inline script conflicts with `script-src 'self'`), 8-direction border resizing, fake AI chat, exposed shell execution, unnecessary Redis/DB backends, and WebGL/3D bloat.
