variable "aws_region" {
  description = "Primary AWS region for the private S3 origin bucket."
  type        = string
  default     = "us-east-1"
}

variable "bucket_name" {
  description = "Globally unique S3 bucket name for Personal Developer OS static assets (3-42 chars so derived IAM roles stay within 64-char limit)."
  type        = string

  validation {
    condition     = length(var.bucket_name) >= 3 && length(var.bucket_name) <= 42 && can(regex("^[a-z0-9][a-z0-9-]*[a-z0-9]$", var.bucket_name))
    error_message = "bucket_name must be 3-42 lowercase alphanumeric/hyphen characters so derived IAM role names fit within AWS 64-char limits."
  }
}

variable "github_repository" {
  description = "GitHub owner/repo allowed to assume the OIDC deployment role."
  type        = string
  default     = "bloody14/Portfolio"
}

variable "github_branch" {
  description = "Protected Git branch permitted for production OIDC trust."
  type        = string
  default     = "main"
}

variable "price_class" {
  description = "CloudFront price class (PriceClass_200 includes US, Europe, India, and Asia PoPs within Always Free limits)."
  type        = string
  default     = "PriceClass_200"
}

variable "create_github_oidc_provider" {
  description = "Set false if token.actions.githubusercontent.com OIDC provider already exists in this AWS account."
  type        = bool
  default     = true
}

variable "existing_github_oidc_provider_arn" {
  description = "Existing IAM OIDC provider ARN when create_github_oidc_provider = false."
  type        = string
  default     = ""

  validation {
    condition     = var.create_github_oidc_provider || length(trimspace(var.existing_github_oidc_provider_arn)) > 0
    error_message = "existing_github_oidc_provider_arn must be non-empty when create_github_oidc_provider is false."
  }
}

variable "enable_assistant_backend" {
  description = "Safe static-only default is false (zero Lambda ZIP / API Gateway / Bedrock required). Set true only when backend/dist/assistant-lambda.zip is built and authorized."
  type        = bool
  default     = false
}

variable "bedrock_live_inference_enabled" {
  description = "CRITICAL COST GATE: Keep false by default. Enables Bedrock Converse invocation and attaches scoped bedrock:InvokeModel IAM permission only when explicitly set to true."
  type        = bool
  default     = false
}

variable "bedrock_model_id" {
  description = "Amazon Bedrock foundation model ID permitted in server-side IAM when bedrock_live_inference_enabled = true (never exposed to browser clients)."
  type        = string
  default     = "amazon.nova-micro-v1:0"
}

variable "bedrock_timeout_ms" {
  description = "Server-side Bedrock request timeout in milliseconds (bounded 1000-15000)."
  type        = number
  default     = 8000
}

variable "bedrock_max_tokens" {
  description = "Hard upper bound on Bedrock output tokens per response to cap token cost."
  type        = number
  default     = 450
}

variable "lambda_zip_path" {
  description = "Path to packaged Lambda zip bundle containing compiled backend/src/assistantHandler.js."
  type        = string
  default     = "../../backend/dist/assistant-lambda.zip"
}

variable "log_retention_days" {
  description = "CloudWatch Logs retention in days for Lambda and API Gateway access logs to limit storage spend."
  type        = number
  default     = 14
}

variable "api_throttling_rate_limit" {
  description = "API Gateway steady-state requests per second across POST /api/assistant."
  type        = number
  default     = 2
}

variable "api_throttling_burst_limit" {
  description = "API Gateway burst concurrency limit across POST /api/assistant."
  type        = number
  default     = 5
}

variable "enable_assistant_secrets_manager" {
  description = "Keep false for IAM-authenticated Bedrock (avoids $0.40/secret/mo recurring charge). Enable only if future third-party API secrets are required."
  type        = bool
  default     = false
}
