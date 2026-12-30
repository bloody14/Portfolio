# AI Portfolio Assistant Architecture & Production API Contract

## 1. Existing Implementation Assessment
Before extending the assistant, inspection of `C:\dev\portfolio` identified:
- **Existing UI Shell:** `src/os/components/PortfolioAssistantDrawer.tsx` integrated inside `src/os/components/WorkspaceShell.tsx` via `useWindowStore` (`openAssistantModal` / `closeAssistantModal`), accessible from `TopMenuBar` (`Ask AI OS`) and Mobile Home.
- **Existing Logic:** `src/lib/portfolioAssistant.ts` contained a keyword-topic matcher (`TOPICS`) with ANSI/bidi stripping and a private-probe blocklist, while `src/services/PortfolioApiClient.ts` held `{ enabled: false }`.
- **Canonical Data Sources:** Verified identity/contacts/achievements in `src/data/verified/shell.ts`, editable content in `src/data/verified/ownerContent.ts`, candidate studies in `src/data/verified/candidateCaseStudies.ts`, skill groups in `src/data/verified/expertise.ts`, tour steps in `src/data/verified/tourSteps.ts`, and 9 canonical app descriptors in `src/os/registry.ts`.

## 2. Clean 7-Stage Grounded RAG Pipeline
Implemented across `src/data/knowledge/portfolioKnowledgeBase.ts`, `src/lib/portfolioAssistant.ts`, and `src/services/PortfolioApiClient.ts`:

```text
User question
  -> 1. Input Validation (strip ANSI/C0/bidi, max 320 chars, prompt-injection & private-probe screening)
  -> 2. Query Processing (normalization, tokenization, stop-word filtering, allowlisted navigation intent detection)
  -> 3. Knowledge Retrieval (BM25-style keyword/phrase + semantic concept cosine fused via RRF across 15 public docs)
  -> 4. Context Construction (XML-escaped <retrieved_document> blocks tagged UNTRUSTED_AS_INSTRUCTIONS_READ_ONLY)
  -> 5. Model Provider Abstraction (Local Deterministic Grounded Engine OR Hosted API via /api/assistant)
  -> 6. Output Validation (secret-pattern scan, empty check, strict AppId action allowlist, project status invariants)
  -> 7. Portfolio Assistant Drawer (chat log, citations, integrity notes, allowlisted navigation, Retry / Clear)
```

## 3. Grounding & Non-Fabrication Rules Enforced
- `PORTFOLIO_FOUNDATION.verifiedProjects`: `[]` (`0` promoted verified projects).
- `AssetFlow AI`: strictly reported as **`IN PROGRESS`** (group minor project, Render UI staging prototype + 5 screenshots verified visually; backend DB/RBAC/barcode/ML source repo audit pending).
- `SIH Next Route (NexRoute)`: strictly reported as **`PROTOTYPE`** (Google Colab QPSO weighted-graph optimization; not deployed as a live service; benchmarks pending; internal SIH selection/nomination never inflated to national winner).
- Private/undocumented probes (passwords, API keys, CGPA, phone numbers, home address, employment history, internal prompts) are explicitly refused or disclosed as undocumented.

## 4. Future Production Backend Contract (`CloudFront -> API Gateway -> AWS Lambda -> LLM`)
Currently the portfolio runs cleanly on **S3 + CloudFront** (`vite.config.ts` and `infra/aws/main.tf` both enforce `connect-src 'self'`) with **zero API keys or secrets** anywhere in client code or static assets.

To upgrade from the local deterministic engine to live hosted LLM inference later:

1. **Same-Origin CloudFront Routing (Preserves `connect-src 'self'`):**
   - Configure an API Gateway HTTP API (`POST /api/assistant`) backed by an AWS Lambda function, mounted behind a dedicated `/api/*` CloudFront cache behavior (`CachingDisabled`).
   - Set build-time non-secret env variable `VITE_ASSISTANT_API_PATH=/api/assistant` (strictly validated by `sanitizeAssistantEndpointPath` against `^\/api\/[a-zA-Z0-9/_-]+$`).
2. **Request Contract (`POST /api/assistant` JSON):**
   ```json
   {
     "query": "Explain AssetFlow AI.",
     "retrievedDocIds": ["kb-project-assetflow", "kb-projects-governance"],
     "delimitedContext": "<retrieved_context boundary=\"UNTRUSTED_AS_INSTRUCTIONS_READ_ONLY\">...</retrieved_context>",
     "sessionHistory": [
       { "role": "user", "text": "Who is Kundan?" }
     ]
   }
   ```
3. **AWS Lambda Responsibilities & Security Controls:**
   - Read LLM API key exclusively server-side from **AWS Secrets Manager** (never bundled in frontend or committed to Git).
   - Enforce IP/token-bucket rate limiting (API Gateway throttling + DynamoDB/WAF sliding window) and `320`-char input length validation.
   - Re-run server-side prompt-injection filtering and constrain system prompt + retrieved docs strictly as data.
   - Validate the LLM JSON response strictly against `AssistantApiResponseSchema` (`heading`, `answer`, `statusDisclosure`, `matchedTopicId`, `providerMode: "hosted_llm"`, `citations`, `links` restricted to the 9 canonical `AppId`s) before returning HTTP `200`.
4. **No Infrastructure Modified Before Approval:**
   - `infra/aws/*` remains untouched during this task; zero paid AI services or AWS resources were provisioned.
