# Cloud Architecture — Personal Developer OS (AWS & Google Cloud)

> **Owner Requirement:** Production hosting MUST run on **Amazon Web Services (AWS)** or **Google Cloud (GCP)**. Vercel and Netlify are strictly excluded as primary production providers.  
> **Primary Recommendation:** **AWS** (`USER DECISION REQUIRED` — Google Cloud retained as documented alternative and migration path).

---

## 1. Amazon Web Services (AWS) Architecture

### 1.1 Releases 1–4 Static Frontend (Production V1 — Zero Backend)

```mermaid
flowchart LR
    Visitor["Visitor Browser (HTTPS / HTTP3)"] --> Route53["Amazon Route 53 (Alias A/AAAA, $0 Query Fee)"]
    Route53 --> CF["Amazon CloudFront (TLS 1.3 via us-east-1 ACM)"]
    CF --> CFFn["CloudFront Function (viewer-request): Extensionless Path -> index.html"]
    CFFn --> RHP["CloudFront Response Headers Policy (CSP, HSTS, COOP, CORP, XFO)"]
    CF -- "SigV4 OAC (No s3:ListBucket)" --> S3["Private S3 Bucket (BlockPublicAccess = ALL)"]
    CF -- "Origin 403 -> HTTP 404" --> Err404["/404.html (OS Fallback, HTTP Status 404)"]
```

- **Amazon S3 (Private Origin):** All 4 Public Access Block flags `true`; S3 Static Website Hosting disabled. Bucket policy grants `s3:GetObject` **only** to `cloudfront.amazonaws.com` scoped by `AWS:SourceArn` via **Origin Access Control (OAC)** (`SigV4`). Omit `s3:ListBucket` so missing keys return `403` without exposing bucket listings.
- **Amazon CloudFront + Response Headers Policy + Edge Routing:**
  - **Response Headers Policy (`Override: true`):** Injects single-line CSP (`default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src https://open.spotify.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`), `Strict-Transport-Security: max-age=31536000`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, and `Cross-Origin-Resource-Policy: same-origin` (plus `X-Robots-Tag: noindex, nofollow` on preview distributions).
  - **Cache Behaviors:** `/assets/*` uses `CachingOptimized` (`max-age=31536000, immutable`, Gzip + Brotli). Default `*` (HTML routes & `/docs/resume.pdf`) uses a custom policy (`MinTTL: 0, DefaultTTL: 0, MaxTTL: 31536000`, Gzip/Brotli enabled) honoring origin `Cache-Control: public, max-age=0, must-revalidate` (`ETag` revalidation).
  - **CloudFront Function (`cloudfront-js-2.0`, `viewer-request`):** Rewrites extensionless canonical subpaths (`/projects/<slug>` or `/projects/<slug>/` -> `/projects/<slug>/index.html`, `/labs/<studio>` -> `/labs/<studio>/index.html`, `/resume`, `/terminal`) without touching asset paths containing `.`.
  - **Custom Error Responses:** Map origin `403` & `404` -> `/404.html` with **HTTP Response Code `404`** (not `200`, preventing `nosniff` MIME errors on stale JS chunks and preserving crawler `404` semantics). **Phase 7 Isolation Note:** Because CloudFront Custom Error Responses apply distribution-wide, Phase 7 FastAPI MUST use its own `api.<domain>` distribution/ALB rather than sharing this frontend distribution so API JSON `403`/`404` responses are never overwritten by `/404.html`.
- **ACM & Route 53:** Free auto-renewed public TLS cert in `us-east-1` (`TLSv1.2_2021`+) + Route 53 hosted zone (`$0.50/mo`, `$0.00` Alias queries) + `CAA` record (`0 issue "amazon.com"`).
- **Encryption & Optional WAF Cost Boundary:** V1 S3 uses default `SSE-S3` (`AES-256`, `$0`) rather than paid Customer-Managed KMS keys (`$1/mo`), keeping V1 idle cost near `$0.50/mo`. Dedicated **AWS WAF** (`$5/mo` + rule fees) is disabled by default in V1 and reserved as an emergency DoS/abuse attach or Phase 7 API perimeter control.

