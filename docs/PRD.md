# Product Requirements Document (PRD) — Personal Developer OS

> **Product Name:** Personal Developer OS  
> **Tagline:** Build. Explore. Innovate.  
> **Document Owner:** CTO / Product Architecture Lead  
> **Status:** Corrected Baseline Specification (Task 00.1)

---

## 1. Executive Summary & Product Vision

**Personal Developer OS** is an interactive developer portfolio styled as a calm, tactile desktop operating system rather than a conventional scroll-through webpage. Its purpose is to make technical exploration memorable while communicating unmistakable engineering credibility to recruiters, engineering managers, and technical interviewers.

### Critical Career Identity Constraint
The desktop operating system metaphor is **strictly the visual and interactive shell**. It is **not** the developer's specialization.

The portfolio must establish, within seconds of initial load, that the developer's core professional identity is:

> **AI Engineer with strong Backend Engineering and Software Development Engineering (SDE) foundations.**

Every layout hierarchy, default open window, recruiter quick-action, interactive studio, and verified project case study reinforces competence across:
1. **Backend & Distributed Software Engineering** (Python/FastAPI, Node.js/TypeScript/Express, PostgreSQL/MongoDB, Redis, WebSockets/SSE, queues, Docker, CI/CD, API security).
2. **Applied AI, ML/DL, RAG, Agents & LLM Engineering** (ML/DL foundations, Transformers, chunking/embeddings, hybrid retrieval, reranking, evaluation, agent/MCP orchestration, LoRA/QLoRA, quantization, inference optimization, AI security & LLMOps).
3. **Production-Minded System Design & Verified Real Projects** (architecture trade-offs, database/API contracts, testing, and security).

---

## 2. Repository & Fact Verification Baseline

### Verified Repository Facts
- Inspected `c:\Users\user\OneDrive\Desktop\portfolio` on **2026-12-27**: contains `/docs` markdown specifications **only** (`0` application source files, no `package.json`, no `.git`, no `resume.pdf`, no local project repos).

### Unverified Portfolio Data Requiring Developer Input
All personal and project-specific claims remain **strictly unverified** until primary source artifacts are submitted and pass [EVIDENCE_AND_VERIFICATION_POLICY.md](./EVIDENCE_AND_VERIFICATION_POLICY.md):
- **Developer Identity:** Full name, degree/university, graduation timeline, target job titles, location, email, GitHub handle, LinkedIn URL.
- **Candidate Projects Named in Discovery Brief:** `AssetFlow AI`, `Bharat Business Copilot`, `RasadTwin`, `SafeWalk AI`, `NexRoute`, `BugTracker Pro`, `Text-to-SQL`. *(None exist in the workspace; no metrics, architecture, live URLs, test status, or deployment status may be fabricated.)*
- **Achievements & Resume:** Verified `resume.pdf` file, certifications, and **Smart India Hackathon (SIH)** participation/recognition exact wording.

---

## 3. Target Audience & Value Proposition

| Persona | Primary Goal | Needs Within 30 Seconds | Portfolio Friction to Eliminate |
| --- | --- | --- | --- |
| **Technical Recruiter / Sourcer** | Screen fit for AI / Backend / SDE roles | Role focus, core stack summary, verified projects, instant Resume, GitHub/LinkedIn, Contact | Having to hunt through obscure desktop icons or play a game to find a resume |
| **Engineering Manager / Staff Engineer** | Assess production instincts, backend depth, and system design maturity | Architecture diagrams, DB/API choices, trade-offs, testing/security decisions, verified code links | Superficial UI tricks without backend/architecture substance |
| **AI / ML Technical Interviewer** | Probe depth in ML/DL, RAG, Agents/MCP, LLM serving, and evaluation honesty | Interactive labs with exact GQA math & sound engineering, strict distinction between demos and empirical runs | Inflated claims, fake AI chat demos, unverified accuracy percentages |
| **Peer Engineer / Collaborator** | Explore craft, UI/UX execution, and technical curiosity | Smooth window interactions, clean simulated CLI, thoughtful retro-modern aesthetic | Laggy drag interactions, unreadable retro fonts, broken mobile experience |

---

## 4. Product Goals & Explicit Non-Goals

### Goals
1. **Recruiter Clarity First (`<= 30s` / `<= 2` clicks):** On cold `/` load, **About Me** is immediately visible and focused, presenting identity, target role, core stack, top verified project CTA, **Resume**, **GitHub**, **LinkedIn**, and **Contact**.
2. **Authentic Engineering Depth (9-App Architecture):** Deliver 9 focused OS applications (`About Me`, `Project Studio`, `Resume & Achievements`, `Developer Terminal`, `Backend Engineering Workspace`, `System Design Studio`, `Generative AI & RAG Lab`, `AI Agent & MCP Studio`, `AI, DL & LLM Studio`) plus a **Contact** quick modal—without diluting focus into an encyclopedic 10+ app backlog.
3. **Strict 4-Tier Implementation Integrity:** Tag every interactive module/tab with one canonical integrity tier so technical reviewers never confuse an educational visualization or simulation with live production inference.
4. **3-Axis Project Evidence & Truthfulness:** Separate static portfolio content verification (`recordStatus`, 6-stage `maturityStage`, and `ClaimEvidence`) from interactive lab tags; exclude all `draft` / `pending_verification` items from production builds (`dist/`).
5. **Retro + Modern Hybrid Craft, Security & Accessibility:** Warm Tactile Workstation aesthetic with native `script-src 'self'` CSP, zero unsafe HTML/shell execution, WCAG 2.1 AA accessibility, and responsive `< 768px` Mobile OS layout.

