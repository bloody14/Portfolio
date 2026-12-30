# AWS Static Hosting Blueprint (`S3 + CloudFront OAC + GitHub OIDC`)

This directory provisions the **S3 + CloudFront OAC** static hosting and **Phase 1 zero-spend Assistant Backend (`assistant-backend.tf`)** blueprint for **Personal Developer OS** on AWS using the default CloudFront HTTPS domain (`https://<id>.cloudfront.net`) with zero custom domain or Route 53 cost.

> See [AWS_BEDROCK_COST_AND_SECURITY.md](../../docs/AWS_BEDROCK_COST_AND_SECURITY.md) before running `terraform apply`. By default, `bedrock_live_inference_enabled = false` and `enable_assistant_secrets_manager = false` (zero Bedrock or Secrets Manager charges).

## Security Controls Enforced
- **Private S3 Origin:** All 4 `BlockPublicAccess` flags enabled, `BucketOwnerEnforced`, `AES-256` SSE-S3 encryption (`$0`), S3 Versioning enabled, and bucket policy permitting **only** `s3:GetObject` from CloudFront `AWS:SourceArn` via SigV4 Origin Access Control (OAC). No `s3:ListBucket` public permission.
- **CloudFront Edge Security & Routing:**
  - `viewer_protocol_policy = "redirect-to-https"`, Brotli + Gzip compression, `HTTP/2 + HTTP/3`.
  - Exact CSP + HSTS + COOP + CORP + `X-Frame-Options: DENY` + `X-Content-Type-Options: nosniff` + `Permissions-Policy`.
  - `cloudfront-rewrite.js` maps extensionless routes (`/projects`, `/labs/rag`, etc.) to `/index.html` while keeping dotted files (`/assets/*.js`, `/images/*`, `/resume.pdf`) untouched so missing assets serve `/404.html` with HTTP status `404`.
- **Zero Static Keys:** GitHub Actions authenticates exclusively via OIDC (`iam-oidc.tf`) scoped strictly to `bloody14/Portfolio` (`main` / `production`).

## Expected Monthly Cost Assessment (USD, Always Free & Light Traffic Baseline)
- **CloudFront (Free Default Domain):** `$0.00/mo` within AWS Always Free (`1 TB/mo` data transfer out, `10M` HTTP/HTTPS requests/mo, `2M` CloudFront Function invocations/mo). Excess egress starts `~$0.085/GB`.
- **S3 Origin (`< 5 MB` portfolio assets + versioning):** `~$0.00–$0.01/mo` (`$0.023/GB-mo` US East + negligible GET/PUT ops).
- **Route 53 / KMS / WAF:** `$0.00/mo` (omitted when using the default CloudFront URL & AES-256 SSE-S3).
- **Total Expected Baseline:** **`~$0.00–$0.05/mo`** for normal recruiter traffic (Set an AWS Budget alert at `$1` / `$5` before applying).

## Apply & Rollback Commands (Once Authorized)
1. `cd infra/aws`
2. `terraform init`
3. `terraform apply -var="bucket_name=kundan-personal-dev-os-<unique-suffix>"`
4. Configure GitHub `production` Environment & Repository Variables:
   - In GitHub `Settings -> Environments -> production`, restrict deployment branches to `main` only.
   - In `Settings -> Secrets and variables -> Actions -> Variables`:
     - `AWS_DEPLOY_ROLE_ARN` = `output.github_deploy_role_arn`
     - `AWS_S3_BUCKET` = `output.s3_bucket_name`
     - `AWS_CLOUDFRONT_DISTRIBUTION_ID` = `output.cloudfront_distribution_id`
     - `AWS_REGION` = `us-east-1`
     - `AWS_DEPLOY_ENABLED` = `true`
5. **Rollback:** Restore prior versioned S3 objects or re-deploy an earlier tag, then run `aws cloudfront create-invalidation --distribution-id <DIST_ID> --paths "/" "/index.html" "/404.html" "/about/*" "/projects/*" "/resume/*" "/terminal/*" "/labs/*" "/personal/*" "/resume.pdf"`.