### 1.2 Future Phase 7 Backend & Optional Kubernetes on AWS (Deferred)
- **Container Registry & Compute:** Private **Amazon ECR** (immutable tags, KMS, CI Trivy scan) -> **Amazon ECS on AWS Fargate** behind an **Application Load Balancer (ALB)** (recommended over App Runner when explicit Linux task hardening `readonlyRootFilesystem: true`, `cap_drop: ["ALL"]`, private VPC SGs, and >120s SSE timeouts are required; **App Runner** remains a lower-cost `~$2.55/mo` idle-memory alternative without `readonlyRootFilesystem` parity).
- **Optional Kubernetes:** **Amazon EKS** (`$0.10/hr` standard; `$0.60/hr` extended support) with EKS Pod Identity—justified only when crossing multi-service or custom GPU thresholds ([KUBERNETES_ARCHITECTURE.md](./KUBERNETES_ARCHITECTURE.md)).
- **Security & Ops:** Split IAM Task Execution Role vs Task Role, **AWS Secrets Manager** runtime injection, **CloudWatch Logs/Alarms** + AWS Budgets (`$5`/`$25`), and **GitHub Actions OIDC** (`aws-actions/configure-aws-credentials`, zero static keys).

---

## 2. Google Cloud (GCP) Architecture

### 2.1 Releases 1–4 Static Frontend (Documented Alternative)

```mermaid
flowchart LR
    Visitor["Visitor Browser (HTTPS / HTTP3)"] --> CloudDNS["Cloud DNS (Anycast IPv4/IPv6)"]
    CloudDNS --> ExtALB["Global External Application Load Balancer (EXTERNAL_MANAGED, Managed SSL)"]
    ExtALB --> URLMap["URL Map: Route Rules (Prefix Rewrites) and 403/404 -> /404.html (HTTP 404)"]
    URLMap --> CloudCDN["Cloud CDN (defaultTtl=0 / Deploy Invalidation) + customResponseHeaders (CSP, HSTS, COOP, CORP)"]
    CloudCDN -- "LB Service Agent IAM" --> GCS["Private GCS Bucket (PAP=enforced, UBLA=true)"]
```

- **Google Cloud Storage (Private Origin):** `uniform_bucket_level_access = true`, `public_access_prevention = "enforced"`. Grants `roles/storage.objectViewer` strictly to `service-<PROJECT_NUMBER>@https-lb.iam.gserviceaccount.com`.
- **Global External ALB (`EXTERNAL_MANAGED`) + Cloud CDN:** Links private GCS via `BackendBucket` with `enableCdn: true` and `cacheMode: FORCE_CACHE_ALL` (required on private GCS backends; note `FORCE_CACHE_ALL` ignores origin `Cache-Control: must-revalidate` and uses CDN `defaultTtl`). Therefore configure separate `routeRules` caching `/assets/*` with `defaultTtl: 31536000` (`1y`) while setting HTML routes & `/docs/resume.pdf` to `defaultTtl: 60` (or `0` + mandatory deploy-time `gcloud compute url-maps invalidate-cdn-cache`). Because GCP URL Maps do not execute JS rewrites like CloudFront Functions, declare explicit per-prefix `routeRules` (`pathTemplateMatch`/`pathTemplateRewrite` for `/projects/{slug}`, `/labs/{studio}`, `/resume`, `/terminal`), inject security headers via `customResponseHeaders`, and map `403`/`404` via `defaultCustomErrorResponsePolicy` to `/404.html` (`overrideResponseCode: 404`).
- **Managed SSL & Cloud DNS:** Auto-renewed Google-managed SSL certificate + Cloud DNS zone (`~$0.20/mo`) + `CAA` (`0 issue "pki.goog"`).

