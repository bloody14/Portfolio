# User Journeys — Personal Developer OS

> **Purpose:** Ensure the OS metaphor accelerates recruiter screening (`<= 30s` / `<= 2` clicks) and deep technical inspection across desktop, tablet, keyboard-only, and mobile visitors.

---

## 1. Journey Overview Diagram

```mermaid
flowchart LR
    Entry["Visitor Arrives (Desktop, Tablet, or Mobile)"] --> Persona{"Visitor Intent"}
    Persona -- "Recruiter (<= 30s screen)" --> R1["Default About Me View (/)"] --> R2["Scan AI + Backend Stack"] --> R3["Open Verified Project (/projects/<slug>)"] --> R4["Open/Download Resume or Contact Modal"]
    Persona -- "Engineering Manager" --> E1["Project Studio Case Studies"] --> E2["Backend Workspace and System Design"] --> E3["Inspect API/DB/Security Trade-offs"] --> E4["Check Verified Repo Evidence"]
    Persona -- "AI Interviewer" --> A1["RAG Lab (Chunker and IR Eval)"] --> A2["Agent and MCP Studio (Boundaries/HITL)"] --> A3["AI/DL and LLM Studio (GQA VRAM/LLMOps)"] --> A4["Terminal Quick Inspection"]
    Persona -- "Mobile Visitor (<768px)" --> M1["Mobile Hero and App Grid"] --> M2["Full-Screen App Sheet (<- All Apps)"] --> M3["Sticky Bottom Quick Dock"]
```

---

## 2. Journey 1: Technical Recruiter Screening (`<= 30s` / `<= 2` Clicks)

- **Persona:** Technical Recruiter hiring for *AI Engineer*, *Backend Engineer*, or *Software Engineer (AI/Backend)*.
- **Success Target:** Confirm specialization, relevant stack, verified project evidence, and Resume/Contact access within **30 seconds** (`<= 2` clicks from cold load).
- **Flow:**
  1. **Immediate Paint (0–2s):** Static pre-painted HTML + hydrated React shell renders **About Me** immediately open and focused, with zero splash screen. Displays **AI Engineer | Backend & Software Engineer**, core skills, and top-level buttons (`View Projects`, `Resume`, `GitHub`, `LinkedIn`, `Contact`).
  2. **Click 1 (Projects / Flagship):** Recruiter clicks `View Projects` (or `Projects` in the Floating Pill Dock). `Project Studio` opens showing strictly verified projects with `maturityStage` badges (`Implemented`/`Tested`/`Deployed`/`Verified`).
  3. **Click 2 (Evidence & Resume/Contact):** Recruiter inspects the verified repo link or clicks `Resume` (HTML Resume + Open/Download `/docs/resume.pdf`) or `Contact` (1-click copy email + verified social links).
- **Friction Prevented:** Zero boot delay, single-click idempotent desktop icons (`event.detail > 1` guarded), unambiguous text label pills beneath every icon.

---

## 3. Journey 2: Engineering Manager / Staff Engineer Evaluation

1. Opens **Project Studio** and reviews case studies focusing on **Backend Implementation**, **Database Schema & Indexing**, **Security Decisions**, **Challenges & Trade-offs**, and **ClaimEvidence** provenance.
2. Opens **Backend Engineering Workspace** (`/labs/backend`) to inspect OpenAPI contracts, JWT/RBAC lifecycle, Redis cache-aside invalidation simulation, async queue DLQ retry paths, and observability blueprints.
3. Opens **System Design Studio** (`/labs/system-design`) to examine HLD/LLD diagrams, failure modes, and scaling trade-offs.

---

## 4. Journey 3: AI Engineer / Technical Interviewer Deep-Dive

1. Opens **Generative AI & RAG Lab** (`/labs/rag`): tests deterministic chunking (`<= 5,000` chars), inspects hybrid BM25 + Cosine + RRF search and **Recall@K / MRR / nDCG@K** IR evaluation over the curated corpus, and reviews hallucination refusal cutoffs.
2. Opens **AI Agent & MCP Studio** (`/labs/agents-mcp`): tests Zod `extra="forbid"` tool boundary rejection, HITL pause/approval simulation, MCP `Tools`/`Resources`/`Prompts` & JSON-RPC 2.0 lifecycle, and OWASP LLM security defenses.
3. Opens **AI, DL & LLM Engineering Studio** (`/labs/llm`): checks ML/DL foundations, tests the **Architecture-Aware GQA VRAM Calculator** (`Llama-3.1-8B` vs `Gemma-2-9B` vs custom $L/n_{kv}/d_h$), and reviews Production AI / LLMOps guardrails.
4. Runs `help`, `skills`, `projects`, `open backend-studio` inside **Developer Terminal** (`portfolio-sh`).

---

## 5. Journey 4: Canonical Deep-Link & Legacy Redirect (`/projects/<slug>`)

1. Visitor opens shared link `https://<domain>/projects/<verified-slug>` -> static HTML delivers dedicated `<title>`, Open Graph preview, and semantic case study content immediately, then mounts `Project Studio` focused on `<verified-slug>`.
2. Legacy `/?app=projects&item=<slug>` links normalize via one-time `history.replaceState` to `/projects/<slug>`.
3. Unknown or unverified routes serve static `404.html`, landing cleanly inside the OS with a non-blocking *"Route or project not found / pending verification"* notice.

---

## 6. Journey 5: Keyboard-Only & Screen Reader Visitor

1. Initial focus starts naturally on `<body>` so the very first `Tab` lands on **"Skip to active application"**.
2. `Cmd/Ctrl + K` opens **Quick Launcher** (`role="dialog"`), moving focus to search input; `Escape` closes and restores focus to the exact triggering control.
3. Desktop icons (`<button>` inside `<ul>`) support both `Tab` and Arrow keys without opening on mere focus; `Enter`/`Space` opens.
4. Window header buttons (`Minimize`, `Maximize/Restore`, `Close`) expose accessible labels (`>= 44x44px` on `pointer: coarse`); closing/minimizing moves focus to the next top active window or back to the triggering Dock button. `aria-live="polite"` announces window transitions and clipboard copy status.

---

## 7. Journey 6: Tablet (`768–1023px`) & Mobile (`< 768px`) Visitor

- **Tablet (`768–1023px`):** Windows auto-maximize cleanly inside `44px` coarse-pointer bars with a Top Bar window switcher pill (no cramped dragging).
- **Mobile (`< 768px`):** Renders **Mobile Developer OS** (`viewport-fit=cover`, `100dvh`): Recruiter Hero card + 2-column App Launcher Grid -> tapping an app pushes history (`history.pushState`) and opens a full-screen App Sheet with `← All Apps` header (browser Back returns to grid) + sticky bottom Quick Dock (`Home`, `Projects`, `Labs`, `Resume`).
