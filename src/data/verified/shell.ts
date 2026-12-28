import type {
  AchievementEntry,
  OwnerContactsConfig,
  OwnerIdentityConfig,
  PortfolioFoundationConfig
} from './types.ts';

export const OWNER_IDENTITY: OwnerIdentityConfig = {
  name: 'Kundan Kumar',
  heroBadge: 'AI ENGINEER | BACKEND ENGINEER',
  roleHeadline: 'AI Engineer | Backend Engineer',
  heroTagline: 'Building intelligent systems. Engineering scalable backends. Turning AI into real-world applications.',
  introSummary: 'Building intelligent systems, scalable backend architectures, and production-oriented AI applications.',
  educationDegree: 'B.Tech Computer Science Engineering',
  university: 'NIMS University, Jaipur',
  graduationYear: '2027',
  aboutParagraphs: [
    "I'm a Computer Science Engineering student at NIMS University, Jaipur, graduating in 2027, focused on building intelligent, scalable, and production-oriented software systems.",
    'My primary engineering interests lie at the intersection of Backend Engineering, Artificial Intelligence, Generative AI, Deep Learning, and Agentic AI Systems.',
    'I enjoy solving engineering problems that require more than writing code — designing backend architectures, developing reliable APIs, building intelligent workflows, integrating large language models, experimenting with deep learning architectures, and transforming AI capabilities into practical applications.',
    'My technical interests include backend system design, secure API development, machine learning, neural networks, transformer architectures, RAG pipelines, AI agents, model inference, fine-tuning, and production-oriented AI infrastructure.',
    'I believe intelligent systems should not only produce impressive outputs but also be reliable, secure, explainable, maintainable, and scalable.',
    'Currently focused on becoming an AI Engineer with strong backend and software engineering foundations.'
  ]
};

/**
 * Editable Contact & Resume Readiness Configuration (Task 01.8).
 *
 * TEMPORARY RESUME NOTICE:
 * - `resumePdfUrl` currently points to `/resume.pdf` (`public/resume.pdf`), which holds the owner's
 *   earlier resume integrated strictly as a TEMPORARY downloadable version.
 * - Kundan Kumar plans to revise this PDF later to align with AI/ML & Backend Engineering positioning.
 * - To replace it later without modifying application code, overwrite `public/resume.pdf` in-place
 *   (or set `resumePdfUrl: null` to hide the download CTA again).
 */
export const OWNER_CONTACTS: OwnerContactsConfig = {
  name: 'Kundan Kumar',
  email: 'SINGHKUNDAN620519@GMAIL.COM',
  githubUrl: 'https://github.com/bloody14',
  portfolioRepositoryUrl: 'https://github.com/bloody14/Portfolio',
  linkedinUrl: 'https://www.linkedin.com/in/kundan-kumar-95b72824a',
  sihCertificatesUrl: 'https://drive.google.com/drive/folders/1sr5rDe8BDcGBxTYizQq37j2uTYbi5vDx?usp=sharing',
  assetFlowLiveUrl: 'https://assetflow-ai-web.onrender.com',
  resumePdfUrl: '/resume.pdf',
  resumeDownloadFilename: 'Kundan_Kumar_Resume.pdf'
};

export const OWNER_ACHIEVEMENTS: readonly AchievementEntry[] = [
  {
    id: 'sih-2026-nexroute',
    title: 'Smart India Hackathon — Internal Round Selection & National Nomination (Team NEXROUTE)',
    organizationOrEvent: 'Smart India Hackathon (SIH)',
    teamName: 'Team NEXROUTE',
    distinction:
      'Second Place in the internal round and national nomination (Participation Certificate & Nomination Certificate enclosed in SIH Certificates folder)',
    scopeNote:
      'Includes two official SIH certificates inside the linked Drive folder: the Participation Certificate and the Nomination Certificate. Must NOT be represented as a national-level final winner or national finalist.',
    links: [
      {
        label: 'SIH Certificates (Participation & Nomination)',
        url: 'https://drive.google.com/drive/folders/1sr5rDe8BDcGBxTYizQq37j2uTYbi5vDx?usp=sharing'
      },
      { label: 'NexRoute GitHub Repository', url: 'https://github.com/bloody14/NexRoute' },
      {
        label: 'SIH_Research_Evidence (Google Drive)',
        url: 'https://drive.google.com/drive/folders/15GSOeQ_JV-SYNOcVZzEQsxMlS06pOkas'
      }
    ]
  }
];

/**
 * Task 01.7 Content Integrity Invariant:
 * `verifiedProjects` MUST remain `[]` until each project passes repository/codebase inspection,
 * claim-evidence verification, measurable evaluation checks, and explicit owner sign-off.
 * Unverified/in-progress/prototype studies live in `src/data/drafts/projectCaseStudies.ts`.
 */
export const PORTFOLIO_FOUNDATION: PortfolioFoundationConfig = {
  productName: 'Personal Developer OS',
  tagline: 'Build. Explore. Innovate.',
  roleFocus: 'AI Engineer | Backend Engineer',
  canonicalOriginNotice:
    'Kundan Kumar · B.Tech CSE (NIMS Univ. 2027) · Content Integrity Gate Active (0 Promoted Verified / 2 Staged Case Studies · Temporary Resume PDF Active)',
  verifiedProjects: []
};
