# Evidence & Verification Policy — Personal Developer OS

> **Purpose:** Guarantee 100% portfolio honesty and technical credibility. No project, metric, live deployment, benchmark, or achievement may appear in public production builds without auditable evidence.

---

## 1. Core Truthfulness Principles

1. A GitHub repository existing does **not** prove every advertised feature works.
2. A `README.md` claim does **not** prove a deployment exists or scales.
3. A local unit test pass does **not** prove a live production service is healthy.
4. Candidate project names discovered during planning (`AssetFlow AI`, `Bharat Business Copilot`, `RasadTwin`, `SafeWalk AI`, `NexRoute`, `BugTracker Pro`, `Text-to-SQL`) remain strictly **unverified** until verified source materials are inspected and approved.

---

## 2. Three-Axis Project Evidence Data Model

Every project record separates **Publication Gate**, **Engineering Maturity**, and **Claim-Level Evidence**:

### Axis 1: Publication Gate (`recordStatus`)
- `draft` — Internal notes only; **excluded from client bundles at build time**.
- `pending_verification` — Missing verified repo, contribution proof, or architecture verification; **excluded from client bundles at build time**.
- `verified` — Reviewed against primary artifacts; eligible for production build export.

### Axis 2: Engineering Maturity Stage (`maturityStage`)
Every verified project displays **one** explicit stage badge reflecting actual proven progress:
1. `Concept` — Architecture/design exploration; no runnable implementation verified.
2. `In Progress` — Partial implementation actively under development.
3. `Implemented` — Core code exists and runs locally, without verified automated test suite.
4. `Tested` — Verified implementation with repeatable automated test coverage.
5. `Deployed` — Live accessible URL verified working at last verification check.
6. `Verified` — Full evidence bundle inspected (repo, tests/docs, personal contribution, and deployment if applicable).

### Axis 3: Claim-Level Evidence Record (`ClaimEvidence`)
```ts
export interface ClaimEvidence {
  repositoryUrl?: string;        // Verified https://github.com/... URL
  commitOrRelease?: string;      // Specific verified commit SHA or release tag
  workingDemoUrl?: string;       // Verified live HTTPS URL (never guessed)
  testReportRef?: string;        // Link/path to test suite or CI output
  architectureDocRef?: string;   // Verified diagram/ADR/README reference
  screenshotAssets: string[];    // Local verified screenshots only
  implementationEvidence: string;// Concrete modules/files inspected
  personalContribution: string;  // Exact scope built by the developer (team vs solo)
  lastVerifiedDate: string;      // ISO YYYY-MM-DD verification timestamp
}
```

### Metric & Benchmark Guardrail
Any numeric metric (latency, recall, accuracy, RPS, user count) requires a dedicated `metricEvidence` object specifying dataset/test scope, measurement conditions, and source file reference. Unsourced metrics are rejected by the build-time Zod schema audit.

---

## 3. Interactive Module Classification (Strict 4-Tier System)

Separate static portfolio content verification (Section 2) from interactive lab/tool integrity tags. Every interactive studio/module displays **one canonical badge per tab/widget**:

1. **`Educational Visualization`** — Interactive architectural walkthroughs, diagrams, and concept explorers using curated illustrative examples.
2. **`Simulated Demonstration`** — Deterministic client-side state machines modeling backend/agent workflows with explicitly disclosed synthetic inputs.
3. **`Working Local Demonstration`** — Real client-side deterministic computation (allowlisted terminal parser, chunker/token counter, golden-corpus similarity math, Zod tool schema validator, GQA KV-cache VRAM calculator).
4. **`Verified Production Integration`** *(Deferred to Phase 7+ — blocked in Releases 1–4 CI)* — Live server-backed or API-backed capability backed by health checks and real service contracts.

---

## 4. Pre-Publication Evidence Review Workflow

```mermaid
flowchart LR
    Intake["Developer Submits Project / Resume / SIH Evidence"] --> Inspect["Verify Repo, Commits, Tests, Live URL & Contribution"]
    Inspect --> Schema["Populate Typed Record + ClaimEvidence + Maturity Stage"]
    Schema --> BuildGate["Run Build-Time Zod Audit (Zero Drafts / Zero Unsourced Metrics)"]
    BuildGate -- "Pass" --> Publish["Eligible for Production Static Build"]
    BuildGate -- "Fail" --> Reject["Blocked from dist/ Bundle (Remains in Drafts)"]
```

### Mandatory Pre-Release Audit Checklist
1. Confirm zero `draft` or `pending_verification` slugs appear in compiled `dist/` assets.
2. Verify every `repositoryUrl` and `workingDemoUrl` resolves HTTPS cleanly without placeholder domains.
3. Confirm **Smart India Hackathon (SIH)** wording, year, problem ID, and outcome match official certificates/records verbatim before shipping.
4. Inspect `resume.pdf` before placing in `public/docs/resume.pdf`: verify no unintended personal PII (e.g., street address), strip hidden XMP/EXIF metadata, and verify no embedded PDF `/JavaScript` or `/Launch` actions exist.
5. Release 1 launches cleanly with whatever subset of projects (even 2–3 fully verified flagships) passes review, rather than padding with unverified stubs.
