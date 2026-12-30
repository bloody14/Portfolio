variable "aws_region" {
  description = "Primary AWS region for the private S3 origin bucket."
  type        = string
  default     = "us-east-1"
}

variable "bucket_name" {
  description = "Globally unique S3 bucket name for Personal Developer OS static assets."
  type        = string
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
}
