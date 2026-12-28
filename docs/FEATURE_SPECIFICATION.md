# Feature Specification — Personal Developer OS

> **Version:** 2.0 (Task 00.1 CTO-Corrected Specification)  
> **Scope:** Complete functional specification for the 9-app OS shell, Contact modal, ML/DL/Backend/RAG/Agent/MCP/LLM/System Design modules, exact GQA VRAM math, and strict 4-tier integrity contracts.

---

## 1. Application Navigation & Canonical Routing Map

```mermaid
flowchart TD
    Root["Initial Visit (Canonical Path or Legacy ?app= Redirect)"] --> Shell{"Adaptive Shell (CSS + ViewportTier)"}
    Shell -- "Desktop >= 1024px" --> Desktop["Desktop Workspace: Top Menu Bar, Right-Edge Icons, Floating Dock"]
    Shell -- "Tablet 768-1023px" --> Tablet["Tablet Workspace: Auto-Maximized Window, Top Switcher, 44px Coarse Bar"]
    Shell -- "Mobile < 768px" --> Mobile["Mobile OS Shell: Hero Card, App Grid, 100dvh Sheet, Bottom Quick Dock"]

    Desktop --> DefaultWin["Default Open Window: About Me (/ )"]
    Desktop --> Launcher["Quick Launcher (Cmd/Ctrl+K)"]

    Desktop --> ModAbout["about (/ )"]
    Desktop --> ModProjects["projects (/projects/<slug>)"]
    Desktop --> ModResume["resume (/resume)"]
    Desktop --> ModContact["Quick Contact Modal"]
    Desktop --> ModTerminal["terminal (/terminal)"]
    Desktop --> ModBackend["backend-studio (/labs/backend)"]
    Desktop --> ModSysDesign["system-design (/labs/system-design)"]
    Desktop --> ModRAG["rag-lab (/labs/rag)"]
    Desktop --> ModAgent["agent-mcp-studio (/labs/agents-mcp)"]
    Desktop --> ModLLM["llm-studio (/labs/llm)"]

    Mobile --> ModAbout
    Mobile --> ModProjects
    Mobile --> ModResume
    Mobile --> ModContact
    Mobile --> ModTerminal
    Mobile --> ModBackend
    Mobile --> ModSysDesign
    Mobile --> ModRAG
    Mobile --> ModAgent
    Mobile --> ModLLM

    ModTerminal -- "open <app>" --> Desktop
```

---

## 2. Core OS Shell Modules (Release 1)

### 2.1 Desktop Environment
- **Top System Menu Bar (`38px` desktop fine pointer; `44px` on `pointer: coarse` or `< 1024px`):**
  - Left: OS Brand mark (`Personal Developer OS`), active application label/menus (`Apps`, `Windows`, `Help`), and quick **Contact** / **Resume** links.
  - Right: Session **Reduce Motion** toggle (React `MotionConfig` state, zero inline `<head>` script), Sound mute toggle (muted by default), Quick Search trigger (`Ctrl/Cmd+K`), and formatted local clock (masked in visual regression tests).
- **Desktop Canvas & Shortcut Grid:**
  - Warm Cream canvas (`#F6F1E4`) with optional subtle architectural dot-grid CSS pattern.
  - **Locked Right-Edge Column (`>= 1024px`):** Crisp outlined vector folders/app buttons anchored along the right edge (`About Me`, `Projects`, `Resume`, `Terminal`, `Backend Studio`, `System Design`, `RAG Lab`, `Agents & MCP`, `AI/DL & LLM Studio`), clear of the center-left default `About Me` window.
  - **Canonical Icon Interaction Model (Unambiguous):**
    - Rendered as native `<button type="button">` inside `<nav aria-label="Desktop Shortcuts">` with `Tab` and Arrow-key (`ArrowUp/Down/Left/Right`, `Home`, `End`) focus traversal (`Enter`/`Space` activates; moving focus never auto-opens).
    - Pointer clicks **single-click immediately** via idempotent `openApp(id)`, ignoring `event.detail > 1` so habitual double-clicks do not replay springs or minimize open windows. No toggleable double-click mode exists.
