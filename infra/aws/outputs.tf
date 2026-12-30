output "s3_bucket_name" {
  description = "Private S3 bucket holding dist/ static portfolio files."
  value       = aws_s3_bucket.portfolio.id
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for cache invalidations."
  value       = aws_cloudfront_distribution.portfolio.id
}

output "cloudfront_domain_name" {
  description = "Default public HTTPS CloudFront domain name."
  value       = aws_cloudfront_distribution.portfolio.domain_name
}

output "cloudfront_url" {
  description = "Public HTTPS entry URL for Personal Developer OS."
  value       = "https://${aws_cloudfront_distribution.portfolio.domain_name}"
}

output "github_deploy_role_arn" {
  description = "IAM OIDC Role ARN to configure as GitHub Actions variable AWS_DEPLOY_ROLE_ARN."
  value       = aws_iam_role.github_deploy.arn
}

output "assistant_api_endpoint" {
  description = "Direct API Gateway HTTP API endpoint (routed privately behind CloudFront /api/assistant when enabled)."
  value       = var.enable_assistant_backend ? aws_apigatewayv2_api.assistant[0].api_endpoint : null
}

output "assistant_lambda_name" {
  description = "Lambda function name handling POST /api/assistant."
  value       = var.enable_assistant_backend ? aws_lambda_function.assistant[0].function_name : null
}

output "assistant_bedrock_live_enabled" {
  description = "Whether live Bedrock invocation is enabled (must remain false until Phase 2)."
  value       = var.bedrock_live_inference_enabled
}
