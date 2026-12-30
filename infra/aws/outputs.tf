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
