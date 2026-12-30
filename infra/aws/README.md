# AWS Static Hosting & Zero-Spend Assistant Backend Blueprint

This directory provisions **S3 + CloudFront OAC + GitHub OIDC** static hosting by default (`enable_assistant_backend = false`) and contains the gated **Phase 1 Assistant Backend (`assistant-backend.tf`)** blueprint.

> **Read [AWS_BEDROCK_COST_AND_SECURITY.md](../../docs/AWS_BEDROCK_COST_AND_SECURITY.md) before applying Terraform.**  
> Safe defaults: `enable_assistant_backend = false`, `bedrock_live_inference_enabled = false`, `enable_assistant_secrets_manager = false`. Static-only deployments require zero Lambda ZIP artifact and zero Bedrock configuration.

## Security Controls Enforced
- **Private S3 Origin:** All 4 `BlockPublicAccess` flags enabled, `BucketOwnerEnforced`, `AES-256` SSE-S3 encryption (`$0`), S3 Versioning enabled, and bucket policy permitting **only** `s3:GetObject` from CloudFront `AWS:SourceArn` via SigV4 Origin Access Control (OAC). No `s3:ListBucket` public permission.
- **CloudFront Edge Security & Routing:**
  - `viewer_protocol_policy = "redirect-to-https"`, Brotli + Gzip compression, `HTTP/2 + HTTP/3`.
  - Exact CSP (`connect-src 'self'`) + HSTS + COOP + CORP + `X-Frame-Options: DENY` + `X-Content-Type-Options: nosniff` + `Permissions-Policy`.
  - `cloudfront-rewrite.js` maps extensionless SSG routes (`/projects`, `/labs/rag`, etc.) to `/index.html` while keeping dotted files (`/assets/*.js`, `/images/*`, `/resume.pdf`) untouched so missing static assets serve `/404.html` with HTTP `404`.
  - When `enable_assistant_backend = true`, `/api/*` uses `CachingDisabled`, `AllViewerExceptHostHeader`, and an API Gateway `$default` route returning JSON `400`/`405` (never `403`/`404`) so API JSON responses are never rewritten into `/404.html`.
- **Zero Static Keys:** GitHub Actions authenticates exclusively via OIDC (`iam-oidc.tf`) scoped strictly to `bloody14/Portfolio` (`main` / `production`).
- **IAM Naming Safety:** `bucket_name` is validated (`3–42` lowercase/hyphen chars) so derived IAM role names (`${var.bucket_name}-assistant-lambda-role`, `${var.bucket_name}-github-deploy-role`) stay within AWS's 64-character limit.

## Apply & Rollback Commands (Once Authorized)
1. **Static V1 (Safe Default, Zero Lambda/Bedrock Required):**
   - `cd infra/aws && terraform init`
   - `terraform apply -var="bucket_name=kundan-dev-os-<short-suffix>"` *(add `-var="create_github_oidc_provider=false" -var="existing_github_oidc_provider_arn=<arn>"` if an OIDC provider already exists for GitHub in the account)*
2. **Future Phase 2 Backend Packaging (Only When Authorized):**
   - Build reproducible zip cleanly from repo root: `pnpm run build:lambda` (`backend/dist/assistant-lambda.zip`)
   - Apply with `-var="enable_assistant_backend=true"` (`bedrock_live_inference_enabled` still `false` until Bedrock credit eligibility & explicit testing approval are verified).
3. **Configure GitHub `production` Environment & Repository Variables:**
   - Restrict `Settings -> Environments -> production` deployment branches to `main` only.
   - Repository Variables: `AWS_DEPLOY_ROLE_ARN`, `AWS_S3_BUCKET`, `AWS_CLOUDFRONT_DISTRIBUTION_ID`, `AWS_REGION=us-east-1`, `AWS_DEPLOY_ENABLED=true`.
4. **Rollback:** Restore prior versioned S3 objects or re-deploy an earlier tag, then run `aws cloudfront create-invalidation --distribution-id <DIST_ID> --paths "/" "/index.html" "/404.html" "/about/*" "/projects/*" "/resume/*" "/terminal/*" "/labs/*" "/personal/*" "/resume.pdf"`.
