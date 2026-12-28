# Secrets, API Keys & Identity Management — Personal Developer OS

> **V1 Key Determination:** The static **Personal Developer OS** portfolio (Releases 1–4) requires **ZERO (`0`) API keys, zero LLM keys, zero database passwords, zero OAuth client secrets, and zero static cloud IAM keys**.  
> **Strict Rule:** Do **NOT** generate, store, or provision any backend/AI credentials until the corresponding Phase 7 feature is explicitly approved.

---

## 1. Seven-Category Secret & Configuration Taxonomy

| # | Category | Examples | Permitted in V1 (Rel 1–4)? | Storage & Injection Mechanism | Client Exposure Rule |
| --- | --- | --- | --- | --- | --- |
| **1** | **Public Frontend Config** | Canonical domain URL, Git SHA, verified portfolio metadata (`src/data/verified/`) | **Yes** *(Non-secret public metadata only)* | Static JS / HTML `<meta>` at build time | Public by design; audited via `validate-content.ts` + `dist/` scan |
| **2** | **Private Backend Secrets** | Email API key (`SES`/`Resend`), bot anti-abuse secret, HMAC turn-signing key | **No** *(Phase 7+ only)* | **AWS Secrets Manager** or **GCP Secret Manager** runtime injection | **Strictly forbidden** in browser JS, `dist/`, Git, or `VITE_`/`NEXT_PUBLIC_` vars |
| **3** | **Cloud Credentials** | CI/CD deploy role, Terraform execution identity, ECR/GAR push/pull identity | **Short-Lived OIDC / WIF Only** | **GitHub Actions OIDC -> AWS IAM Role** / **GCP Workload Identity Federation** | **Zero** long-lived `AWS_ACCESS_KEY_ID` or GCP Service Account JSON keys |
| **4** | **OAuth Credentials** | Future admin OAuth client secret or MCP HTTP OAuth 2.1 creds | **No** *(No auth/login in V1; Phase 7+ only if added)* | Cloud Secret Manager; cookies strictly `HttpOnly; Secure; SameSite=Strict/Lax` | Ban client secrets and ban `localStorage`/`sessionStorage` token storage |
| **5** | **AI Provider Keys** | OpenAI / Anthropic / Gemini / Embeddings keys | **No** *(Phase 7+ Copilot only)* | Cloud Secret Manager -> isolated FastAPI memory behind daily spend circuit breaker | **Never** called from browser; `0` keys in V1 |
| **6** | **Database Credentials** | Isolated synthetic RO Postgres creds (`sslmode=verify-full`), Redis ACL password | **No** *(No DB/Redis in V1; Phase 7+ only if justified)* | Cloud Secret Manager + RDS/Cloud SQL IAM auth; separate RO vs DML roles | Private VPC subnet only; zero public DB endpoints |
| **7** | **MCP Server Credentials** | Per-MCP-server scoped OAuth 2.1 / mTLS tokens or scrubbed `stdio` env | **No** *(Rel 3 Studio is local/simulated only)* | Scoped per-server secret in Secret Manager; explicit scrubbed `env` allowlist | Never inherit host `GITHUB_TOKEN`, cloud OIDC tokens, or sibling secrets |

---

## 2. Ten Non-Negotiable Identity & Secret Rules

1. **Zero Frontend Secrets:** Never expose private credentials in client bundles.
2. **Hard Ban on `VITE_*` / `NEXT_PUBLIC_*` for Secrets:** Vite inlines `VITE_*` variables directly into public JS chunks; CI `dist/` grep fails builds containing `VITE_.*(KEY|SECRET|TOKEN|PASS|AUTH)` or raw token patterns (`AKIA`, `AIza`, `sk-`, `ghp_`).
3. **Cloud Secret Managers Only:** All Phase 7 server secrets reside in **AWS Secrets Manager** or **GCP Secret Manager** (`ECS secrets:` / `Cloud Run --set-secrets`), never baked into `Dockerfile` `ARG`/`ENV` or committed `.env` files.
4. **OIDC / Workload Identity Federation:** Scope IAM trust policies / WIF attribute conditions strictly to `repo:<owner>/<repo>:environment:<env>` and non-fork refs; external fork PRs get **zero** OIDC access.
5. **Least Privilege:** Split read-only `tf-plan-ro` from environment-scoped `tf-apply`, and separate ECS Task Execution Role from Task Role.
6. **Zero Secrets in Git:** Enforce `.gitignore` (`.env*`, `*.pem`, `*.key`, `*.tfstate*`), GitHub Push Protection, and pre-commit/CI checks.
7. **Continuous Secret Scanning:** Run `gitleaks` (`fetch-depth: 0` + `.gitleaks.toml`) on every PR and commit history.
8. **Rotation & Emergency Revocation:**
   - CI OIDC tokens expire automatically (`<= 15–60 min`).
   - Phase 7 DB/HMAC secrets rotate every **30–90 days**; external LLM/email API keys every **90 days**.
   - Compromised keys revoke within **`<= 15 minutes`**, paired with kill-switch activation (`COPILOT_ENABLED=false`), `git filter-repo` cleanup if committed, and CloudTrail/Audit log inspection.
9. **Environment Separation:** Strict separation across Dev, Staging, and Production cloud accounts/projects or IAM boundary prefixes (`/portfolio/dev/*`, `/portfolio/staging/*`, `/portfolio/prod/*`).
10. **No Pre-Feature Credential Creation:** Do not mint AWS SES, Resend, LLM, or DB credentials during Releases 1–4.
