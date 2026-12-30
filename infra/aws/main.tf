# Private S3 Origin (Block Public Access Enabled, Zero Public ACLs/Policies, OAC-Only)
resource "aws_s3_bucket" "portfolio" {
  bucket = var.bucket_name
}

resource "aws_s3_bucket_public_access_block" "portfolio" {
  bucket                  = aws_s3_bucket.portfolio.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_cloudfront_origin_access_control" "s3_oac" {
  name                              = "${var.bucket_name}-oac"
  description                       = "SigV4 OAC for private Personal Developer OS S3 origin"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_iam_policy_document" "s3_cloudfront_read" {
  statement {
    sid     = "AllowCloudFrontServicePrincipalGetObjectOnly"
    effect  = "Allow"
    actions = ["s3:GetObject"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    resources = ["${aws_s3_bucket.portfolio.arn}/*"]

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.portfolio.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "portfolio" {
  bucket = aws_s3_bucket.portfolio.id
  policy = data.aws_iam_policy_document.s3_cloudfront_read.json

  depends_on = [aws_s3_bucket_public_access_block.portfolio]
}

resource "aws_cloudfront_function" "ssg_clean_routes" {
  name    = "${var.bucket_name}-ssg-routes"
  runtime = "cloudfront-js-2.0"
  comment = "Rewrite extensionless SSG routes to /index.html without touching dotted assets"
  publish = true
  code    = file("${path.module}/cloudfront-rewrite.js")
}

resource "aws_cloudfront_cache_policy" "html_must_revalidate" {
  name        = "${var.bucket_name}-html-revalidate"
  comment     = "Respect origin Cache-Control: public, max-age=0, must-revalidate for HTML and temporary resume PDF"
  min_ttl     = 0
  default_ttl = 0
  max_ttl     = 31536000

  parameters_in_cache_key_and_forwarded_to_origin {
    enable_accept_encoding_brotli = true
    enable_accept_encoding_gzip   = true

    cookies_config {
      cookie_behavior = "none"
    }
    headers_config {
      header_behavior = "none"
    }
    query_strings_config {
      query_string_behavior = "none"
    }
  }
}

resource "aws_cloudfront_response_headers_policy" "security" {
  name    = "${var.bucket_name}-security-headers"
  comment = "Strict CSP, HSTS, COOP, CORP, XFO, nosniff headers synced with docs/SECURITY_ARCHITECTURE.md"

  security_headers_config {
    content_security_policy {
      content_security_policy = "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src https://open.spotify.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"
      override                = true
    }

    content_type_options {
      override = true
    }

    frame_options {
      frame_option = "DENY"
      override     = true
    }

    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }

    strict_transport_security {
      access_control_max_age_sec = 31536000
      override                   = true
    }
  }

  custom_headers_config {
    items {
      header   = "Cross-Origin-Opener-Policy"
      value    = "same-origin"
      override = true
    }
    items {
      header   = "Cross-Origin-Resource-Policy"
      value    = "same-origin"
      override = true
    }
    items {
      header   = "Permissions-Policy"
      value    = "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()"
      override = true
    }
  }
}

locals {
  s3_origin_id  = "s3-private-rest-origin"
  api_origin_id = "api-gateway-assistant-origin"
  # AWS Managed CachingOptimized policy
  managed_caching_optimized_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"
  # AWS Managed CachingDisabled policy (required for /api/*)
  managed_caching_disabled_id = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
  # AWS Managed AllViewerExceptHostHeader origin request policy for API Gateway
  managed_all_viewer_except_host_id = "b689b0a8-53d0-40ab-baf2-68738e29669b"
}

resource "aws_cloudfront_distribution" "portfolio" {
  enabled             = true
  is_ipv6_enabled     = true
  comment             = "Personal Developer OS (S3 REST + OAC, default CloudFront HTTPS URL)"
  default_root_object = "index.html"
  price_class         = var.price_class
  http_version        = "http2and3"

  origin {
    domain_name              = aws_s3_bucket.portfolio.bucket_regional_domain_name
    origin_id                = local.s3_origin_id
    origin_access_control_id = aws_cloudfront_origin_access_control.s3_oac.id
  }

  dynamic "origin" {
    for_each = var.enable_assistant_backend ? [1] : []
    content {
      domain_name = replace(aws_apigatewayv2_api.assistant[0].api_endpoint, "https://", "")
      origin_id   = local.api_origin_id

      custom_origin_config {
        http_port              = 80
        https_port             = 443
        origin_protocol_policy = "https-only"
        origin_ssl_protocols   = ["TLSv1.2"]
      }
    }
  }

  # Same-origin API Gateway backend (/api/*) with caching strictly disabled
  dynamic "ordered_cache_behavior" {
    for_each = var.enable_assistant_backend ? [1] : []
    content {
      path_pattern               = "/api/*"
      allowed_methods            = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
      cached_methods             = ["GET", "HEAD"]
      target_origin_id           = local.api_origin_id
      viewer_protocol_policy     = "redirect-to-https"
      compress                   = true
      cache_policy_id            = local.managed_caching_disabled_id
      origin_request_policy_id   = local.managed_all_viewer_except_host_id
      response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id
    }
  }

  # Hashed immutable JS/CSS bundles under /assets/*
  ordered_cache_behavior {
    path_pattern               = "/assets/*"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    target_origin_id           = local.s3_origin_id
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = true
    cache_policy_id            = local.managed_caching_optimized_id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id
  }

  # Default SSG HTML routes, /resume.pdf, images, fonts
  default_cache_behavior {
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    target_origin_id           = local.s3_origin_id
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = true
    cache_policy_id            = aws_cloudfront_cache_policy.html_must_revalidate.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.security.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.ssg_clean_routes.arn
    }
  }

  # Private S3 returns 403 for missing keys without s3:ListBucket; map 403 & 404 -> /404.html with HTTP 404.
  # API Gateway (/api/*) attaches a $default catch-all Lambda route that returns JSON 400/405 (never 403/404) so API JSON errors are never rewritten into /404.html.
  custom_error_response {
    error_code            = 403
    response_page_path    = "/404.html"
    response_code         = 404
    error_caching_min_ttl = 60
  }

  custom_error_response {
    error_code            = 404
    response_page_path    = "/404.html"
    response_code         = 404
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}
