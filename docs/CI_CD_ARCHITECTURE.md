# CI/CD & Infrastructure as Code Architecture — Personal Developer OS

> **Status:** `NOT RUN - Phase 0` (No repository workflows or Terraform configurations have been created.)  
> **Core Rule:** Zero static cloud access keys (`AWS_ACCESS_KEY_ID` / GCP JSON keys) anywhere in GitHub Secrets—authenticate strictly via Cloud OIDC / Workload Identity Federation.

---

## 1. End-to-End CI/CD Pipeline Flow

```mermaid
flowchart TD
    GitHub["1. GitHub PR / Main / Signed Tag (vX.Y.Z)"] --> GHA["2. GitHub Actions (permissions: {}, 40-char SHA Actions)"]
    GHA --> Quality["3. Code Quality (ESLint Flat Config + Ruff/Formatting)"]
    Quality --> Typecheck["4. Typecheck (pnpm exec tsc6 --noEmit + validate-content.ts)"]
    Typecheck --> Unit["5. Unit Tests (Vitest >= 90% branch on src/lib & WM)"]
    Unit --> Integration["6. Integration Tests (URL sync, hydration, storage fallback)"]
    Integration --> Build["7. Build + HTML AST CSP Gate (vite build + SSG + verify-csp-html -> dist/)"]
    Build --> E2E["8. E2E & A11y (Docker/Nginx Parity dist/: Playwright + axe + <=160KB + LHCI)"]
    E2E --> SecScans["9. Security Scans (gitleaks, Semgrep/Bandit SAST, OSV/Trivy SCA, dist/ grep)"]

    SecScans -- "V1 Static Track (Releases 1-4)" --> V1SBOM["10a. CycloneDX SBOM + SLSA Provenance"]
    V1SBOM --> DeployV1["11a. OIDC / WIF Deploy (Dev Preview -> Staging -> Approved Prod)"]

    SecScans -. "Phase 7+ Container Track (Deferred)" .-> ImgBuild["10b. Multi-Stage Container + Trivy Image Scan + Syft SBOM + Keyless Cosign"]
    ImgBuild -.-> Registry["11b. Private Registry (AWS ECR / GCP Artifact Registry @sha256)"]
    Registry -.-> DeployP7["12b. OIDC/WIF Deploy (ECS Fargate / Cloud Run, Prod Human Gate)"]

    DeployV1 --> Smoke["13. Post-Deploy Smoke Checks (Headers, Routes, 404.html, PDF)"]
    DeployP7 -.-> Smoke
    Smoke --> Monitor["14. Cloud Monitoring & Audit Logs"]
    Monitor -- "Failure / Regression" --> Rollback["15. Atomic Rollback (Tag Artifact / CF Invalidation / Revision Split)"]
```

---

## 2. Pipeline Gates, Supply Chain & Environment Separation

