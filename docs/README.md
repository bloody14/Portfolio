# Personal Developer OS — Architecture & Engineering Blueprint

> **Product Name:** Personal Developer OS  
> **Tagline:** Build. Explore. Innovate.  
> **Phase:** Phase 0.2.1 — Final Technical Consistency Audit & Cloud-Native Deployment Readiness  
> **Status:** Documentation & Planning Only (No application code, dependencies, cloud resources, or deployments exist)

---

## 1. Epistemic Ledger & Verification Boundaries

| Category | Verified Status / Details |
| --- | --- |
| **Verified Repository Facts** | Workspace `c:\Users\user\OneDrive\Desktop\portfolio` contains **only** `/docs` (`34` specification documents + this `README.md` = `35` files total). Zero application source files, `package.json`, lockfiles, `.git` history, Dockerfiles, Terraform files, or `resume.pdf` artifacts exist. |
| **User-Provided Requirements** | Interactive desktop OS portfolio (**Warm Tactile Workstation — Retro + Modern Hybrid**) communicating unmistakable specialization as an **AI Engineer with strong Backend Engineering and Software Development foundations**; 9 modular apps + Contact modal; strict 4-tier integrity classification; static V1 portfolio hosted strictly on **AWS or Google Cloud** (Vercel & Netlify excluded); optional deferred Phase 7 container backend & read-only AI Copilot. |
| **Assumptions** | Target recruiters/engineers use evergreen browsers (`Chrome/Edge >=111`, `FF >=128`, `Safari/iOS >=16.4` per Tailwind v4 minimums, pending owner confirmation of rolling `N / N-1`); V1 serves static pre-rendered assets via AWS CloudFront / GCP Cloud CDN with zero runtime API keys; developer supplies verified bio, project `ClaimEvidence`, SIH wording, and scrubbed `resume.pdf` prior to Release 1 launch. |
| **CTO Recommendations** | **Vite 8 + React 19 SSG (`renderToString` + `hydrateRoot` + route chunk preload + `identifierPrefix: 'os-'`)** + TypeScript `6.0.2` (`tsc6` via `ADR-015`) + Tailwind CSS v4 + Motion 15 (`LazyMotion` `domAnimation`) + Zustand 5 + HTML5 AST CSP verification (`parse5`/`htmlparser2`); **AWS (`S3 + CloudFront + ACM + Route 53`)** primary static cloud (fixed Route 53 zone baseline `~$0.50/mo`, GCP alternative documented); Docker & optional K8s specs strictly decoupled from static V1; GitHub Actions OIDC/WIF + Terraform; zero V1 API keys. |
| **Requires User Approval / Verification** | Framework choice (`ADR-001`), Cloud provider (`ADR-012`: AWS vs GCP), Browser floor (`ADR-013`), Font pairing (`ADR-004`), Developer bio/links, Verified project evidence (`AssetFlow AI`, `Bharat Business Copilot`, `RasadTwin`, `SafeWalk AI`, `NexRoute`, `BugTracker Pro`, `Text-to-SQL`), scrubbed `resume.pdf`, and exact SIH wording. |

---

## 2. Complete Documentation Index (34 Specifications + README)

### Product
1. [PRD.md](./PRD.md) — Product vision, career positioning, personas, 9-app scope, 4-tier integrity, and verification baseline.
2. [FEATURE_SPECIFICATION.md](./FEATURE_SPECIFICATION.md) — Functional specs for OS shell, Contact modal, ML/DL/Backend/RAG/Agent/MCP/LLM/System Design studios, exact GQA VRAM math, and integrity metadata.
3. [USER_JOURNEYS.md](./USER_JOURNEYS.md) — Recruiter (`<= 30s` / `<= 2`-click), Engineering Manager, AI Interviewer, canonical deep-link, keyboard, and mobile flows.
4. [PRODUCT_ROADMAP.md](./PRODUCT_ROADMAP.md) — 4-Release Plan (`Release 1–4` + deferred `Phase 7`), MoSCoW prioritization, and anti-scope boundaries.

