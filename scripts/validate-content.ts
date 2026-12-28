import { z } from 'zod';
import { OWNER_CERTIFICATES, OWNER_CONTACTS, PORTFOLIO_FOUNDATION } from '../src/data/verified/shell.ts';
import { sanitizeExternalUrl } from '../src/lib/urlSafety.ts';

const NamedExternalLinkSchema = z
  .object({
    label: z.string().min(1),
    url: z.string().min(1)
  })
  .strict();

const DeliverableRowSchema = z
  .object({
    deliverable: z.string().min(1),
    scope: z.string().min(1),
    status: z.string().min(1)
  })
  .strict();

const ClaimEvidenceSchema = z
  .object({
    repositoryUrl: z.string().optional(),
    commitOrRelease: z.string().optional(),
    workingDemoUrl: z.string().optional(),
    testReportRef: z.string().optional(),
    architectureDocRef: z.string().optional(),
    screenshotAssets: z.array(z.string()).readonly(),
    externalLinks: z.array(NamedExternalLinkSchema).readonly().optional(),
    implementationEvidence: z.string().min(1),
    personalContribution: z.string().min(1),
    lastVerifiedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
  .strict();

const VerifiedProjectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    subtitle: z.string().min(1).optional(),
    summary: z.string().min(1),
    recordStatus: z.literal('verified'),
    maturityStage: z.enum(['concept', 'in_progress', 'implemented', 'tested', 'deployed', 'verified']),
    implementationStatusLabel: z.string().min(1).optional(),
    problemStatement: z.string().min(1).optional(),
    engineeringObjective: z.string().min(1).optional(),
    technicalApproach: z.string().min(1).optional(),
    backendArchitecture: z.string().min(1).optional(),
    aiMlArchitecture: z.string().min(1).optional(),
    technologies: z.array(z.string().min(1)).readonly().optional(),
    completedScope: z.array(z.string().min(1)).readonly().optional(),
    plannedScope: z.array(z.string().min(1)).readonly().optional(),
    deliverablesTable: z.array(DeliverableRowSchema).readonly().optional(),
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
  const urlsToVerify: (string | undefined)[] = [
    proj.evidence.repositoryUrl,
    proj.evidence.workingDemoUrl,
    ...(proj.evidence.externalLinks?.map((item) => item.url) ?? [])
  ];
  for (const maybeUrl of urlsToVerify) {
    if (maybeUrl !== undefined && sanitizeExternalUrl(maybeUrl) === null) {
      throw new Error(`Invalid external URL on verified project ${proj.slug}`);
    }
  }
}

for (const externalUrl of [
  `mailto:${OWNER_CONTACTS.email}`,
  OWNER_CONTACTS.githubUrl,
  OWNER_CONTACTS.linkedinUrl,
  OWNER_CONTACTS.icihFolderUrl,
  OWNER_CONTACTS.assetFlowLiveUrl,
  ...OWNER_CERTIFICATES.map((cert) => cert.certificateUrl)
]) {
  if (sanitizeExternalUrl(externalUrl) === null) {
    throw new Error(`Invalid external URL in verified contacts/certificates: ${externalUrl}`);
  }
}

console.log(`validate-content: OK (${String(parsed.verifiedProjects.length)} verified projects)`);
