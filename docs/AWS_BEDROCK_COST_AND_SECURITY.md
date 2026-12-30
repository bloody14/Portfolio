# AWS Architecture, Bedrock Cost & Zero-Spend Risk Review

> **Status:** Phase 1 Zero-Spend Preparation Only.  
> **Hard Policy:** ₹0 personal cash budget. Do NOT run `terraform apply`, do NOT invoke `bedrock-runtime`, and do NOT assume promotional credits cover any service without checking your actual AWS Billing console.

---

## 1. Cost Classification by Resource

| Resource / Service | Pricing Model | Idle Monthly Cost | Active / Traffic Drivers |
|---|---|---|---|
| **S3 Origin (`aws_s3_bucket.portfolio`)** | Per GB-month stored (`~$0.023/GB` US East) + GET/PUT requests | **`~$0.00–$0.01/mo`** (`< 5 MB` static bundle) | Versioning objects after many deploys (configure lifecycle cleanup later if needed) |
| **CloudFront (`aws_cloudfront_distribution.portfolio`)** | Egress + HTTP/HTTPS requests + CloudFront Functions | **`$0.00/mo`** (Always Free: `1 TB/mo` egress, `10M` requests, `2M` CF Function invocations) | Traffic exceeding Always Free (`~$0.085/GB` US/EU) or DDoS spike without rate guards |
| **API Gateway HTTP API (`POST /api/assistant`)** | `$1.00 / million` requests (`us-east-1`, after 12-month new-account free tier) | **`$0.00/mo`** | High request volume; capped cleanly by API throttling (`rate=2 req/s, burst=5`) |
| **AWS Lambda (`256 MB`, Node 22)** | Requests + GB-seconds compute | **`$0.00/mo`** (Always Free: `1M` reqs + `400,000 GB-sec/mo`) | Sustained high concurrency or long hanging timeouts (`timeout = 15s` bounds duration) |
| **Amazon CloudWatch Logs (`14-day retention`)** | Ingestion (`~$0.50/GB`) + storage (`~$0.03/GB-mo`) | **`$0.00/mo`** (`5 GB/mo` Always Free ingestion/storage) | Verbose debug logging (handler logs zero raw prompt/body PII; retention capped at 14 days) |
| **Amazon Bedrock (`Converse` / `InvokeModel` On-Demand)** | **Per input token + per output token** | **`$0.00/mo`** ONLY while `BEDROCK_LIVE_INFERENCE_ENABLED = "false"` | **Directly billed per call** — longer prompts, session history, retries, and verbose outputs increase token cost |

---

## 2. Recurring & High-Spend Services Intentionally Excluded

These services generate **fixed hourly/monthly charges even with zero visitors** and are banned or disabled by default in Phase 1:

1. **AWS Secrets Manager (`$0.40 / secret / month` + `$0.05 / 10k API calls`):**
   - Disabled (`enable_assistant_secrets_manager = false`).
   - Amazon Bedrock authenticates via the Lambda **IAM Execution Role (SigV4)** cleanly at **$0.00/mo** without Secrets Manager.
2. **Amazon Bedrock Provisioned Throughput:** Hourly commitment costing hundreds to thousands of dollars per month — **banned**.
3. **Amazon Bedrock Knowledge Bases / OpenSearch Serverless:** Minimum OCU floor typically **`$175–$700+/mo`** — **banned**. Retrieval stays in zero-cost Lambda memory over our tiny 15-doc static KB.
4. **NAT Gateway (`~$32+/mo` + data), VPC Endpoints, KMS Customer-Managed Keys (`$1/key/mo`), AWS WAF (`$5/ACL/mo` + rule fees), Route 53 Hosted Zone (`$0.50/mo`):** Omitted cleanly.

---

## 3. Promotional Credits Reality Check (`~$160`, Exp. 22 January 2027)

Do **not** treat a promotional credit balance as guaranteed zero billing:

1. **Account-Specific Service Eligibility:** Many AWS promotional credits exclude **AWS Marketplace subscriptions** and certain **third-party Bedrock foundation models** (e.g., Anthropic, Mistral, Cohere, Meta) or apply only to specific AWS-native services. Verify exact eligible SKUs in **AWS Billing and Cost Management -> Credits** before enabling ANY live inference.
2. **Automatic Card Fallback:** The moment promotional credits are exhausted, excluded for a SKU, or expire on **22 January 2027**, charges immediately bill to the payment method on file.
3. **Cross-Region vs Single-Region Transfers:** Keep S3, API Gateway, Lambda, and Bedrock in the **same AWS Region** (`us-east-1`) to avoid inter-region data transfer fees.

---

## 4. How Amazon Bedrock Token Usage Is Billed

In on-demand mode, every `ConverseCommand` call bills separately for:
- **Input tokens:** System instructions (`BEDROCK_SYSTEM_PROMPT`) + server `<retrieved_context>` (`top 3` docs) + `<untrusted_session_history>` (bounded to max `6` turns x `400` chars) + `<user_query>` (`<= 320` chars).
- **Output tokens:** Model JSON response (`temperature = 0.1`, capped strictly by `BEDROCK_MAX_TOKENS = 450`).
- **Retries consume extra tokens:** `bedrockProvider.ts` restricts retries to at most `1` on transient throttling/503 errors, never retries timeouts or auth errors, and short-circuits empty/prompt-injection/private-probe queries on Lambda **before** calling Bedrock (`$0` tokens spent on spam/attacks!).

---

## 5. Why Billing Alarms Are NOT Hard Spending Caps

- **CloudWatch Billing Alarms & AWS Budgets** evaluate billing metrics **asynchronously after consumption occurs** (delays of several hours are common).
- **Even automated SNS -> Lambda shutoff scripts** react *after* charges have been recorded.
- **Real preventive controls already built into this stack:**
  1. `BEDROCK_LIVE_INFERENCE_ENABLED = "false"` default (IAM `bedrock:InvokeModel` policy is **not even attached** when `false`).
  2. API Gateway HTTP API stage throttling (`api_throttling_rate_limit = 2 req/s`, `api_throttling_burst_limit = 5`).
  3. Hard code bounds: `MAX_ASSISTANT_QUERY_CHARS = 320`, `MAX_SESSION_HISTORY_MESSAGES = 6`, `BEDROCK_MAX_TOKENS = 450`, `BEDROCK_TIMEOUT_MS = 8000`.

---

## 6. Safe Disable & Resource Deletion Runbook

- **Instant Inference Kill Switch (Phase 2+):**
  Set Lambda environment variable `BEDROCK_LIVE_INFERENCE_ENABLED=false` (or run Terraform with `-var="bedrock_live_inference_enabled=false"`), which detaches `bedrock:InvokeModel` IAM permissions and routes valid requests cleanly to the local deterministic engine at `$0` Bedrock cost.
- **Pause Public API Traffic Without Deleting Frontend:**
  Set API Gateway route throttling to `0` or `-var="enable_assistant_backend=false"`.
- **Full Cleanup:**
  Empty the versioned S3 bucket (`aws s3 rm` + version deletion if versioning enabled) and run `terraform destroy` inside `infra/aws` to remove S3, CloudFront, API Gateway, Lambda, IAM roles, and CloudWatch log groups cleanly.
