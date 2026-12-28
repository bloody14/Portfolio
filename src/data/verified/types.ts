export type AppId =
  | 'about'
  | 'projects'
  | 'resume'
  | 'terminal'
  | 'backend-studio'
  | 'system-design'
  | 'rag-lab'
  | 'agent-mcp-studio'
  | 'llm-studio';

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

export interface ClaimEvidence {
  readonly repositoryUrl?: string;
  readonly commitOrRelease?: string;
  readonly workingDemoUrl?: string;
  readonly testReportRef?: string;
  readonly architectureDocRef?: string;
  readonly screenshotAssets: readonly string[];
  readonly implementationEvidence: string;
  readonly personalContribution: string;
  readonly lastVerifiedDate: string;
}

export interface VerifiedProjectRecord {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly recordStatus: 'verified';
  readonly maturityStage: ProjectMaturityStage;
  readonly evidence: ClaimEvidence;
}

export interface PortfolioFoundationConfig {
  readonly productName: string;
  readonly tagline: string;
  readonly roleFocus: string;
  readonly canonicalOriginNotice: string;
  readonly verifiedProjects: readonly VerifiedProjectRecord[];
}
