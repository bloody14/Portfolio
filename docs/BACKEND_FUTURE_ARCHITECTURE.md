# Future Backend Architecture (Phase 7+ Optional)

> **Critical Guardrail:** **Do NOT implement any backend server, database, Redis cluster, or API gateway in Releases 1–4.**  
> V1 is intentionally static and Edge-CDN-delivered. This blueprint defines *only* the isolated Phase 7+ backend architecture if an explicit approved requirement triggers it later.

---

## 1. Trigger Criteria for Introducing a Backend

A backend is introduced **only** if explicitly approved and budgeted for one or more of:
1. **Verified Contact Form Delivery:** Sending visitor inquiries via transactional email (`Resend` / `SES`) without exposing API credentials client-side.
2. **Read-Only Portfolio AI Copilot:** Proxying LLM inference and verified-corpus retrieval server-side so API keys stay strictly private.
3. **Optional Live Read-Only Project Sandbox (e.g., Text-to-SQL Demo):** Running against an isolated synthetic read-only database—never touching production portfolio state.

---

## 2. Proposed Phase 7 Isolated Container Architecture

*(Note: Because Releases 1–4 deploy a static pre-rendered Vite React SSG bundle to AWS CloudFront / GCP Cloud CDN, Phase 7 runs as an **isolated Python FastAPI container** rather than mixing Node.js serverless Route Handlers.)*

```mermaid
flowchart LR
    Client["Static Frontend (AWS S3+CF / GCP Cloud CDN) via src/services/PortfolioApiClient"] --> Ingress["Trusted Platform Proxy / TLS 1.3"]
    Ingress --> FastAPI["FastAPI Container (ECS Fargate / Cloud Run, Non-Root, RO FS, /healthz)"]
    FastAPI --> OriginGuard["Exact Origin CORS + TrustedHostMiddleware + 8KB Body Cap"]
    OriginGuard --> RateLimit["Trusted-IP Sliding Rate Limiter + Daily Spend Breaker"]

    RateLimit --> ContactEp["POST /api/v1/contact (Turnstile + CRLF Strip)"]
    RateLimit --> CopilotEp["POST /api/v1/copilot/chat (Verified Corpus Only)"]
    RateLimit --> SandboxEp["POST /api/v1/sandbox/sql (Optional - AST Allowlist + RO DB)"]

    ContactEp --> EmailAPI["Transactional Email API"]
    CopilotEp --> VerifiedIdx["Build-Signed Verified Corpus Index"]
    CopilotEp --> LLMAPI["Managed LLM API (Timeout <= 12s)"]
    SandboxEp --> SyntheticRO["Isolated Read-Only Synthetic SQL DB"]
```

---

## 3. Service Design, Client Seam & Contracts

| Component | Recommended Option | Rationale & Constraints |
| --- | --- | --- |
| **API Runtime** | **FastAPI (Python 3.14+)** on **AWS ECS Fargate** (or App Runner) / **GCP Cloud Run** | Aligns with AI + Python Backend career identity; Pydantic v2 (`extra="forbid"`) strict DTO validation; `/healthz` probe; production docs disabled (`docs_url=None, openapi_url=None`). |
| **Database** | **None for Portfolio Copilot** (build-signed local/embedded verified corpus `< 500` chunks); optional isolated synthetic RO Postgres/SQLite *only* if live Text-to-SQL sandbox approved | Zero persistent PII tables; zero managed DB cost unless explicitly needed. |
| **Redis / Cache** | **Optional Managed Redis (`rediss://` + ACLs)** *only* if multi-instance distributed rate limiting is required | Never deploy Redis in V1 or for arbitrary shared visitor state. |
| **Client Adapter Seam (`src/services/`)** | Typed `PortfolioApiClient` interface (`AbortController`, `429 Retry-After` banner, automatic fallback to deterministic local search on `429`/`503`/timeout) | Keeps UI cleanly decoupled from transport details and resilient under quota caps. |

---

## 4. Mandatory Phase 7+ Security & Operational Controls

- **Exact Origin CORS:** Match production domain string exactly (`allow_credentials=False`, `allow_methods=["GET","POST","OPTIONS"]`). Never allow `*` or wildcard origin regexes (`*.cloudfront.net`, `*.run.app`, `*.vercel.app`) on metered endpoints.
- **Trusted Proxy IP Extraction:** Extract client IP strictly from platform-verified right-most proxy header (rightmost ALB/CloudFront or Cloud Run `X-Forwarded-For` hop)—never trust raw client-spoofable `X-Forwarded-For` or run `--forwarded-allow-ips="*"`.
- **SQL & Text-to-SQL Isolation (CWE-89):** Parameterized ORM bindings for all app queries; any live `Text-to-SQL` sandbox parses input via `sqlglot` AST allowing single `SELECT` queries over allowlisted synthetic tables only, banning `;`, comments, `pg_catalog`, `information_schema`, `pg_sleep`, and running under DB `default_transaction_read_only=on` + `statement_timeout=1500ms` + `LIMIT 100`.
- **Auth & Token Rules (if admin routes ever added):** Ban `localStorage`/`sessionStorage` tokens; mandate `HttpOnly; Secure; SameSite=Strict/Lax` cookies + CSRF token + asymmetric JWT (`EdDSA`/`RS256`) + DB ownership (`owner_id`) scoping + separate DB DML vs RO roles.
- **Contact & Kill-Switch Hardening:** Reject `\r`/`\n` header injection, verify single-use Turnstile tokens, send plain-text notifications, configure `Cache-Control: no-store` on `/api/v1/*`, maintain `COPILOT_ENABLED`/`CONTACT_ENABLED` runtime kill-switches, and emit structured redacted JSON logs (`X-Request-ID`).
