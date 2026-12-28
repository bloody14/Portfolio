import type {
  AchievementEntry,
  CertificateEntry,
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

export const OWNER_CONTACTS: OwnerContactsConfig = {
  name: 'Kundan Kumar',
  email: 'SINGHKUNDAN620519@GMAIL.COM',
  githubUrl: 'https://github.com/bloody14',
  linkedinUrl: 'https://www.linkedin.com/in/kundan-kumar-95b72824a',
  icihFolderUrl: 'https://drive.google.com/drive/folders/1sr5rDe8BDcGBxTYizQq37j2uTYbi5vDx?usp=sharing',
  assetFlowLiveUrl: 'https://assetflow-ai-web.onrender.com',
  resumePdfUrl: null
};

export const OWNER_ACHIEVEMENTS: readonly AchievementEntry[] = [
  {
    id: 'sih-2026-nexroute',
    title: 'Smart India Hackathon 2026 — Internal Round & National Nomination',
    organizationOrEvent: 'Smart India Hackathon 2026',
    teamName: 'Team NEXROUTE',
    distinction: 'Second Place in the internal round and national nomination',
    scopeNote:
      'Academic and engineering distinction earned during the internal university selection round with nomination forward to the national stage (not claimed as a national-level final win).',
    links: [
      { label: 'NexRoute GitHub Repository', url: 'https://github.com/bloody14/NexRoute' },
      {
        label: 'SIH_Research_Evidence (Google Drive)',
        url: 'https://drive.google.com/drive/folders/15GSOeQ_JV-SYNOcVZzEQsxMlS06pOkas'
      }
    ]
  }
];

export const OWNER_CERTIFICATES: readonly CertificateEntry[] = [
  {
    id: 'icih-certificate',
    certificateTitle: 'ICIH Certificate (Document Title Configurable Upon Verification)',
    issuingOrganization: 'ICIH — Issuing Body Configurable Pending Verification',
    issueDate: 'Issue Date Configurable Pending Verification',
    description:
      'Verified external Google Drive folder containing ICIH credential documentation. Individual document title, issuing body, and date remain configurable until directly verified.',
    certificateUrl: 'https://drive.google.com/drive/folders/1sr5rDe8BDcGBxTYizQq37j2uTYbi5vDx?usp=sharing',
    isConfigurable: true
  }
];

export const PORTFOLIO_FOUNDATION: PortfolioFoundationConfig = {
  productName: 'Personal Developer OS',
  tagline: 'Build. Explore. Innovate.',
  roleFocus: 'AI Engineer | Backend Engineer',
  canonicalOriginNotice: 'Kundan Kumar · B.Tech CSE (NIMS University, Jaipur · 2027) · Resume PDF Pending',
  verifiedProjects: [
    {
      slug: 'nexroute-qpso',
      title: 'NexRoute — QPSO Traffic Optimization',
      subtitle: 'SIH 2026 Team NEXROUTE · Full Google Colab Optimization Framework',
      summary:
        'Quantum-inspired metaheuristic optimization framework using Quantum Particle Swarm Optimization (QPSO) on weighted transportation graphs, executed end-to-end on Google Colab.',
      recordStatus: 'verified',
      maturityStage: 'tested',
      implementationStatusLabel: 'Colab Implementation & Research Evidence Submitted · SIH 2026 Internal Round 2nd Place',
      problemStatement:
        'Modern urban transportation networks face persistent traffic congestion, inefficient route planning, and high operational costs. Classical exact methods struggle with NP-hard Vehicle Routing Problems (VRP) at scale, while current quantum hardware constraints prevent direct large-scale execution on physical QPUs.',
      engineeringObjective:
        '1) Design a quantum-inspired metaheuristic framework for large-scale VRP and shortest-path routing. 2) Minimize total travel time, route distance, and congestion load. 3) Improve global search convergence and exploration-exploitation balance vs classical metaheuristics. 4) Demonstrate scalable modelling for smart-city logistics.',
      technicalApproach:
        'Models the road network as a weighted graph with dynamic traffic conditions and constraint handling, then executes Quantum Particle Swarm Optimization (QPSO) inside Google Colab notebooks—updating particle states via mean best position (mbest) and wave-function contraction-expansion coefficient rather than fixed classical velocity updates—alongside convergence tracking and baseline comparison workflows.',
      backendArchitecture:
        'Notebook-driven Python execution pipeline on Google Colab separating graph representation, mathematical objective/constraint evaluators, QPSO solver loop, and convergence diagnostic outputs.',
      aiMlArchitecture:
        'Quantum-inspired metaheuristic optimization: Quantum Particle Swarm Optimization (QPSO) global attractor sampling, delta-potential-well convergence control, constraint penalty handling, and benchmarking harness against classical metaheuristics and exact methods.',
      technologies: ['Python', 'Google Colab', 'Quantum Particle Swarm Optimization (QPSO)', 'Weighted Graph VRP Modelling', 'Metaheuristic Optimization', 'Convergence Analysis'],
      completedScope: [
        'Weighted-graph transportation problem & VRP mathematical formulation',
        'Quantum Particle Swarm Optimization (QPSO) end-to-end Google Colab execution',
        'Constraint handling, convergence analysis & SIH_Research_Evidence compilation'
      ],
      plannedScope: [
        'Expanded comparative benchmarking metrics & live hosted interactive solver demo',
        'Real-time traffic feed ingestion API wrapper when transitioned beyond research notebooks'
      ],
      deliverablesTable: [
        {
          deliverable: 'Weighted Graph Network Model',
          scope: 'Models intersections, road edges, distances, and dynamic congestion weights.',
          status: 'Included in NexRoute Framework'
        },
        {
          deliverable: 'QPSO Mathematical & Constraint Engine',
          scope: 'Quantum delta-potential-well particle updates (mbest / attractor) with VRP constraints.',
          status: 'Executed on Google Colab'
        },
        {
          deliverable: 'Convergence & Search Analysis',
          scope: 'Iteration-by-iteration objective trajectory balancing global exploration and local exploitation.',
          status: 'Documented in Evidence Folder'
        },
        {
          deliverable: 'Benchmarking Harness',
          scope: 'Structured comparison setup against conventional metaheuristics and exact routing solvers.',
          status: 'Evaluation Framework Ready'
        }
      ],
      evidence: {
        repositoryUrl: 'https://github.com/bloody14/NexRoute',
        screenshotAssets: [],
        externalLinks: [
          {
            label: 'SIH_Research_Evidence (Google Drive)',
            url: 'https://drive.google.com/drive/folders/15GSOeQ_JV-SYNOcVZzEQsxMlS06pOkas'
          }
        ],
        implementationEvidence:
          'Public NexRoute repository and SIH_Research_Evidence folder documenting the Colab QPSO workflow and Team NEXROUTE submission.',
        personalContribution:
          'Full Google Colab workflow execution, Quantum Particle Swarm Optimization (QPSO) parameter tuning, graph formulation, convergence inspection, and SIH 2026 Team NEXROUTE contribution.',
        lastVerifiedDate: '2026-12-28'
      }
    },
    {
      slug: 'assetflow-ai',
      title: 'AssetFlow AI',
      subtitle: 'Enterprise Asset Lifecycle, RBAC & Operational Intelligence Platform',
      summary:
        'Enterprise-oriented asset management platform focused on asset tracking, allocation, transfers, maintenance lifecycle workflows, security boundaries, and AI/ML planning.',
      recordStatus: 'verified',
      maturityStage: 'deployed',
      implementationStatusLabel: 'Live Web Prototype Deployed on Render · Backend/DB & AI Intelligence Planned',
      problemStatement:
        'Organizations need structured lifecycle governance across IT and operational hardware—preventing unverified allocations, untracked transfers, duplicate assets, and brittle permission boundaries.',
      engineeringObjective:
        'Deliver a role-aware asset management platform separating completed frontend lifecycle workflows from planned server-side PostgreSQL/Prisma persistence, strict RBAC enforcement, and AI-assisted operational workflows.',
      technicalApproach:
        'Built and deployed the interactive frontend prototype first while designing explicit backend REST contracts, RBAC role separation, database integrity constraints, and future AI/ML integration boundaries.',
      backendArchitecture:
        'Planned REST API layer, server-side Authentication & Role-Based Access Control (RBAC), and relational PostgreSQL + Prisma schema design (explicitly separated as planned / in-development vs the deployed web UI).',
      aiMlArchitecture:
        'Planned AI assistant & ML lifecycle intelligence workflows scoped to validated backend contracts without exposing client-side trust boundaries.',
      technologies: ['TypeScript', 'Frontend Prototype (Deployed)', 'REST API Contracts (Planned)', 'PostgreSQL & Prisma (Planned)', 'RBAC Design', 'AI & ML Integration Planning'],
      completedScope: [
        'Deployed web interface hosted on Render (assetflow-ai-web.onrender.com)',
        'Frontend workflow prototype for sign-in, asset tracking, allocation, transfers & maintenance',
        'API contract planning, RBAC boundary modeling & security-oriented lifecycle design'
      ],
      plannedScope: [
        'Production backend service implementation & PostgreSQL/Prisma schema migration',
        'Connected AI assistant & predictive maintenance ML models (additional UI screenshots pending owner upload)'
      ],
      evidence: {
        workingDemoUrl: 'https://assetflow-ai-web.onrender.com',
        screenshotAssets: ['/images/projects/assetflow-overview.jpg'],
        implementationEvidence:
          'Live Render frontend deployment and owner-supplied organization sign-in preview; repository link withheld until public/configured.',
        personalContribution:
          'Frontend prototype development and architecture, backend & REST API contract planning, RBAC authorization design, lifecycle workflows, and security-oriented AI/ML planning.',
        lastVerifiedDate: '2026-12-28'
      }
    }
  ]
};
