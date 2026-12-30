# AI Portfolio Assistant Backend Blueprint (Lambda + API Gateway HTTP API + Least-Privilege IAM)
# ZERO-SPEND DEFAULT: BEDROCK_LIVE_INFERENCE_ENABLED = "false" and enable_assistant_secrets_manager = false.
# Do NOT run terraform apply or invoke paid models without explicit owner approval.

resource "aws_cloudwatch_log_group" "assistant_lambda" {
  count = var.enable_assistant_backend ? 1 : 0

  name              = "/aws/lambda/${var.bucket_name}-assistant"
  retention_in_days = var.log_retention_days
}

resource "aws_cloudwatch_log_group" "assistant_api" {
  count = var.enable_assistant_backend ? 1 : 0

  name              = "/aws/apigateway/${var.bucket_name}-assistant"
  retention_in_days = var.log_retention_days
}

data "aws_iam_policy_document" "assistant_lambda_assume" {
  statement {
    sid     = "AllowLambdaServiceAssumeRole"
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "assistant_lambda" {
  count = var.enable_assistant_backend ? 1 : 0

  name               = "${var.bucket_name}-assistant-lambda-role"
  assume_role_policy = data.aws_iam_policy_document.assistant_lambda_assume.json
}

data "aws_iam_policy_document" "assistant_lambda_logs" {
  count = var.enable_assistant_backend ? 1 : 0

  statement {
    sid    = "AllowScopedCloudWatchLogsWrite"
    effect = "Allow"
    actions = [
      "logs:CreateLogStream",
      "logs:PutLogEvents"
    ]
    resources = ["${aws_cloudwatch_log_group.assistant_lambda[0].arn}:*"]
  }
}

resource "aws_iam_role_policy" "assistant_lambda_logs" {
  count = var.enable_assistant_backend ? 1 : 0

  name   = "${var.bucket_name}-assistant-logs-policy"
  role   = aws_iam_role.assistant_lambda[0].id
  policy = data.aws_iam_policy_document.assistant_lambda_logs[0].json
}

# Least-privilege Bedrock IAM: attached ONLY when bedrock_live_inference_enabled = true
# AWS Bedrock Converse authorizes against bedrock:InvokeModel scoped to a single model ARN.
data "aws_iam_policy_document" "assistant_lambda_bedrock" {
  count = var.enable_assistant_backend && var.bedrock_live_inference_enabled ? 1 : 0

  statement {
    sid       = "AllowScopedBedrockModelInvokeOnly"
    effect    = "Allow"
    actions   = ["bedrock:InvokeModel"]
    resources = ["arn:aws:bedrock:${var.aws_region}::foundation-model/${var.bedrock_model_id}"]
  }
}

resource "aws_iam_role_policy" "assistant_lambda_bedrock" {
  count = var.enable_assistant_backend && var.bedrock_live_inference_enabled ? 1 : 0

  name   = "${var.bucket_name}-assistant-bedrock-policy"
  role   = aws_iam_role.assistant_lambda[0].id
  policy = data.aws_iam_policy_document.assistant_lambda_bedrock[0].json
}

# Optional Secrets Manager design pattern (default false: IAM auth avoids $0.40/secret/mo)
resource "aws_secretsmanager_secret" "assistant_optional_external" {
  count = var.enable_assistant_backend && var.enable_assistant_secrets_manager ? 1 : 0

  name                    = "${var.bucket_name}/assistant-external-provider"
  description             = "Optional external LLM key slot (unused for IAM-authenticated Amazon Bedrock)"
  recovery_window_in_days = 0
}

data "aws_iam_policy_document" "assistant_lambda_secrets" {
  count = var.enable_assistant_backend && var.enable_assistant_secrets_manager ? 1 : 0

  statement {
    sid       = "AllowReadSingleAssistantSecret"
    effect    = "Allow"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [aws_secretsmanager_secret.assistant_optional_external[0].arn]
  }
}

resource "aws_iam_role_policy" "assistant_lambda_secrets" {
  count = var.enable_assistant_backend && var.enable_assistant_secrets_manager ? 1 : 0

  name   = "${var.bucket_name}-assistant-secrets-policy"
  role   = aws_iam_role.assistant_lambda[0].id
  policy = data.aws_iam_policy_document.assistant_lambda_secrets[0].json
}

resource "aws_lambda_function" "assistant" {
  count = var.enable_assistant_backend ? 1 : 0

  function_name    = "${var.bucket_name}-assistant"
  description      = "Zero-trust Personal Developer OS AI Assistant (Server RAG + Bedrock adapter)"
  role             = aws_iam_role.assistant_lambda[0].arn
  runtime          = "nodejs22.x"
  handler          = "assistantHandler.handler"
  filename         = var.lambda_zip_path
  source_code_hash = fileexists(var.lambda_zip_path) ? filebase64sha256(var.lambda_zip_path) : null
  memory_size      = 256
  timeout          = 15

  environment {
    variables = {
      BEDROCK_LIVE_INFERENCE_ENABLED = var.bedrock_live_inference_enabled ? "true" : "false"
      BEDROCK_REGION                 = var.aws_region
      BEDROCK_MODEL_ID               = var.bedrock_model_id
      BEDROCK_TIMEOUT_MS             = tostring(var.bedrock_timeout_ms)
      BEDROCK_MAX_TOKENS             = tostring(var.bedrock_max_tokens)
    }
  }

  depends_on = [
    aws_cloudwatch_log_group.assistant_lambda,
    aws_iam_role_policy.assistant_lambda_logs
  ]
}

resource "aws_apigatewayv2_api" "assistant" {
  count = var.enable_assistant_backend ? 1 : 0

  name          = "${var.bucket_name}-assistant-http-api"
  protocol_type = "HTTP"
  description   = "Same-origin /api/assistant backend for Personal Developer OS"
}

resource "aws_apigatewayv2_integration" "assistant" {
  count = var.enable_assistant_backend ? 1 : 0

  api_id                 = aws_apigatewayv2_api.assistant[0].id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.assistant[0].invoke_arn
  payload_format_version = "2.0"
  timeout_milliseconds   = 15000
}

resource "aws_apigatewayv2_route" "post_assistant" {
  count = var.enable_assistant_backend ? 1 : 0

  api_id    = aws_apigatewayv2_api.assistant[0].id
  route_key = "POST /api/assistant"
  target    = "integrations/${aws_apigatewayv2_integration.assistant[0].id}"
}

# Catch-all route ensures wrong methods (e.g. GET /api/assistant) or unknown /api/* paths
# return JSON 400/405 from Lambda rather than API Gateway 404 (which CloudFront custom_error_response would rewrite to /404.html).
resource "aws_apigatewayv2_route" "assistant_fallback" {
  count = var.enable_assistant_backend ? 1 : 0

  api_id    = aws_apigatewayv2_api.assistant[0].id
  route_key = "$default"
  target    = "integrations/${aws_apigatewayv2_integration.assistant[0].id}"
}

resource "aws_apigatewayv2_stage" "default" {
  count = var.enable_assistant_backend ? 1 : 0

  api_id      = aws_apigatewayv2_api.assistant[0].id
  name        = "$default"
  auto_deploy = true

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.assistant_api[0].arn
    format = jsonencode({
      requestId    = "$context.requestId"
      httpMethod   = "$context.httpMethod"
      routeKey     = "$context.routeKey"
      status       = "$context.status"
      responseTime = "$context.responseLatency"
    })
  }

  default_route_settings {
    throttling_rate_limit  = var.api_throttling_rate_limit
    throttling_burst_limit = var.api_throttling_burst_limit
  }
}

resource "aws_lambda_permission" "allow_apigw" {
  count = var.enable_assistant_backend ? 1 : 0

  statement_id  = "AllowExecutionFromApiGatewayHttpApi"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.assistant[0].function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.assistant[0].execution_arn}/*/*"
}