### Design
5. [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — WCAG-verified color tokens, typography scale (`Plus Jakarta Sans` + `IBM Plex Mono`), borders, hard-offset shadows, `44px` coarse touch chrome, and motion tokens.
6. [VISUAL_DIRECTION.md](./VISUAL_DIRECTION.md) — Retro + Modern Hybrid aesthetic synthesis, anti-patterns, iconography, and editorial tone.
7. [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md) — Breakpoints (`>=1280`, `1024–1279`, `768–1023` Tablet, `<768` Mobile OS), `viewport-fit=cover`, Safari `pushState` Back flow, and diagram fallbacks.

### Application & Cloud Architecture
8. [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) — React `renderToString` + `hydrateRoot` SSG correction, accurate Next.js `GET` `force-static` comparison, canonical routing, and 3-axis evidence model.
9. [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) — Directory tree, `entry-server`/`entry-client` preload hydration, single adaptive shell, 6-layer state separation, and `AppErrorBoundary`.
10. [WINDOW_MANAGER_ARCHITECTURE.md](./WINDOW_MANAGER_ARCHITECTURE.md) — Orthogonal `mode`/`isMinimized`/`focusOrder` state machine, stable JSX DOM order, pointer-capture + wrapper split, SE resize, and clamping.
11. [BACKEND_FUTURE_ARCHITECTURE.md](./BACKEND_FUTURE_ARCHITECTURE.md) — Deferred Phase 7+ FastAPI container (`ECS Fargate` / `Cloud Run`), `/healthz`, exact CORS, Text-to-SQL AST isolation, and client `src/services/` seam.
12. [AI_INTEGRATION_ARCHITECTURE.md](./AI_INTEGRATION_ARCHITECTURE.md) — Deferred Phase 7+ read-only verified-corpus Copilot, calibrated dense/rerank cutoff, buffered Top-K `chunk_id` check pre-flush, and fallback search.
13. [CLOUD_ARCHITECTURE.md](./CLOUD_ARCHITECTURE.md) — **New:** Complete AWS (`S3+OAC+CloudFront+ACM+Route53`, `ECR+ECS/App Runner`, `EKS`) vs. Google Cloud (`GCS+Cloud CDN+Ext ALB+Cloud DNS`, `Artifact Registry+Cloud Run`, `GKE`) architecture & pricing driver analysis.
14. [DOCKER_ARCHITECTURE.md](./DOCKER_ARCHITECTURE.md) — **New:** 15-point containerization strategy separating CI frontend Nginx parity container from deferred Phase 7 FastAPI Distroless/Slim container, Compose, Trivy, SBOM & Cosign.
15. [KUBERNETES_ARCHITECTURE.md](./KUBERNETES_ARCHITECTURE.md) — **New:** Optional 20-control EKS vs. GKE profile, explicit serverless-vs-K8s decision thresholds, and Helm/NetworkPolicy/PSS manifests.
16. [DEPLOYMENT_ARCHITECTURE.md](./DEPLOYMENT_ARCHITECTURE.md) — Unified deployment overview linking cloud edge headers, caching/skew resilience, and zero-telemetry CSP posture.
17. [CI_CD_ARCHITECTURE.md](./CI_CD_ARCHITECTURE.md) — **New:** 15-stage GitHub Actions OIDC/WIF pipeline, SAST/SCA/SBOM/Cosign gates, environment promotion, and Terraform split-dir IaC governance.
18. [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md) — **New:** Pre-deploy gates, promotion sequence, post-deploy smoke checks, AWS/GCP/container rollback commands, and SEV-1..4 incident playbook.

### Security, Compatibility & Quality
19. [SECURITY_ARCHITECTURE.md](./SECURITY_ARCHITECTURE.md) — CloudFront/ALB strict CSP (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), SVG/MD/Open-Redirect/Terminal hardening, and Phase 7 OWASP controls.
20. [SECRETS_AND_IDENTITY_MANAGEMENT.md](./SECRETS_AND_IDENTITY_MANAGEMENT.md) — **New:** 7-category credential taxonomy, explicit `0` V1 API keys confirmation, `VITE_` secret ban, Cloud Secret Manager, OIDC/WIF & rotation policy.
21. [INFRASTRUCTURE_SECURITY.md](./INFRASTRUCTURE_SECURITY.md) — **New:** 13-threat cloud & container matrix (`T-10`–`T-22`), CloudTrail/Audit Logs, `RPO`/`RTO`, patch SLAs, and documented-vs-tested control ledger.
22. [THREAT_MODEL.md](./THREAT_MODEL.md) — Application & AI STRIDE threat model (`T-01`–`T-09`) cross-linked to infrastructure threats (`T-10`–`T-22`).
23. [AI_SECURITY.md](./AI_SECURITY.md) — OWASP LLM Top 10 (2025) defenses, XML chunk framing, Unicode tag stripping, pinned MCP schema hashes, HITL binding, and SSE abort handling.
24. [SECURITY_TEST_MATRIX.md](./SECURITY_TEST_MATRIX.md) — 24-case adversarial security test matrix (`SEC-01`–`SEC-24`, `NOT RUN - Phase 0`).
25. [BROWSER_COMPATIBILITY.md](./BROWSER_COMPATIBILITY.md) — **New:** Desktop & mobile browser matrix (`USER DECISION REQUIRED` floor), 18 functional test areas, Playwright projects & physical-device/SR manual matrix.
26. [TESTING_STRATEGY.md](./TESTING_STRATEGY.md) — Risk-based 13-layer test architecture, fixtures, Docker/Nginx parity `dist/` server, hydration validation, and Phase 7 AI eval criteria.
27. [PERFORMANCE_AND_ACCESSIBILITY.md](./PERFORMANCE_AND_ACCESSIBILITY.md) — `<= 160 KB` initial JS graph, LHCI `TBT` + Playwright Event Timing (`<= 150ms` CI), `prefers-contrast`/`reduced-motion`, and WCAG 2.1 AA specs.
28. [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) — Authoritative Release 1–4 + Phase 7 behavioral, performance, and CI failure gates.

### Engineering & Governance
29. [VERSION_AND_DEPENDENCY_POLICY.md](./VERSION_AND_DEPENDENCY_POLICY.md) — **New:** Verified runtime/package versions (`Node 26`, `pnpm 12.31`, `React 19.3`, `Vite 8.4`, `TS 6.0.2`, `Tailwind 4.3`, `Motion 15`, `Python 3.14`), lockfile, cooldown & SBOM rules.
30. [CODING_STANDARDS.md](./CODING_STANDARDS.md) — Strict TypeScript, `src/os -> src/apps` isolation, `safeJsonParse`, canonical `IntegrityBadge`, and build-time `drafts/` exclusion.
31. [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md) — Release 1–4 + Phase 7 execution plan aligned with cloud OIDC/Terraform and baseline CI gates from Release 1.
32. [DECISION_LOG.md](./DECISION_LOG.md) — Updated ADRs (`ADR-001`–`ADR-015`) and pending owner approval register.
33. [EVIDENCE_AND_VERIFICATION_POLICY.md](./EVIDENCE_AND_VERIFICATION_POLICY.md) — 6-stage project maturity model, `ClaimEvidence` schema, and pre-publication PDF/SIH review checklist.
34. [ARCHITECTURE_REVIEW.md](./ARCHITECTURE_REVIEW.md) — CTO audit record (Tasks 00.1, 00.2 & 00.2.1), conflict resolutions, formal decision classifications, and change logs.
