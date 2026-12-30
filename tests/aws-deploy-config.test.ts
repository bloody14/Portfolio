import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function loadCloudFrontRewriteHandler(): (event: { request: { uri: string } }) => { uri: string } {
  const fnPath = path.resolve('infra/aws/cloudfront-rewrite.js');
  const code = fs.readFileSync(fnPath, 'utf8');
  const sandbox: Record<string, unknown> = {};
  vm.createContext(sandbox);
  vm.runInContext(`${code}\nthis.__handler = handler;`, sandbox);
  return sandbox['__handler'] as (event: { request: { uri: string } }) => { uri: string };
}

describe('Phase 5 & 6 — AWS CloudFront Route Rewriter & GitHub Actions Security', () => {
  it('rewrites all extensionless SSG routes cleanly and never rewrites missing assets or PDFs', () => {
    const handler = loadCloudFrontRewriteHandler();

    const routeExpectations: ReadonlyArray<readonly [string, string]> = [
      ['/', '/index.html'],
      ['/about', '/about/index.html'],
      ['/projects', '/projects/index.html'],
      ['/projects/', '/projects/index.html'],
      ['/resume', '/resume/index.html'],
      ['/terminal', '/terminal/index.html'],
      ['/labs/backend', '/labs/backend/index.html'],
      ['/labs/rag', '/labs/rag/index.html'],
      ['/labs/agents-mcp', '/labs/agents-mcp/index.html'],
      ['/labs/llm', '/labs/llm/index.html'],
      ['/personal', '/personal/index.html']
    ];
    for (const [inputUri, expectedUri] of routeExpectations) {
      expect(handler({ request: { uri: inputUri } }).uri).toBe(expectedUri);
    }

    const dottedPaths = [
      '/assets/index-DNrv9OPb.js',
      '/assets/missing-chunk.js',
      '/images/projects/assetflow-dashboard.jpg',
      '/images/missing.png',
      '/fonts/plus-jakarta-sans-latin-wght-normal.woff2',
      '/resume.pdf',
      '/404.html'
    ];
    for (const assetUri of dottedPaths) {
      expect(handler({ request: { uri: assetUri } }).uri).toBe(assetUri);
    }
  });

  it('enforces 40-char SHA pinning, minimal permissions, and zero static AWS keys in workflows', () => {
    const ciYaml = fs.readFileSync(path.resolve('.github/workflows/ci.yml'), 'utf8');
    const deployYaml = fs.readFileSync(path.resolve('.github/workflows/deploy-aws.yml'), 'utf8');

    for (const yaml of [ciYaml, deployYaml]) {
      expect(yaml).toContain('permissions: {}');
      expect(yaml).toContain('persist-credentials: false');
      expect(yaml).not.toMatch(/AWS_ACCESS_KEY_ID|AWS_SECRET_ACCESS_KEY|pull_request_target/);
      const usesMatches = [...yaml.matchAll(/uses:\s+([^\s#]+)/g)].map((m) => m[1]!);
      expect(usesMatches.length).toBeGreaterThan(0);
      for (const actionRef of usesMatches) {
        expect(actionRef).toMatch(/^[^@]+@[0-9a-f]{40}$/);
      }
    }
    expect(deployYaml).toContain('id-token: write');
    expect(deployYaml).toContain("github.ref == 'refs/heads/main'");
    expect(deployYaml).toContain("vars.AWS_DEPLOY_ENABLED == 'true'");
    expect(deployYaml).toContain('AWS_DEPLOY_ROLE_ARN');
    expect(deployYaml).toContain('AWS_S3_BUCKET');
    expect(deployYaml).toContain('AWS_CLOUDFRONT_DISTRIBUTION_ID');
    expect(deployYaml).toContain('pnpm run build');
    expect(deployYaml).not.toContain('build:lambda');
    expect(deployYaml).not.toContain('assistant-lambda.zip');
    expect(deployYaml).toContain('max-age=31536000, immutable');
    expect(deployYaml).toContain('max-age=0, must-revalidate');
    expect(deployYaml).not.toMatch(/curl[^\n]*\|\s*head\b/);
  });

  it('enforces S3 OAC isolation, static-only default without Lambda zip, CloudFront /api/* safety, and IAM naming limits', () => {
    const mainTf = fs.readFileSync(path.resolve('infra/aws/main.tf'), 'utf8');
    const iamTf = fs.readFileSync(path.resolve('infra/aws/iam-oidc.tf'), 'utf8');
    const backendTf = fs.readFileSync(path.resolve('infra/aws/assistant-backend.tf'), 'utf8');
    const varsTf = fs.readFileSync(path.resolve('infra/aws/variables.tf'), 'utf8');

    expect(mainTf).toContain('block_public_acls       = true');
    expect(mainTf).toContain('block_public_policy     = true');
    expect(mainTf).toContain('ignore_public_acls      = true');
    expect(mainTf).toContain('restrict_public_buckets = true');
    expect(mainTf).toContain('object_ownership = "BucketOwnerEnforced"');
    expect(mainTf).toContain('AWS:SourceArn');
    expect(mainTf).toMatch(/viewer_protocol_policy\s*=\s*"redirect-to-https"/);
    expect(mainTf).toMatch(/response_code\s*=\s*404/);
    expect(mainTf).toContain('path_pattern               = "/api/*"');
    expect(mainTf).toContain('4135ea2d-6df8-44a3-9df3-4b5a84be39ad');
    expect(mainTf).toContain("connect-src 'self'");
    expect(mainTf).toContain('for_each = var.enable_assistant_backend ? [1] : []');

    expect(iamTf).toContain('cloudfront:CreateInvalidation');
    expect(iamTf).toContain('cloudfront:GetInvalidation');
    expect(iamTf).toContain('cloudfront:GetDistribution');

    // Task 02.0 Zero-spend static-only default & validation gates
    expect(varsTf).toMatch(/variable "enable_assistant_backend"[\s\S]*?default\s*=\s*false/);
    expect(varsTf).toMatch(/variable "bedrock_live_inference_enabled"[\s\S]*?default\s*=\s*false/);
    expect(varsTf).toMatch(/variable "enable_assistant_secrets_manager"[\s\S]*?default\s*=\s*false/);
    expect(varsTf).toContain('length(var.bucket_name) <= 42');
    expect(varsTf).toContain('length(trimspace(var.existing_github_oidc_provider_arn)) > 0');

    // Static-only mode does not require Lambda ZIP on disk
    expect(fs.existsSync(path.resolve('backend/dist/assistant-lambda.zip'))).toBe(false);
    expect(backendTf).toContain('count = var.enable_assistant_backend ? 1 : 0');
    expect(backendTf).toContain('BEDROCK_LIVE_INFERENCE_ENABLED = var.bedrock_live_inference_enabled ? "true" : "false"');
    expect(backendTf).toContain('count = var.enable_assistant_backend && var.bedrock_live_inference_enabled ? 1 : 0');
    expect(backendTf).toContain('bedrock:InvokeModel');
    expect(backendTf).toContain('POST /api/assistant');
    expect(backendTf).toContain('route_key = "$default"');
    expect(backendTf).toContain('retention_in_days = var.log_retention_days');
  });
});