### 2.2 Future Phase 7 Backend & Optional Kubernetes on GCP (Deferred)
- **Artifact Registry + Cloud Run (Gen2):** Scale-to-zero (`min_instances: 0`, `$0` idle compute + Always Free `180k vCPU-s`, `360k GiB-s`, `2M req/mo`), SSE HTTP/2 streaming, Serverless NEG integration under `/api/v1/*` (or native Domain Mapping `api.<domain>`), rightmost proxy `X-Forwarded-For` IP extraction, `--max-instances` cost guardrail.
- **Optional Kubernetes:** **GKE Autopilot / Standard** (`$74.40/mo` control plane covered by GCP's single-cluster Always Free credit).
- **Security & Ops:** Scoped Service Account + **Secret Manager** (Always Free `6` active versions / `10k` accesses/mo), **Cloud Logging** (`50 GiB/mo` Always Free) + Cloud Monitoring, and **Workload Identity Federation (WIF)** scoped strictly to repo/branch/environment.

---

## 3. AWS vs. Google Cloud Rigorous Comparison

| Criterion | AWS (`S3 + CloudFront / ECS Fargate + ALB`) | Google Cloud (`GCS + Cloud CDN + Ext ALB / Cloud Run`) | Assessment |
| --- | --- | --- | --- |
| **Architecture** | Direct CDN-to-S3 OAC origin (zero LBs needed in V1); Phase 7 ECS Fargate + ALB. | Requires Global External ALB (`EXTERNAL_MANAGED`) even for static GCS + Cloud CDN; Phase 7 Cloud Run. | **AWS cleaner for V1 static; GCP cleaner for Phase 7 serverless containers.** |
| **Deploy Complexity** | Low–Moderate for V1 static (S3 + CF + 15-line CF Function + `us-east-1` ACM); higher VPC/ALB boilerplate for Phase 7 ECS. | Moderate–High for V1 static (Global IP + Proxies + URL Map + Managed SSL + `FORCE_CACHE_ALL`); trivial 1-command deploy for Cloud Run. | **Split by phase.** |
| **Operational Overhead** | Near-zero in V1; moderate VPC/task tuning in Phase 7 ECS. | Near-zero in V1 once LB/URL map exists; near-zero in Phase 7 Cloud Run. | **AWS (V1) / GCP (Phase 7).** |
| **Security** | OAC SigV4 (no `s3:ListBucket`), native CF ResponseHeadersPolicy, explicit ECS `readonlyRootFilesystem` & `cap_drop: ALL`, OIDC. | Private GCS (`PAP=enforced`), ALB `customResponseHeaders`, gVisor Cloud Run sandbox, Cloud Armor WAF ready, WIF. | **Parity (Strong on both).** |
| **Scalability & Reliability** | Global CloudFront edge PoPs + 11 9s S3; Fargate multi-AZ horizontal scaling (~20–45s cold container start). | Global Anycast External ALB + Cloud CDN; Cloud Run scales `0 -> N` in ~1–3s for slim FastAPI. | **Tie (V1) / GCP (Phase 7 burst).** |
| **Monitoring & Rollback** | CloudWatch Logs/Alarms; V1 S3+CF invalidation rollback (<60s); Phase 7 ECS revision rollback (~30–60s). | 50 GiB/mo Always Free Cloud Logging; V1 GCS+CDN invalidation; Phase 7 instant Cloud Run revision split (<5s). | **GCP** (free logging tier & instant Cloud Run rollback). |
| **Cost Drivers *(Illustrative Itemized Estimates, NOT Guaranteed Bills)*** | **V1 Fixed Zone Estimate (~$0.50/mo) + Variable Exclusions:** Route 53 hosted zone `$0.50/mo` (first 25 zones). CloudFront Always Free includes `1 TB/mo` egress, `10M` HTTP/HTTPS reqs, `2M` CF Functions (`$0` within allowance; excess egress starts `~$0.085/GB` US/EU + `~$0.01/10k` reqs). S3 `dist/` (`<50 MB`) `<$0.01/mo` (`~$0.023/GB-mo` US East + `$0.0004/1k` GET, `$0.005/1k` PUT). Alias DNS queries `$0` (non-Alias queries `$0.40/M`). Excludes domain registration (`~$12–$15+/yr`), access log retention (`~$0.023/GB-mo` S3 or CloudWatch ingestion beyond `5 GB`), and optional KMS (`$1/key/mo`)/WAF (`$5+/mo`).<br>**Phase 7 ECS+ALB:** `~$25.50+/mo` (or App Runner `~$2.55/mo` idle). **Secrets:** `$0.40/secret/mo`. **EKS:** `$73/mo`. | **V1 Fixed LB Floor (~$18.50–$22+/mo min) + Variable Egress:** Global External ALB forwarding rule **`~$18.25/mo`** (`$0.025/hr` regardless of zero traffic) + LB data processing on cache misses; Cloud CDN cache lookups (`~$0.0075/10k`), **cache fill** (GCS->edge), and **CDN egress (`$0.08–$0.09+/GiB` NA/EU, zero free tier)**; GCS storage/ops (`~$0.020–$0.026/GB-mo`, `5 GB` free in eligible regions); Cloud DNS `$0.20/mo` + `$0.40/M` queries. Excludes domain registration, Cloud Logging excess beyond `50 GiB/mo` Always Free, and optional Cloud Armor (`$5+/mo`).<br>**Phase 7 Cloud Run:** `$0.00/mo` idle (within Always Free). **Secrets:** `$0` (`<=6`). **GKE:** `$0` plane (1 cluster free credit). | **AWS lower fixed floor for static V1; GCP cheaper idle scale for Phase 7 containers.** |
| **Suitability** | Best fit for static-first Releases 1–4 (`ADR-002`) with Always Free CDN allowance and zero standing LB fee. | Poor V1 static economics due to standing ALB rule fee; strong Phase 7 serverless container runtime. | **AWS Primary (V1); GCP Migration / Phase 7 Option.** |

### 3.1 Pricing Methodology, Assumptions & Scope Exclusions (`USD`)
- **Assumptions & Region Basis:** Illustrative figures assume **USD** pricing in US primary regions (`us-east-1` / Global CloudFront edge; `us-central1` / Global External ALB) under light-to-moderate portfolio volume (`<= 100 GB/mo` transfer, `<= 1M` HTTP requests/month, `< 50 MB` static assets). Exceeding Always Free limits, DDoS spikes without rate limits, or attaching paid add-ons shifts actual bills.
- **Explicit Exclusions Across Both Providers:** Domain registrar fees (`~$12–$15+/yr`), DNS log queries, long-term access-log archival without lifecycle expiration rules (`30–90` days), customer-managed KMS keys, and managed WAF/Armor rules are excluded from base fixed figures.
- **No Cost Guarantee:** These figures come from official provider pricing models (`aws.amazon.com`, `cloud.google.com`) and represent **illustrative baselines rather than contractual quotes**. Primary provider selection remains **`USER DECISION REQUIRED`** (`ADR-012`).

---

## 4. Provider Decision & Migration Path (`ADR-012`)

- **Primary Recommendation:** **AWS (`S3 + CloudFront + ACM + Route 53`)** for Releases 1–4 (and single-cloud Phase 7 option via ECS Fargate / App Runner).
- **Documented Alternative / Migration Option:** **Google Cloud (`GCS + Cloud CDN + Global External ALB` or cross-origin `Cloud Run` Phase 7 API)**—portable because the frontend outputs standard static `dist/` files and `src/services/PortfolioApiClient` isolates backend transport via HTTPS + exact `Origin` CORS.
- **Governance Status:** **`USER DECISION REQUIRED`** in [DECISION_LOG.md](./DECISION_LOG.md).
