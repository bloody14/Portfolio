import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { DRAFT_PROJECT_CASE_STUDIES } from '../src/data/verified/candidateCaseStudies.ts';
import { EDITABLE_OWNER_CONTENT } from '../src/data/verified/ownerContent.ts';
import { OWNER_GALLERY_ITEMS, SPOTIFY_PLAYLIST_CONFIG } from '../src/data/verified/profile.ts';
import { OWNER_ACHIEVEMENTS, OWNER_CONTACTS, PORTFOLIO_FOUNDATION } from '../src/data/verified/shell.ts';
import { resolveSpotifyPlaylistPair, sanitizeExternalUrl, sanitizeLocalPdfPath } from '../src/lib/urlSafety.ts';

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

const DraftCaseStudySchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    projectName: z.string().min(1),
    subtitle: z.string().min(1),
    currentDevelopmentStatus: z.enum(['verified', 'prototype', 'in_progress', 'planned']),
    statusSummaryBadge: z.string().min(1),
    problemStatement: z.string().min(1),
    objective: z.string().min(1),
    actualRoleAndContribution: z.string().min(1),
    architecture: z
      .object({
        summary: z.string().min(1),
        backend: z.string().min(1),
        frontendOrClient: z.string().min(1)
      })
      .strict(),
    technologyStack: z
      .object({
        confirmedOrStated: z.array(z.string().min(1)).readonly(),
        pendingVerificationNote: z.string().min(1)
      })
      .strict(),
    implementedFeatures: z
      .object({
        verifiedNow: z.array(z.string().min(1)).readonly(),
        unverifiedOrPlanned: z.array(z.string().min(1)).readonly()
      })
      .strict(),
    aiMlMethodology: z.string().min(1),
    evaluationAndMeasurableResults: z
      .object({
        status: z.enum(['verified', 'pending']),
        summary: z.string().min(1)
      })
      .strict(),
    repositoryUrl: z.string().nullable(),
    demoUrl: z.string().nullable(),
    evidenceAndScreenshots: ClaimEvidenceSchema,
    deliverablesTable: z.array(DeliverableRowSchema).readonly().optional(),
    pendingVerificationItems: z.array(z.string().min(1)).readonly()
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

const parsedDrafts = z.array(DraftCaseStudySchema).readonly().parse(DRAFT_PROJECT_CASE_STUDIES);
for (const draft of parsedDrafts) {
  const draftUrls: (string | null | undefined)[] = [
    draft.repositoryUrl,
    draft.demoUrl,
    draft.evidenceAndScreenshots.repositoryUrl,
    draft.evidenceAndScreenshots.workingDemoUrl,
    ...(draft.evidenceAndScreenshots.externalLinks?.map((item) => item.url) ?? [])
  ];
  for (const maybeUrl of draftUrls) {
    if (maybeUrl !== null && maybeUrl !== undefined && sanitizeExternalUrl(maybeUrl) === null) {
      throw new Error(`Invalid external URL on draft case study ${draft.slug}`);
    }
  }
}

if (
  EDITABLE_OWNER_CONTENT.skills.frontendTechnologies.pendingConfirmationNotes.trim().length === 0 ||
  EDITABLE_OWNER_CONTENT.professionalHeadline.value.trim().length === 0
) {
  throw new Error('Editable owner content schema must define headline and pending confirmation notes');
}

for (const externalUrl of [
  `mailto:${OWNER_CONTACTS.email}`,
  OWNER_CONTACTS.githubUrl,
  OWNER_CONTACTS.portfolioRepositoryUrl,
  OWNER_CONTACTS.linkedinUrl,
  OWNER_CONTACTS.sihCertificatesUrl,
  OWNER_CONTACTS.assetFlowLiveUrl,
  ...OWNER_ACHIEVEMENTS.flatMap((ach) => ach.links.map((item) => item.url))
]) {
  if (sanitizeExternalUrl(externalUrl) === null) {
    throw new Error(`Invalid external URL in verified contacts/certificates: ${externalUrl}`);
  }
}

if (OWNER_CONTACTS.resumePdfUrl !== null) {
  const isSafeLocalPdf = sanitizeLocalPdfPath(OWNER_CONTACTS.resumePdfUrl) !== null;
  const isSafeExternal = sanitizeExternalUrl(OWNER_CONTACTS.resumePdfUrl) !== null;
  if (!isSafeLocalPdf && !isSafeExternal) {
    throw new Error(`Invalid resumePdfUrl path: ${OWNER_CONTACTS.resumePdfUrl}`);
  }
}

if (
  SPOTIFY_PLAYLIST_CONFIG.playlistUrl !== null &&
  resolveSpotifyPlaylistPair(SPOTIFY_PLAYLIST_CONFIG.playlistUrl) === null
) {
  throw new Error(`Invalid SPOTIFY_PLAYLIST_CONFIG.playlistUrl: ${SPOTIFY_PLAYLIST_CONFIG.playlistUrl}`);
}

for (const trackUrl of SPOTIFY_PLAYLIST_CONFIG.featuredTrackUrls) {
  if (resolveSpotifyPlaylistPair(trackUrl) === null) {
    throw new Error(`Invalid featured Spotify track URL: ${trackUrl}`);
  }
}

if (OWNER_GALLERY_ITEMS.length === 0) {
  throw new Error('Gallery items unexpectedly empty');
}

const publicRoot = path.resolve('public');
const requiredLocalAssets: string[] = [
  ...OWNER_GALLERY_ITEMS.map((item) => item.src),
  ...parsedDrafts.flatMap((study) => study.evidenceAndScreenshots.screenshotAssets),
  ...parsed.verifiedProjects.flatMap((proj) => proj.evidence.screenshotAssets)
];
if (OWNER_CONTACTS.resumePdfUrl !== null && OWNER_CONTACTS.resumePdfUrl.startsWith('/')) {
  requiredLocalAssets.push(OWNER_CONTACTS.resumePdfUrl);
}
for (const assetRel of requiredLocalAssets) {
  if (!assetRel.startsWith('/')) {
    continue;
  }
  const diskPath = path.join(publicRoot, assetRel.slice(1));
  if (!fs.existsSync(diskPath)) {
    throw new Error(`Missing public asset referenced in verified data: ${assetRel} (${diskPath})`);
  }
}

console.log(
  `validate-content: OK (${String(parsed.verifiedProjects.length)} verified projects, ${String(parsedDrafts.length)} draft case studies)`
);
