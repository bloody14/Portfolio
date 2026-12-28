import { z } from 'zod';
import { PORTFOLIO_FOUNDATION } from '../src/data/verified/shell.ts';
import { sanitizeExternalUrl } from '../src/lib/urlSafety.ts';

const ClaimEvidenceSchema = z
  .object({
    repositoryUrl: z.string().optional(),
    commitOrRelease: z.string().optional(),
    workingDemoUrl: z.string().optional(),
    testReportRef: z.string().optional(),
    architectureDocRef: z.string().optional(),
    screenshotAssets: z.array(z.string()).readonly(),
    implementationEvidence: z.string().min(1),
    personalContribution: z.string().min(1),
    lastVerifiedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
  .strict();

const VerifiedProjectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    summary: z.string().min(1),
    recordStatus: z.literal('verified'),
    maturityStage: z.enum(['concept', 'in_progress', 'implemented', 'tested', 'deployed', 'verified']),
    evidence: ClaimEvidenceSchema
  })
  .strict();

const FoundationSchema = z
  .object({
    productName: z.string().min(1),
    tagline: z.string().min(1),
    roleFocus: z.string().min(1),
    canonicalOriginNotice: z.string().min(1),
    verifiedProjects: z.array(VerifiedProjectSchema).readonly()
  })
  .strict();

const parsed = FoundationSchema.parse(PORTFOLIO_FOUNDATION);
for (const proj of parsed.verifiedProjects) {
  for (const maybeUrl of [proj.evidence.repositoryUrl, proj.evidence.workingDemoUrl]) {
    if (maybeUrl !== undefined && sanitizeExternalUrl(maybeUrl) === null) {
      throw new Error(`Invalid external URL on verified project ${proj.slug}`);
    }
  }
}

console.log(`validate-content: OK (${String(parsed.verifiedProjects.length)} verified projects)`);