- **Floating Pill Dock:**
  - Centered bottom pill dock housing primary apps (`About`, `Projects`, `Backend`, `AI Labs` submenu/cycle or grouped icons, `Terminal`) separated by a vertical rule from utility triggers (`GitHub`, `LinkedIn`, `Resume`, `Contact` Modal).
  - Dock icon clicks: Closed -> Open & Focus; Minimized -> Restore & Focus; Open & Blurred -> Focus; Open & Focused -> Minimize (`minimizeApp(id)`).
  - Note: Clicking grouped `AI Labs` opens an accessible popover menu letting the user pick `RAG Lab`, `Agents & MCP`, or `AI/DL & LLM Studio` (plus direct keyboard shortcuts inside `Cmd/Ctrl+K`).
- **Quick Launcher (`Cmd/Ctrl + K`):**
  - Modal dialog (`role="dialog"`) searching across all 9 apps, verified project slugs, and studio tabs with arrow-key selection and focus restoration to the previous element on `Escape`.

### 2.2 Window Manager
- **Capabilities:** Open, close, minimize to dock, maximize/restore to inner workspace bounds, pointer-capture drag by title bar (`translate3d`), Bottom-Right (`SE`) corner resize (`>= 1024px`, disabled when maximized), z-index focus stack, cascading initial positions, and stable JSX DOM rendering order.
- **Tablet (`768px–1023px`) & Mobile (`< 768px`):** Tablet opens windows maximized with `44px` coarse touch buttons and Top Bar window switcher; Mobile renders App Launcher Grid + `100dvh` App Sheet with sticky `← All Apps` header and `history.pushState` Back support.

---

## 3. Portfolio & Recruiter Modules (Release 1 + Release 2 Terminal)

### 3.1 About Me & Recruiter Hub (`about` — Release 1)
- **Purpose:** Establish developer identity and career specialization within 5 seconds on cold load (`/`).
- **Content Structure:**
  - Hero Header (`<h1>`): Developer Name **[UNVERIFIED]**, Role: **AI Engineer | Backend & Software Engineer**, Tagline: *Build. Explore. Innovate.*
  - Concise Bio & Engineering Philosophy (production pragmatism, observability, clean APIs, honest AI evaluation).
  - Education & Academic Background **[UNVERIFIED]**.
  - Core Stack Matrix grouped cleanly into **Backend & Systems**, **AI / ML / RAG / Agents**, and **Infrastructure & Tooling**.
  - Direct Action Strip: **View Verified Projects**, **Open Resume**, **GitHub**, **LinkedIn**, **Contact**.

### 3.2 Project Studio (`projects` — Release 1)
- **Layout:** Two-pane Finder-inspired explorer (sidebar filter: `All`, `AI & Agents`, `Backend & APIs`, `Full-Stack Systems`; project cards -> deep Case Study view synced to `/projects/<verified-slug>`).
- **Mandatory Case Study Sections & Evidence Badges:**
  - Every published project displays both its **`maturityStage`** badge (`Concept`, `In Progress`, `Implemented`, `Tested`, `Deployed`, `Verified`) and **`ClaimEvidence`** provenance (commit/release, verified links, test evidence, exact personal contribution, last verification date).
  1. Overview, Maturity Stage & Verification Date
  2. Problem Statement & Scale/Scope Assumptions
  3. System Architecture & Stack (build-time JSX SVG diagram)
  4. Backend Implementation (services, auth, queues, caching, error handling)
  5. AI / ML Implementation *(where applicable)*
  6. API & Database Design (contracts, schemas, indexing rationale)
  7. Security Decisions
  8. Challenges & Engineering Trade-offs
  9. Testing, Deployment Status & Verified Links
