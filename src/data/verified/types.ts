export type AppId =
  | 'about'
  | 'projects'
  | 'resume'
  | 'terminal'
  | 'backend-studio'
  | 'rag-lab'
  | 'agent-mcp-studio'
  | 'llm-studio'
  | 'personal';

export type RecordStatus = 'draft' | 'pending_verification' | 'verified';

export type ProjectMaturityStage =
  | 'concept'
  | 'in_progress'
  | 'implemented'
  | 'tested'
  | 'deployed'
  | 'verified';

export type IntegrityTier =
  | 'educational_visualization'
  | 'simulated_demonstration'
  | 'working_local_demonstration'
  | 'verified_production_integration';

export interface NamedExternalLink {
  readonly label: string;
  readonly url: string;
}

export interface ProjectDeliverableRow {
  readonly deliverable: string;
  readonly scope: string;
  readonly status: string;
}

export interface ClaimEvidence {
  readonly repositoryUrl?: string;
  readonly commitOrRelease?: string;
  readonly workingDemoUrl?: string;
  readonly testReportRef?: string;
  readonly architectureDocRef?: string;
  readonly screenshotAssets: readonly string[];
  readonly externalLinks?: readonly NamedExternalLink[];
  readonly implementationEvidence: string;
  readonly personalContribution: string;
  readonly lastVerifiedDate: string;
}

export interface VerifiedProjectRecord {
  readonly slug: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly summary: string;
  readonly recordStatus: 'verified';
  readonly maturityStage: ProjectMaturityStage;
  readonly implementationStatusLabel?: string;
  readonly problemStatement?: string;
  readonly engineeringObjective?: string;
  readonly technicalApproach?: string;
  readonly backendArchitecture?: string;
  readonly aiMlArchitecture?: string;
  readonly technologies?: readonly string[];
  readonly completedScope?: readonly string[];
  readonly plannedScope?: readonly string[];
  readonly deliverablesTable?: readonly ProjectDeliverableRow[];
  readonly evidence: ClaimEvidence;
}

export interface OwnerIdentityConfig {
  readonly name: string;
  readonly heroBadge: string;
  readonly roleHeadline: string;
  readonly heroTagline: string;
  readonly introSummary: string;
  readonly educationDegree: string;
  readonly university: string;
  readonly graduationYear: string;
  readonly aboutParagraphs: readonly string[];
}

export interface OwnerContactsConfig {
  readonly name: string;
  readonly email: string;
  readonly githubUrl: string;
  readonly portfolioRepositoryUrl: string;
  readonly linkedinUrl: string;
  readonly sihCertificatesUrl: string;
  readonly assetFlowLiveUrl: string;
  readonly resumePdfUrl: string | null;
  readonly resumeDownloadFilename: string;
}

export interface AchievementEntry {
  readonly id: string;
  readonly title: string;
  readonly organizationOrEvent: string;
  readonly teamName: string;
  readonly distinction: string;
  readonly scopeNote: string;
  readonly links: readonly NamedExternalLink[];
}

export interface CertificateEntry {
  readonly id: string;
  readonly certificateTitle: string;
  readonly issuingOrganization: string;
  readonly issueDate: string;
  readonly description: string;
  readonly certificateUrl: string;
  readonly isConfigurable: boolean;
}

export interface PortfolioFoundationConfig {
  readonly productName: string;
  readonly tagline: string;
  readonly roleFocus: string;
  readonly canonicalOriginNotice: string;
  readonly verifiedProjects: readonly VerifiedProjectRecord[];
}
