# AWS Account Plan, Bedrock Cost & Zero-Spend Risk Review

> **Status:** Task 02.0 Zero-Spend Preparation Only.  
> **Hard Policy:** ₹0 personal cash budget. Do NOT run `terraform apply`, do NOT upgrade the AWS account plan, do NOT invoke `bedrock-runtime`, and do NOT assume promotional credits cover any service without checking your AWS Billing console.

---

## 1. Account Plan, Credits & Expiration Distinctions

| Category | What It Is | Expiration / Lifecycle Behavior | What Must Never Be Assumed |
|---|---|---|---|
| **AWS Free Account Plan** | Newer AWS starter plan tier (`~24 days` remaining as of Dec 30, 2026) | **Closes automatically when expired** unless explicitly upgraded to a Paid plan | Do **NOT** assume S3, CloudFront, or portfolio URLs remain accessible or preserved after the Free plan expires |
| **Free Plan Credits (`~$159.40`)** | Credit balance granted under starter/free plan evaluation | Bound by both **Free plan expiry** (~24 days) AND credit expiration (`July 22, 2027` shown on account) | Do **NOT** assume credits bypass Free-plan service restrictions or survive account closure after day 24 |
| **Promotional Learning Credits** | AWS Educate / workshop / event credits applied to billing SKUs | Subject to specific **Applicable Services** lists and expiration dates | Do **NOT** assume promotional credits cover **Amazon Bedrock** third-party foundation models or AWS Marketplace fees |
| **Paid Account Plan** | Standard pay-as-you-go AWS billing plan (requires explicit upgrade authorization) | Keeps resources live indefinitely across usage tiers; bills card on file for any uncovered SKUs | Upgrading removes automatic Free-plan closure, **creating real ₹0-breach risk** if spend occurs outside Always Free or uncovered Bedrock models |
| **Always Free Usage Allowances** | Ongoing monthly quotas (CloudFront `1 TB/mo` + `10M` reqs + `2M` CF Functions; Lambda `1M` reqs + `400k GB-s`; CloudWatch Logs `5 GB`) | Apply while the AWS account remains open and active | **S3 `5 GB` and API Gateway HTTP API `1M reqs/mo` are NOT Always Free** — they are time-limited 12-month introductory allowances |
| **Amazon Bedrock Inference Charges** | Pay-per-token on-demand compute (`input` + `output` tokens per request) | Billed immediately per `Converse` / `InvokeModel` call; **zero Always Free tier** | **Bedrock inference is NOT free.** Verify exact model SKU coverage in Billing -> Credits before enabling `BEDROCK_LIVE_INFERENCE_ENABLED=true` |

---

## 2. Cost Classification by Resource (`infra/aws/`)

| Resource / Service | Pricing Model | Idle Monthly Cost | Active / Traffic Drivers |
|---|---|---|---|
| **S3 Origin (`aws_s3_bucket.portfolio`)** | Storage (`~$0.023/GB-mo` US East) + GET/PUT ops | **`~$0.00–$0.01/mo`** (`< 5 MB` assets) | Object versions accumulated over deploys |
| **CloudFront (`aws_cloudfront_distribution.portfolio`)** | Egress + requests + CF Functions | **`$0.00/mo`** (within Always Free quotas) | Egress above `1 TB/mo` (`~$0.085/GB`) |
| **API Gateway HTTP API (`enable_assistant_backend = false` by default)** | `$1.00 / million` requests (`us-east-1`, outside 12-mo trial) | **`$0.00/mo`** | High request bursts; mitigated by `rate=2 req/s, burst=5` |
| **AWS Lambda (`256 MB`, Node 22)** | Requests + GB-seconds | **`$0.00/mo`** (within Always Free quotas) | Hanging upstream calls (`timeout = 15s` bounds duration) |
| **CloudWatch Logs (`14-day retention`)** | Ingestion (`~$0.50/GB`) + storage (`~$0.03/GB-mo`) | **`$0.00/mo`** (`5 GB/mo` Always Free) | Excess debug logging; raw query PII is not logged |
| **Amazon Bedrock On-Demand** | Per input + output token | **`$0.00/mo`** while `BEDROCK_LIVE_INFERENCE_ENABLED="false"` | Token length, retries, model choice (verify credit SKU eligibility first) |

---

## 3. Recurring & High-Spend Services Intentionally Excluded

These generate fixed charges even at zero traffic and stay excluded/disabled:
1. **AWS Secrets Manager (`$0.40/secret/mo` + `$0.05/10k` calls):** Disabled (`enable_assistant_secrets_manager = false`). Bedrock uses Lambda IAM SigV4 at `$0/mo`.
2. **Amazon Bedrock Provisioned Throughput:** Hourly commitment (`$1,000s/mo`) — **banned**.
3. **Amazon Bedrock Knowledge Bases / OpenSearch Serverless:** `$175–$700+/mo` minimum OCU floor — **banned**.
4. **NAT Gateway, VPC Endpoints, KMS CMK (`$1/key/mo`), AWS WAF (`$5/ACL/mo`), Route 53 (`$0.50/zone/mo`):** Omitted.

---

## 4. Why Billing Alarms Are NOT Hard Spending Caps

- **CloudWatch Billing Alarms & AWS Budgets** evaluate spend metrics asynchronously **after** usage has already been billed (often hours delayed).
- Only preventive architectural limits (`enable_assistant_backend = false` static default, `bedrock_live_inference_enabled = false`, API throttling `2 req/s`, `BEDROCK_MAX_TOKENS = 450`, and pre-Bedrock Lambda policy screening) stop unwanted token calls before they execute.

---

## 5. Free-Plan Expiration & Resource Cleanup Runbook

- **Before ~24-day Free Plan Expiry:** Do not depend on Free-plan infrastructure for permanent recruiter URLs unless you explicitly choose to upgrade to a Paid plan and accept ongoing S3/API billing rules. Download any logs/outputs needed and run `terraform destroy` inside `infra/aws` (after emptying the S3 bucket) if closing resources cleanly.
- **Instant Bedrock Kill Switch:** Keep `BEDROCK_LIVE_INFERENCE_ENABLED=false` (detaches `bedrock:InvokeModel` IAM permissions so requests route cleanly to local deterministic synthesis at `$0` token spend).