- **Candidate Projects Currently Pending Verification (Excluded from Production `dist/` Until Verified):**
  - `AssetFlow AI`, `Bharat Business Copilot`, `RasadTwin`, `SafeWalk AI`, `NexRoute`, `BugTracker Pro`, `Text-to-SQL` — all marked **`pending_verification`** per [EVIDENCE_AND_VERIFICATION_POLICY.md](./EVIDENCE_AND_VERIFICATION_POLICY.md). Release 1 ships cleanly with whichever subset passes verified evidence review first.

### 3.3 Resume & Achievements (`resume` — Release 1)
- **Rendering Strategy (Zero `<iframe>` / Zero `pdf.js`):**
  - Displays the full **semantic, screen-reader-accessible HTML Resume** (Education, Experience, Technical Skills, Projects, Verified Certifications) plus an optional crisp static WebP preview thumbnail.
  - Provides primary **"Open Verified Resume (PDF)" (`target="_blank" rel="noopener noreferrer"`)** and **"Download PDF" (`download`)** controls pointing to `/docs/resume.pdf` (when verified and present; displays clean informational status if missing).
- **SIH Participation & Recognition:** Reserved section flagged **[UNVERIFIED — Exact wording, year, problem ID, and award level must match official records verbatim]**.

### 3.4 Quick Contact Modal (`Contact` — Release 1)
- Triggered from Dock `Contact`, Top Bar, or `About Me` CTA.
- Presents verified Email (1-click Copy with `aria-live` confirmation + `mailto:` link), GitHub, LinkedIn, and availability status inside an accessible `role="dialog"` modal (zero arbitrary form backend in V1; Phase 7 optionally adds verified form submission).

### 3.5 Developer Terminal (`terminal` — Release 2)
- **Integrity Tier:** `Working Local Demonstration` (Frozen `Map` allowlisted deterministic command interpreter).
- **Commands:** `help`, `about`, `projects [slug]`, `skills`, `backend`, `ai`, `resume`, `contact`, `open <app>`, `clear`.
- **Hardening:** `MAX_TERMINAL_INPUT_CHARS = 256`, `MAX_HISTORY_ENTRIES = 50`, `MAX_OUTPUT_LINES = 200`, shell metacharacter rejection, ANSI/C0/BiDi stripping, zero `eval`/`Function`.

---

## 4. Backend, System Design & AI Engineering Studios

Every Studio renders a **mandatory Integrity Ribbon** directly below the window title bar showing the active tab's exact canonical `IntegrityTier` and `scopeNotice`.

### 4.1 Backend Engineering Workspace (`backend-studio` — Release 2)
- **Tabs & Canonical Tiers:**
  1. **API Contract & FastAPI/Express Patterns** (`Educational Visualization`): Interactive REST contract inspector (Pydantic/Zod validation, OpenAPI 3.1 schema validated in CI, idempotency keys, RFC 7807 error envelopes).
  2. **Auth, JWT & RBAC Flow** (`Simulated Demonstration`): Request lifecycle stepper (Access/Refresh rotation, `HttpOnly` cookie vs bearer boundaries, RBAC middleware, `401` vs `403`).
  3. **Database & Caching Simulator** (`Simulated Demonstration`): Redis cache-aside hit/miss & stampede/TTL invalidation walkthrough, PostgreSQL B-tree index vs sequential scan selectivity, MongoDB schema modeling trade-offs.
  4. **Async Processing & Real-Time Streaming** (`Simulated Demonstration`): Producer -> Queue -> Worker -> Exponential Backoff -> Dead-Letter Queue simulator + SSE vs WebSocket framing comparison.
  5. **Distributed Systems, Docker, CI/CD & Observability** (`Educational Visualization`): Token-bucket rate limiter simulation, OTel trace spans, structured JSON logging, health probes, and test pyramid blueprints.
- **Dependencies / Cost / Risk:** Pure React + TS state machines; `$0`; JSON playground uses `safeJsonParse` (depth `<= 20`, stripped proto keys).

