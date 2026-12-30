# AWS Temporary Learning Environment (S3 + CloudFront + Gated Phase 2 Bedrock)

**Role:** Temporary learning sandbox under the active **AWS Free account plan** (`~24 days` remaining from Dec 30, 2026, `~$159.40` credits shown). **Not relied upon as permanent portfolio hosting.**

> Always refer to [AWS_BEDROCK_COST_AND_SECURITY.md](../AWS_BEDROCK_COST_AND_SECURITY.md) before running any AWS or Terraform command.

## 1. Architecture & Safe Defaults (`infra/aws/`)
- **Build command:** `pnpm run build` (`dist/` output with `PORTFOLIO_BASE_PATH=/`).
- **Workflow:** [.github/workflows/deploy-aws.yml](file:///C:/dev/portfolio/.github/workflows/deploy-aws.yml) (untouched, OIDC-only, gated on `main` + `AWS_DEPLOY_ENABLED == 'true'`).
- **Zero-Spend Terraform Defaults:**
  - `enable_assistant_backend = false` (static S3 + CloudFront OAC + GitHub OIDC only; no Lambda ZIP, API Gateway, or Bedrock deployed).
  - `bedrock_live_inference_enabled = false` (zero live model invocation; IAM `bedrock:InvokeModel` policy not attached).
  - `enable_assistant_secrets_manager = false` (avoids `$0.40/secret/mo` recurring charge).

## 2. Free Plan Limits & Expiration Warning
- AWS Free account plans **close automatically after expiration (~24 days)** unless explicitly upgraded to a Paid plan.
- **Do not** host canonical recruiter resume/portfolio links solely on this AWS account unless you intentionally maintain it long term; point recruiters to **Cloudflare Pages** (`.pages.dev`) with **GitHub Pages** as backup.
- Never assume credits cover Amazon Bedrock third-party models without checking **Billing -> Credits -> Applicable Services**.

## 3. Manual Learning Deployment & Teardown Steps
- **Deploy Static Sandbox (Optional):** `cd infra/aws && terraform init && terraform apply -var="bucket_name=<3-42-char-unique-name>"`
- **Verify:** Confirm HTTPS headers (`connect-src 'self'`, `HSTS`, `XFO: DENY`), `/about` HTTP `200`, and missing asset HTTP `404`.
- **Clean Teardown / Rollback Before Expiry:** Empty S3 bucket objects/versions (`aws s3 rm`), run `terraform destroy` inside `infra/aws`, and clear GitHub `AWS_DEPLOY_ENABLED`.
- **Switching Back:** Cloudflare Pages and GitHub Pages remain unaffected and independent because zero AWS SDK or cloud URLs exist in `src/`.