### Non-Goals (Out of Scope for V1)
- **No Fake AI Inference:** No static canned responses disguised as real LLM calls.
- **No Premature Backend Infrastructure:** No backend server, SQL/NoSQL database, Redis cluster, or live LLM agent in Releases 1–4 unless a verified requirement triggers deferred Phase 7.
- **No Arbitrary Shell Execution:** Developer Terminal simulates allowlisted portfolio commands only.
- **No Unnecessary 3D/WebGL, Glassmorphism, or Hacker Tropes:** Avoid WebGL bloat, neon cyberpunk palettes, heavy glassmorphism, or literal Win95/Mac OS clones.

---

## 5. Core Application Modules & Integrity Classification

### 5.1 Canonical 4-Tier Integrity Classification (Interactive Modules)
Every interactive tab or workspace declares **exactly one** canonical tier:
1. **`Educational Visualization`** — Interactive diagrams, architectural walkthroughs, and concept explainers.
2. **`Simulated Demonstration`** — Client-side deterministic state machines modeling real system behavior with explicitly labeled synthetic inputs.
3. **`Working Local Demonstration`** — Real client-side deterministic computation (allowlisted CLI, chunker/token counter, golden-corpus similarity math, Zod tool boundary validator, GQA KV-cache VRAM math).
4. **`Verified Production Integration`** *(Deferred to Phase 7+ — blocked in Releases 1–4 CI)* — Live server-backed/API-backed feature verified by contract and health checks.

### 5.2 Application Manifest (9 Singleton `AppId`s + Contact Modal)

| Module (`AppId`) | Release | Career Proof | Classification / Verification Model |
| --- | --- | --- | --- |
| **Desktop & Window Manager** *(OS Shell)* | Release 1 | Frontend craft & UI architecture | `Working Local Demonstration` (UI Engine) |
| **About Me & Recruiter Hub** (`about`) | Release 1 | Clear AI + Backend SDE positioning | Verified Content (`recordStatus === 'verified'`) |
| **Project Studio** (`projects`) | Release 1 | Verified engineering case studies & repos | Verified Content + 6-Stage `maturityStage` + `ClaimEvidence` |
| **Resume & Achievements** (`resume`) | Release 1 | Formal credentials, HTML resume, PDF, SIH | Verified Content (`recordStatus === 'verified'`) |
| **Contact** *(Quick Modal + About anchor)* | Release 1 | Direct recruiter contact & verified links | Verified Content |
| **Developer Terminal** (`terminal`) | Release 2 | Developer fluency & keyboard UX | `Working Local Demonstration` (Allowlisted CLI) |
| **Backend Engineering Workspace** (`backend-studio`) | Release 2 | Backend/API/DB/Cache/Queue depth | `Educational Visualization` + `Simulated Demonstration` (per tab) |
| **System Design Studio** (`system-design`) | Release 2 | HLD/LLD, schemas, trade-offs & scaling | `Educational Visualization` |
| **Generative AI & RAG Lab** (`rag-lab`) | Release 3 | Ingestion, hybrid search, IR eval & guardrails | `Educational Visualization` + `Working Local Demonstration` (per tab) |
| **AI Agent & MCP Studio** (`agent-mcp-studio`) | Release 3 | Agent loops, HITL, MCP protocol & AI security | `Educational Visualization` + `Simulated Demonstration` + `Working Local Demonstration` (per tab) |
| **AI, DL & LLM Engineering Studio** (`llm-studio`) | Release 3 | ML/DL foundations, LoRA, GQA VRAM math & Production AI | `Educational Visualization` + `Working Local Demonstration` (per tab) |

---

## 6. Success Criteria (Reconciled Across Releases 1–4)

- **Recruiter Comprehension (`<= 30s` / `<= 2` clicks):** Moderated 5-user check plus automated preconditions confirm role, stack, verified flagship project link, Contact, and Resume are reachable within 2 clicks on cold load.
- **Canonical Shareable Case Studies:** Every verified project owns a static canonical URL (`/projects/<slug>`) with project-specific `<title>`, Open Graph tags, and crawler-readable semantic summary.
- **100% Verification Honesty:** Zero `draft` or `pending_verification` items, unsourced metrics, or guessed URLs exist in compiled `dist/` assets.
- **Performance & Accessibility:** Measured on served static `dist/` builds per [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md): `<= 160 KB` gzipped initial `/` JS graph, Lighthouse `Performance >= 95`, `Accessibility >= 95`, `Best Practices >= 95`, `SEO >= 90`, `CLS <= 0.02`, `TBT <= 150ms` (mobile), Playwright Event Timing `<= 150ms` CI, and zero critical/serious `axe-core` issues.
- **Security:** Native `script-src 'self'`, `object-src 'none'`, `frame-src 'none'`, `frame-ancestors 'none'`, zero `securitypolicyviolation` events, and passing `SEC-01`–`SEC-13` adversarial gates active from Release 1.