### 4.2 System Design & Architecture Studio (`system-design` — Release 2)
- **Canonical Tier:** `Educational Visualization`
- **Blueprints:** *Scalable RAG Document Ingestion Pipeline*, *Rate-Limited Multi-Tenant API Gateway*, *Async AI Job Queue with SSE Streaming*, *Event Telemetry Pipeline*.
- **Mandatory Sections per Blueprint:** Requirements & Scale Assumptions, HLD/LLD Build-Time JSX SVG Diagram (auto-adapting to vertical numbered step-flow `< 640px`), Database Schema & Indexing, API Contract, Caching/Failure Modes, Security Boundaries, and Engineering Trade-Offs.

### 4.3 Generative AI & RAG Lab (`rag-lab` — Release 3)
- **Tabs & Canonical Tiers:**
  1. **Document Ingestion & Vector Indexing** (`Educational Visualization`): PDF/table/code parsing, incremental content hashing & dedup, stale chunk tombstoning, ACL metadata pre-filtering, Flat vs HNSW vs IVF-PQ recall/latency/RAM trade-offs.
  2. **Chunking & Tokenization Workbench** (`Working Local Demonstration`): Deterministic client-side fixed-size vs recursive heading-aware chunker (`<= 5,000` chars capped, stripped BiDi/control chars) showing chunk boundaries, overlap, and token estimates.
  3. **Hybrid Retrieval, Reranking & Context Construction** (`Working Local Demonstration` on curated ~20 KB corpus): BM25 lexical vs precomputed dense cosine vs Reciprocal Rank Fusion (RRF), cross-encoder reranking concept, parent-child retrieval, edge-ordering against lost-in-the-middle, and XML delimiter framing.
  4. **Grounded Generation & Hallucination Guardrails** (`Educational Visualization`): Query rewriting, HyDE, inline chunk-ID attribution, calibrated cosine refusal cutoffs, and faithfulness checks.
  5. **Deterministic IR & RAG Evaluation** (`Working Local Demonstration` + `Educational Visualization`): Interactive golden-query inspector computing real **Recall@K, Precision@K, MRR, nDCG@K, Hit Rate@K** over the curated corpus alongside RAGAS retriever-vs-generator failure diagnostics.

### 4.4 AI Agent & MCP Studio (`agent-mcp-studio` — Release 3)
- **Tabs & Canonical Tiers:**
  1. **Agent Lifecycle, Planning & Error Recovery** (`Simulated Demonstration`): State-graph checkpoint stepper (Observation -> Plan -> Parallel/Sequential Tool Call -> Output Truncation -> Exponential Backoff / Loop Detection / Max-Step Termination -> Synthesis).
  2. **Tool Calling & Schema Boundary Sandbox** (`Working Local Demonstration`): Live lazy-loaded **Zod (`strict()`)** validator + `safeJsonParse` (`depth <= 20`) testing valid vs malformed vs extra-field vs unauthorized tool payloads.
  3. **Memory, Multi-Agent Trade-Offs & HITL Gate** (`Simulated Demonstration`): Working/episodic/semantic memory taxonomy, Supervisor vs Handoff vs Pipeline latency/cost trade-offs, and HITL confirmation pausing state-mutating calls (`delete_record`, `send_email`).
  4. **Model Context Protocol (MCP) Architecture** (`Educational Visualization`): Host <-> Client <-> Server (`Tools` [model-controlled], `Resources` [app-controlled], `Prompts` [user-controlled]), JSON-RPC 2.0 `initialize`/capability negotiation/`list_changed` lifecycle, `stdio` vs Streamable HTTP (OAuth 2.1, Origin DNS-rebinding check).
  5. **Agent Evaluation & AI Security Boundaries** (`Educational Visualization`): OWASP LLM Top 10 (2025) defenses, tool-description poisoning / rug-pull schema hashing, cross-server tool shadowing, confused deputy, and indirect prompt injection containment.

