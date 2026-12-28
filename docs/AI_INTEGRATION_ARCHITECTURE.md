# AI Integration Architecture (Phase 7+ Read-Only Portfolio Copilot)

> **Critical Guardrail:**  
> 1. Releases 1–4 AI studios (`rag-lab`, `agent-mcp-studio`, `llm-studio`) use **only** transparent `Educational Visualization`, `Simulated Demonstration`, and `Working Local Demonstration` tiers.  
> 2. Any live Portfolio AI Copilot is **deferred to Phase 7+**, must remain **strictly read-only**, and must answer **exclusively from verified portfolio records**.

---

## 1. Purpose, Scope & Deterministic Single-Pass Design

If enabled in Phase 7+, an optional **Ask Portfolio AI** panel helps technical recruiters query verified developer experience. To eliminate unnecessary latency, cost, and agent-loop attack surface, the Copilot runs as a **deterministic single-pass RAG pipeline (zero autonomous tool loops)** rather than an unbounded multi-step agent.

### Non-Negotiable Grounding & Attribution Rules
- **Verified Corpus Only:** Build pipeline indexes exclusively `src/data/verified/` records (`recordStatus === 'verified'`), generating a SHA-256 signed corpus manifest verified on FastAPI boot. Unverified drafts are completely excluded.
- **Strict Top-K Chunk Provenance:** Output validation asserts `cited_chunk_ids ⊆ retrieved_top_k_chunk_ids` and checks `(projectSlug, chunkId)` pair consistency—preventing cross-project misattribution. Deep links map across `/projects/<slug>`, `/resume`, and `/` (`About Me`).
- **Calibrated Refusal Threshold:** Gate retrieval confidence on **calibrated dense cosine similarity** ($\cos \ge \tau_{\text{vec}}$) and/or normalized cross-encoder score—never on unnormalized BM25 or rank-only RRF scores (since off-topic queries still receive top RRF rank scores).

---

## 2. Read-Only RAG Pipeline Architecture (Buffer-Before-Flush Validation)

*(Fixes TOCTOU flaw: short responses `<= 350` tokens are buffered or structured-JSON validated BEFORE tokens flush to the client DOM, ensuring zero unverified claims or XSS ever reach the browser.)*

```mermaid
flowchart TD
    Query["Stateless Recruiter Query (<= 400 chars)"] --> InputGuard["Rate Limiter + Input Validator + Unicode Tag/BiDi Strip"]
    InputGuard --> HybridSearch["Hybrid Search over Signed Verified Corpus (BM25 + Dense Vector + RRF)"]
    HybridSearch --> CalibratedGate{"Calibrated Cosine / Rerank Score >= Cutoff?"}

    CalibratedGate -- "No" --> SafeFallback["Structured Refusal + Verified Links"]
    CalibratedGate -- "Yes" --> XMLPack["Wrap Top-K Chunks in Escaped XML <verified_source> Delimiters"]
    XMLPack --> LLMGen["Managed LLM (<= 350 output tokens, Timeout <= 12s, Cancel on Client Disconnect)"]
    LLMGen --> BufferedCheck["Pre-Flush Validator: Check Top-K chunk_ids, Canary N-grams, Strict URL/MD Allowlist"]
    BufferedCheck -- "Fail" --> SafeFallback
    BufferedCheck -- "Pass" --> Deliver["Stream Validated Answer + Verified Deep-Link Chips"]
```

---

## 3. Data Lifecycle & Graceful Degradation

1. **Sanitized Build-Time Ingestion:** Strips HTML comments (`<!-- ... -->`), zero-width/invisible Unicode tags (`U+E0000–U+E007F`), and BiDi overrides from verified source documents at build time; zero runtime scraping of external URLs or user uploads.
2. **Stateless or Server-Signed History:** Default single-turn queries; if multi-turn follow-up is enabled, cap to `<= 3` server-stored/HMAC-signed turns—never accept client-forged `assistant` role messages.
3. **Resilient Search Fallback:** If the LLM provider returns `429`/`5xx`, API keys are absent, or the daily spending circuit breaker trips, `/api/v1/copilot/chat` seamlessly degrades (`200` with explicit fallback badge) to returning top verified hybrid-search case study cards.

---

## 4. Cost, Latency & Caching Controls

- **Hard Token Caps:** Input query `<= 400 chars`, packed Top-K context `<= 2,000 tokens`, total input prompt `<= 2,600 tokens`, output `<= 350 tokens`.
- **Latency SLOs vs Hard Timeout:** Fallback deterministic search `p95 <= 150ms`; Copilot E2E validated response `p95 <= 4.5s`; hard upstream abort timeout `<= 12s` (immediately cancelling upstream LLM requests when `request.is_disconnected()` detects client abort).
- **Safe Caching:** Cache normalized public FAQ queries **only after** `BufferedCheck` passes, preventing cached poison or error responses.
