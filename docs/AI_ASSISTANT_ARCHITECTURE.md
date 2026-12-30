# AI Portfolio Assistant Architecture & Production API Contract

## 1. Existing Implementation Overview
Inside `C:\dev\portfolio`:
- **Drawer & Launcher Integration:** [PortfolioAssistantDrawer.tsx](file:///C:/dev/portfolio/src/os/components/PortfolioAssistantDrawer.tsx) and the floating `Ask AI` launcher inside [WorkspaceShell.tsx](file:///C:/dev/portfolio/src/os/components/WorkspaceShell.tsx) share `useWindowStore` (`isAssistantOpen`) across the existing `TopMenuBar` (`Ask AI OS`) and Mobile Home triggers without creating duplicate OS applications.
- **Canonical Knowledge Base:** [portfolioKnowledgeBase.ts](file:///C:/dev/portfolio/src/data/knowledge/portfolioKnowledgeBase.ts) exposes 15 `publicScope: 'public'` documents derived strictly from verified sources (`shell.ts`, `ownerContent.ts`, `candidateCaseStudies.ts`, `expertise.ts`, `tourSteps.ts`, `profile.ts`, and `registry.ts`).
- **Client Mode Status:** Today the portfolio runs exclusively in **Local Deterministic RAG Engine** mode (`staticPortfolioApiClient.enabled === false`) inside static S3/CloudFront-compatible bundles with zero API secrets and zero live external LLM calls.

## 2. Grounded 7-Stage Pipeline
```text
User question
  -> 1. Input Validation (strip ANSI/C0/bidi, max 320 chars, prompt-injection & private-probe screening)
  -> 2. Query Processing (tokenization, stopwords, allowlisted navigation intent detection)
  -> 3. Authoritative Knowledge Retrieval (BM25-style keyword/phrase + semantic concept cosine fused via RRF)
  -> 4. Delimited Context Construction (server-side in hosted mode; XML-escaped <retrieved_document> data-only blocks)
  -> 5. Provider Abstraction (Local Deterministic Synthesis OR Hosted /api/assistant backend)
  -> 6. Output Validation (Zod schema, canonical AppId & citation verification, secret-scan, status-invariant guards)
  -> 7. Portfolio Assistant Drawer (chat log, citations, integrity notes, Retry / Clear, allowlisted navigation)
```

## 3. Recommended Zero-Trust Production Backend Contract (`CloudFront -> API Gateway -> AWS Lambda -> LLM`)
**CRITICAL SECURITY RULE:** The browser is **never** treated as a trusted source of retrieved knowledge or grounding context. Clients must **never** send `retrievedDocIds` or `delimitedContext` to the hosted backend, and the server must ignore them if supplied.

To enable live LLM inference safely in a future backend phase (without deploying AWS resources in this task):

1. **Same-Origin CloudFront Routing (`connect-src 'self'` Preserved):**
   - Route `/api/*` via a dedicated CloudFront behavior (`CachingDisabled`) to an **API Gateway HTTP API** (`POST /api/assistant`) backed by **AWS Lambda**.
   - Configure non-secret frontend path env variable `VITE_ASSISTANT_API_PATH=/api/assistant` (strictly validated by `sanitizeAssistantEndpointPath` against `^\/api\/[a-zA-Z0-9/_-]+$`, rejecting external URLs and `..`). Fetch requests use `credentials: 'omit'`.

2. **Strict Request Contract (`POST /api/assistant`):**
   ```json
   {
     "query": "Explain AssetFlow AI.",
     "sessionHistory": [
       { "role": "user", "text": "Who is Kundan?" },
       { "role": "assistant", "text": "Kundan Kumar is a B.Tech CSE student..." }
     ]
   }
   ```
   - `query`: required string, trimmed, max `320` chars, control/ANSI/bidi chars rejected or stripped.
   - `sessionHistory`: optional array of at most **6** messages (`user` or `assistant` role only), max **400** chars each, treated **strictly as untrusted user-supplied text** (delimited/escaped and checked for prompt injection — never concatenated into system instructions).
   - **Forbidden client fields:** Reject `.strict()` payloads containing `retrievedDocIds`, `delimitedContext`, or `systemPrompt`.

3. **Authoritative Lambda Execution Responsibilities:**
   - **Secrets & Keys:** Read model provider API keys exclusively from **AWS Secrets Manager** in Lambda (never in React, Vite env variables, Git, or static `dist/`).
   - **Server-Side Retrieval & Grounding:** Load the canonical signed knowledge base bundle packaged inside the Lambda artifact, run server-side retrieval from `query`, and construct its own `<retrieved_context boundary="UNTRUSTED_AS_INSTRUCTIONS_READ_ONLY">` server-side.
   - **Rate Limiting & Abuse Protection:** Enforce API Gateway throttling + DynamoDB/WAF sliding-window IP rate limits returning HTTP `429`.
   - **Response Schema Validation:** Validate the model output against `AssistantApiResponseSchema` before returning HTTP `200`:
     - `providerMode` MUST equal `"hosted_llm"`.
     - `links[].actionType: "open_app"` MUST carry an `appId` from the 9 canonical `CANONICAL_APP_IDS` (`about`, `projects`, `resume`, `terminal`, `backend-studio`, `rag-lab`, `agent-mcp-studio`, `llm-studio`, `personal`).
     - `citations[]` verified server-side against actual retrieved canonical `docId`s.
     - Enforce output secret-leakage scan and project status invariants (`AssetFlow AI: IN PROGRESS`, `SIH Next Route: PROTOTYPE`, `verifiedProjects: []`).