### 2.1 Runner & Supply-Chain Hardening
- **Minimal Permissions & SHA Pinning:** Top-level `permissions: {}` on every workflow; per-job narrow scopes (`contents: read`, `id-token: write` only on trusted non-fork deploy/Cosign jobs). Every `uses:` pins an immutable **40-char commit SHA**. `actions/checkout` enforces `persist-credentials: false`; Node 26 workflows use `pnpm/setup` (`corepack` removed in Node 25/26).
- **Fork PR Isolation:** External fork PRs run build, test, and lint stages **only**—never granted deploy permissions, OIDC trust, or repository secrets (`pull_request_target` with PR checkout strictly banned).
- **Static, Toolchain Lock & Security Scanners:**
  - *Toolchain & Digest Verification Gate:* Verify `.node-version` (`actions/setup-node`), `packageManager` (`pnpm/setup`), zero `pnpm-lock.yaml` diff under `pnpm install --frozen-lockfile`, Phase 7 `.python-version` + `uv sync --locked --no-dev`, `.terraform-version` + `terraform init -lockfile=readonly`, and CI lint rejecting unpinned base tags or `REPLACE_WITH_VERIFIED_SHA256` placeholders in active Dockerfiles/K8s manifests before build/deploy.
  - *Quality & SAST:* `pnpm exec tsc6 --noEmit`, ESLint Flat Config (`CODING_STANDARDS.md` security & `src/os -> src/apps` rules), `scripts/verify-csp-html.ts` (`parse5`/`htmlparser2` AST check across `dist/**/*.html`), and Semgrep (`owasp-top-ten`, custom DOM/URL sink rules); Phase 7 adds Ruff + Bandit.
  - *Secrets & SCA:* `gitleaks` (`fetch-depth: 0` + `.gitleaks.toml`), post-build `dist/` regex grep banning `VITE_`/`KEY`/`TOKEN`/`pending_verification`, `osv-scanner` (`pnpm-lock.yaml` / `uv.lock`), and `trivy fs`.
  - *SBOM & Attestation:* CycloneDX SBOM generated on every release tag (`actions/attest-build-provenance`); Phase 7 containers add `trivy image` (`HIGH,CRITICAL` fail gate) + keyless Sigstore **Cosign** OIDC signing.

### 2.2 Environments, Promotion & Human Approval Gates

| Environment | Trigger | Cloud Auth / Boundary | Human Approval Required? |
| --- | --- | --- | --- |
| **Development / PR Preview** | Non-fork `pull_request` | `environment: dev-preview` -> Dedicated Dev OIDC Role (`sub` = `environment:dev-preview`, `X-Robots-Tag: noindex, nofollow`) | No (automated CI, non-fork PRs only) |
| **Staging** | Merge to protected `main` | `environment: staging` -> Staging OIDC Role (`sub` = `environment:staging`) promoting prebuilt CI `dist/` / `@sha256` | No (gated on all 13 CI test layers) |
| **Production** | Annotated/signed SemVer tag `vX.Y.Z` (or release dispatch) | `environment: production` -> Production OIDC Role (`sub` = `environment:production`) | **YES — Mandatory GitHub Environment Reviewer Approval** |

---

## 3. Terraform Infrastructure as Code (IaC) Strategy

- **Scope:** Manages AWS (`S3`, `OAC`, `CloudFront`, `ResponseHeadersPolicy`, `CloudFront Function`, `ACM`, `Route 53`, `CloudTrail`, `IAM OIDC`, and optional Phase 7 `ECR`/`ECS`/`Secrets Manager`) or GCP (`GCS`, `BackendBucket`, `Global External ALB`, `URL Map`, `Managed SSL`, `Cloud DNS`, `WIF`, `Cloud Run`).
- **State & Directory Layout (No Workspaces):** Separate isolated directories (`infra/envs/dev/`, `infra/envs/staging/`, `infra/envs/prod/`) consuming pinned `infra/modules/*`.
  - *AWS Backend:* Encrypted versioned private S3 state bucket + **Terraform `>= 1.11` native `use_lockfile = true`** (deprecating separate DynamoDB lock tables).
  - *GCP Backend:* Encrypted versioned private GCS bucket (`uniform_bucket_level_access = true`).
- **Least-Privilege Split Roles & Drift Control:**
  1. `tf-plan-ro`: Read-only `tfstate` (`s3:GetObject`) + lockfile-only write scoped strictly to `<state-key>.tflock` (`s3:PutObject`/`DeleteObject`, **never** `*.tfstate`) used on PRs (`terraform fmt -check`, `validate`, `tflint`, `trivy config`, `terraform plan` saved artifact) and **daily scheduled drift detection cron (`terraform plan -lock=false -detailed-exitcode`)**.
  2. `tf-apply`: Resource-scoped CRUD role invoked **only** during `environment: production` apply after **mandatory human reviewer approval** of the exact saved `tfplan`.
- **Immutable Release Coupling:** Pass the exact `dist/` release tag or `@sha256` container digest as a Terraform variable alongside `.terraform.lock.hcl` provider SHA locks.