### 4.5 AI, DL & LLM Engineering Studio (`llm-studio` — Release 3)
*(Consolidates ML/DL Foundations, LLM Systems, Architecture-Aware VRAM Math, and Production AI within the 9-app cap—rejecting a sprawling 10th standalone app.)*
- **Tabs & Canonical Tiers:**
  1. **ML & Deep Learning Foundations** (`Educational Visualization`):
     - *Classical ML:* Train-only preprocessing & leakage prevention, feature engineering, linear/GBDT (`XGBoost`/`LightGBM`) vs neural selection, training-serving skew, PR-AUC vs ROC-AUC/calibration/stratified & time-series CV, bias-variance & regularization.
     - *Deep Learning:* MLP activations (`ReLU`/`GELU`/`SwiGLU`), `LayerNorm`/`RMSNorm`, autograd & gradient clipping, `AdamW` + cosine warmup, CNN receptive fields, RNN/LSTM $O(N)$ sequential vs Transformer $O(1)$ parallel path, scaled dot-product attention, causal masking, MHA/GQA/MQA, RoPE/ALiBi.
  2. **Tokenization, Inference & Serving Mechanics** (`Educational Visualization`): BPE/vocab fertility, embeddings & Matryoshka truncation, **Prefill (compute-bound) vs Decode (HBM-bandwidth-bound)**, TTFT vs TPOT/ITL, KV cache, continuous iteration-level batching, chunked prefill, PagedAttention, speculative decoding, PTQ (`AWQ`/`GPTQ`/`FP8`/`GGUF`) vs QAT.
  3. **Architecture-Aware Quantization & VRAM Calculator** (`Working Local Demonstration`):
     - Verified model presets (`Llama-3.1-8B`, `Qwen2.5-7B`, `Gemma-2-9B` [demonstrating `head_dim=256 != hidden/heads`], `Llama-3.3-70B`) + custom controls for $L, n_{\text{kv}}, d_h, B, S_{\text{eff}}, b_w, b_{\text{kv}}$, group size $g$, and optional untied FP16 `embed_tokens`/`lm_head`.
     - **Exact Formula Outputs (`Exact Formula` badge):**
       $$M_{\text{weights}} = P_{\text{quant}} \cdot \frac{b_{\text{eff}}}{8} + P_{\text{unquant}} \cdot \frac{b_{\text{base}}}{8} \quad [\text{bytes}]$$
       $$M_{\text{kv}} = 2 \times L \times n_{\text{kv}} \times d_h \times B \times S_{\text{eff}} \times \frac{b_{\text{kv}}}{8} \quad [\text{bytes}]$$
       *(Supports `FP16`/`BF16`, `FP8`/`INT8`, `INT4` with group-size scale overhead $4 + 16/g$, and GGUF actual bpw `Q4_0=4.50`, `Q4_K_M≈4.85`, `Q8_0=8.50`.)*
     - **Estimated Reserves (`Estimated Reserve — Assumptions Disclosed` badge):** Peak prefill FlashAttention activation workspace + fixed configurable CUDA context (`0.50 GiB`) + CUDA Graphs (`0.50 GiB`) + allocator slack (`5%`). *(Speculative MLA and training ZeRO calculators intentionally excluded in V1.)*
  4. **Fine-Tuning (`LoRA`/`QLoRA`) & Model Selection Matrix** (`Educational Visualization`): Prompt vs RAG vs LoRA/QLoRA decision matrix, rank `r`/`alpha` trade-offs, dataset deduplication/eval splits.
  5. **Production AI & LLMOps** (`Educational Visualization`): Deployment/autoscaling, atomic coupled versioning (prompt + schema + corpus + embedding + pinned model snapshot), OTel trace spans, layered pre/in/post guardrails, multi-provider fallbacks & circuit breakers, online drift monitoring, and offline golden CI eval gates.
