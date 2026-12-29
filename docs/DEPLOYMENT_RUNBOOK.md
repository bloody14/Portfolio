# Deployment, Rollback & Incident Runbook — Personal Developer OS

> **Execution Status:** `NOT RUN - Phase 0` (All operational smoke, rollback, and incident drills await Phase 1+ deployment provisioning.)

---

## 1. Pre-Deployment Release Checklist

1. Verify owner sign-off on required release ADRs (`ADR-001`, `ADR-004`, `ADR-012`) and verified evidence records (`ClaimEvidence`, `maturityStage`, metadata-scrubbed `/docs/resume.pdf`, exact SIH wording).
2. Verify all CI gates passed on the exact commit/tag: `pnpm exec tsc6 --noEmit`, ESLint, `validate-content.ts` (`0` drafts), `verify-csp-html.ts` (HTML AST check), Vitest, Playwright against Docker/Nginx parity `dist/` (`SEC-01`–`13`, `@axe-core/playwright`, hydration zero-mismatch check, `<= 160 KB` gz, LHCI), `gitleaks`, `osv-scanner`/`trivy`, verified container `@sha256` digests (zero placeholder strings), and CycloneDX SBOM.
3. For Terraform changes: confirm PR `tfplan` artifact reviewed and `production` Environment reviewer approval recorded.
4. For Phase 7+ containers: confirm `@sha256` digest passed `trivy image`, `cosign verify` matches GitHub OIDC provenance, and Secrets Manager keys exist (zero hardcoded env secrets).

---

## 2. Standard Promotion Sequence

1. **Dev / PR Preview:** Non-fork PR deploys prebuilt `dist/` to isolated preview environment with `X-Robots-Tag: noindex, nofollow`.
2. **Staging:** Merge to protected `main` promotes the verified `dist/` tarball (or `@sha256` digest) via Cloud OIDC/WIF -> executes automated Playwright/header smoke tests.
3. **Production (`vX.Y.Z`):** Signed/annotated release tag -> human reviewer approves `GitHub Environments -> production` -> promotes exact prebuilt `dist/` (or `@sha256` digest) -> executes Post-Deploy Smoke Suite.

---

## 3. Post-Deploy Smoke Verification Checklist

- [ ] `GET https://<prod-domain>/` returns `200`; pre-rendered `About Me` HTML renders immediately without splash screen; zero `pending_verification` or `VITE_.*KEY` strings exist in response/JS.
- [ ] `GET /projects/<verified-slug>` and `/resume` return `200` with canonical `<link rel="canonical">` and OG tags; `GET /resume.pdf` returns `200`, `Cache-Control: public, max-age=0, must-revalidate`, `Content-Disposition: inline; filename="Kundan_Kumar_Resume.pdf"`.
- [ ] `GET /nonexistent-route-check` returns **HTTP `404`** serving `/404.html`; `GET /assets/nonexistent.js` returns HTTP `404` (never `200 text/html`).
- [ ] `curl -sI https://<prod-domain>/` confirms exact CSP (`script-src 'self'`, `object-src 'none'`, `frame-src https://open.spotify.com`, `frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`.
- [ ] Browser smoke test confirms `0` console errors, `0` React hydration warnings, and `0` `securitypolicyviolation` events.
- [ ] *(Phase 7+ Only)* `GET /healthz` returns `200`; CORS rejects arbitrary origins; `/api/v1/copilot/chat` responds (or degrades cleanly to search fallback when circuit breaker is active).

---

## 4. Rollback Procedures (Never Roll Forward Blindly During Live Outage)

1. **AWS Static Frontend (`S3 + CloudFront` — Primary):**
   - Sync the archived `dist/` from previous good release tag `vX.Y.(Z-1)` to the private S3 bucket (retaining recent hashed `/assets/*` briefly during transition or restoring versioned S3 objects, setting `must-revalidate` on HTML/PDF and `immutable` on `/assets/*`).
   - Invalidate non-hashed edge paths:
     `aws cloudfront create-invalidation --distribution-id <DIST_ID> --paths "/" "/index.html" "/404.html" "/projects/*" "/labs/*" "/resume*" "/terminal*" "/resume.pdf"`
   - Wait for `Completed` status and run §3 Smoke Checklist.
2. **Google Cloud Static Frontend (`GCS + Cloud CDN` — Alternative):**
   - Restore prior versioned release artifact `releases/vX.Y.(Z-1)/` to private GCS bucket via `gcloud storage rsync`.
   - Invalidate Cloud CDN cache:
     `gcloud compute url-maps invalidate-cdn-cache <URL_MAP_NAME> --path "/*"`
   - Run §3 Smoke Checklist.
3. **Phase 7+ Backend Containers (`ECS Fargate` / `Cloud Run` / Optional `K8s`):**
   - *Immediate Soft Degradation:* Toggle `COPILOT_ENABLED=false` or `CONTACT_ENABLED=false` in Secrets Manager/runtime config so the static portfolio remains 100% available.
   - *AWS ECS Fargate:* `aws ecs update-service --cluster <CLUSTER> --service <SERVICE> --task-definition <FAMILY>:<PREV_GOOD_REV>` (wait for ALB target health `healthy`).
   - *GCP Cloud Run:* `gcloud run services update-traffic <SERVICE> --region=<REGION> --to-revisions=<PREV_GOOD_REV>=100` (< 5s atomic traffic shift).
   - *Optional K8s:* `helm rollback portfolio-api <PREV_REV> -n portfolio-os`.

---

## 5. Incident Response Playbook

- **Severity Matrix:** `SEV-1` (`<= 15m` response: active secret leak, XSS/CSP bypass, supply-chain compromise, site-wide outage, runaway Phase 7 spend) | `SEV-2` (`<= 2h`: degraded core nav/Resume, broken headers, `HIGH/CRITICAL` CVE, Phase 7 `5xx` spike) | `SEV-3` (`<= 24h`: non-critical Studio defect, staging/drift alert) | `SEV-4` (`next sprint`: minor docs/low CVE).
- **Five-Phase Protocol:**
  1. **Triage:** Verify blast radius via CloudFront/ALB logs, CloudTrail/Audit Logs, and `X-Request-ID`.
  2. **Contain:** Execute §4 rollback, disable affected OIDC role, trip `COPILOT_ENABLED=false`, or tighten WAF rate limits.
  3. **Eradicate:** Revoke/rotate leaked credentials (`SECRETS_AND_IDENTITY_MANAGEMENT.md`), purge leaked Git history (`git filter-repo`), patch root cause through full CI gates.
  4. **Recover & Verify:** Deploy signed/verified clean artifact/digest, complete §3 Smoke Checklist, monitor metrics/billing for 60 min.
  5. **Postmortem (`<= 48h` for `SEV-1`/`SEV-2`):** Document root cause, timeline, missed CI/monitoring gate, and add regression test to `SECURITY_TEST_MATRIX.md`.
