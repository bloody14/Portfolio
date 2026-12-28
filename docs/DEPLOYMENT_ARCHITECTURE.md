# Deployment Architecture — Personal Developer OS

> **Provider Policy:** Production deployment targets **AWS (Primary Recommended)** or **Google Cloud (Documented Alternative)** per owner mandate. Vercel and Netlify are strictly excluded as primary production hosts.  
> **Cross-References:** Full provider specs live in [CLOUD_ARCHITECTURE.md](./CLOUD_ARCHITECTURE.md), container blueprints in [DOCKER_ARCHITECTURE.md](./DOCKER_ARCHITECTURE.md), pipeline & Terraform specs in [CI_CD_ARCHITECTURE.md](./CI_CD_ARCHITECTURE.md), and operational drills in [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md).

---

## 1. Deployment Topology Overview

```mermaid
flowchart TD
    GitHub["GitHub PR / Protected Main / Tag (vX.Y.Z)"] --> CI["GitHub Actions (SHA-Pinned, OIDC / WIF, Zero Static Cloud Keys)"]
    CI --> BuildGate["pnpm build + renderToString SSG + verify-csp-html AST Gate -> dist/"]
    BuildGate --> ParityVerify["Docker Nginx Header-Parity Container: Playwright + axe + <=160KB + LHCI"]
    ParityVerify --> SecSupply["gitleaks + Semgrep + OSV/Trivy + CycloneDX SBOM + SLSA Provenance"]

    SecSupply -- "AWS Primary (Recommended, ~$0.50/mo fixed Route 53 zone baseline)" --> AWSStatic["Private S3 (OAC) -> CloudFront (ResponseHeadersPolicy + CF Function) + ACM + Route 53"]
    SecSupply -. "GCP Alternative (Migration Option)" .-> GCPStatic["Private GCS (PAP) -> Global External ALB (customResponseHeaders + Cloud CDN) + Cloud DNS"]

    AWSStatic --> Visitor["Visitor Browser (HTTPS / HTTP3 / Native script-src 'self')"]
    GCPStatic -.-> Visitor
    Visitor -. "Phase 7 Only (If Approved)" .-> Phase7Host["FastAPI Container (AWS ECS Fargate / App Runner OR GCP Cloud Run)"]
```

---

## 2. Releases 1–4 Static Edge Strategy (AWS Primary / GCP Alternative)

- **Zero Server Attack Surface & Verified CSP Output:** Immutable static `dist/` artifacts (including `/index.html`, `/projects/<slug>/index.html`, `/labs/<studio>/index.html`, `/resume/index.html`, `/404.html`, hashed `/assets/*`, and `/docs/resume.pdf`) deploy cleanly without runtime Node servers, databases, or API keys. Before deployment, `scripts/verify-csp-html.ts` inspects every generated HTML file with a real HTML AST parser (`parse5`/`htmlparser2`) confirming zero inline `<script>`, `<style>`, `on*` handlers, or `data:` asset URIs (`build.assetsInlineLimit: 0` + `build.modulePreload.polyfill: false`).
- **Exact Edge Header Parity (`CloudFront ResponseHeadersPolicy` / `GCP BackendBucket customResponseHeaders` / `Nginx CI Parity`):**
  ```text
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src https://open.spotify.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin
  ```
  *(If owner selects Next.js `output: 'export'` under `ADR-001`, omit `script-src` from the HTTP policy and emit per-page `<meta>` SHA-256 script hashes.)*
- **Caching & Skew Protection:**
  - `/assets/*`: `Cache-Control: public, max-age=31536000, immutable` (uploaded **before** HTML; old chunk retention window avoids mid-deploy 404s alongside `lazyWithRetry`).
  - HTML routes & `/docs/resume.pdf`: `Cache-Control: public, max-age=0, must-revalidate` (`ETag` revalidation honored natively by AWS CloudFront custom policy `MinTTL: 0, DefaultTTL: 0` & Nginx CI parity; on GCP `Cloud CDN` `FORCE_CACHE_ALL`, configure explicit per-route `defaultTtl: 0`/`60` + mandatory deploy-time `invalidate-cdn-cache`); `/404.html` maps origin `403`/`404` to **HTTP `404`** (preventing `nosniff` MIME module errors on stale chunks, with Phase 7 FastAPI isolated onto `api.<domain>`).
- **Zero External Analytics JS:** `connect-src 'self'` prohibits third-party client tracking scripts; rely on CloudFront/ALB edge metrics without PII or cookies.

---

## 3. Optional Phase 7 Container Deployment (Deferred)

- Built only if explicitly approved later using [DOCKER_ARCHITECTURE.md](./DOCKER_ARCHITECTURE.md) (`python:3.14-slim-trixie@sha256:...` builder -> hardened non-root `python:3.14-slim-trixie@sha256:...` runtime matching `cp314` ABI & stdlib `/healthz`, Trivy `HIGH,CRITICAL` fail gate, CycloneDX SBOM, keyless Cosign OIDC signing).
- Deployed to private **AWS ECR -> ECS Fargate + ALB** (or **AWS App Runner** / **GCP Artifact Registry -> Cloud Run**) with secrets injected from **AWS Secrets Manager / GCP Secret Manager** (`COPILOT_ENABLED`, `CONTACT_ENABLED`), `/healthz` probes, and optional Kubernetes only if [KUBERNETES_ARCHITECTURE.md](./KUBERNETES_ARCHITECTURE.md) thresholds are crossed.
