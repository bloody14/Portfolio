import type { ClaimEvidence, ProjectDeliverableRow } from './types.ts';

/**
 * Project card integrity classification (Task 01.7 Section 6).
 * Only items promoted to `PORTFOLIO_FOUNDATION.verifiedProjects` with complete evidence carry `'verified'`.
 */
export type CaseStudyLifecycleStatus = 'verified' | 'prototype' | 'in_progress' | 'planned';

export interface StructuredProjectCaseStudy {
  readonly slug: string;
  readonly projectName: string;
  readonly subtitle: string;
  readonly currentDevelopmentStatus: CaseStudyLifecycleStatus;
  readonly statusSummaryBadge: string;
  readonly problemStatement: string;
  readonly objective: string;
  readonly actualRoleAndContribution: string;
  readonly architecture: {
    readonly summary: string;
    readonly backend: string;
    readonly frontendOrClient: string;
  };
  readonly technologyStack: {
    readonly confirmedOrStated: readonly string[];
    readonly pendingVerificationNote: string;
  };
  readonly implementedFeatures: {
    readonly verifiedNow: readonly string[];
    readonly unverifiedOrPlanned: readonly string[];
  };
  readonly aiMlMethodology: string;
  readonly evaluationAndMeasurableResults: {
    readonly status: 'verified' | 'pending';
    readonly summary: string;
  };
  readonly repositoryUrl: string | null;
  readonly demoUrl: string | null;
  readonly evidenceAndScreenshots: ClaimEvidence;
  readonly deliverablesTable?: readonly ProjectDeliverableRow[];
  readonly pendingVerificationItems: readonly string[];
}

/**
 * Candidate project case studies staged outside `PORTFOLIO_FOUNDATION.verifiedProjects`
 * until repository inspection, commit history, measurable evaluation, and owner approval are finalized.
 */
export const DRAFT_PROJECT_CASE_STUDIES: readonly StructuredProjectCaseStudy[] = [
  {
    slug: 'assetflow-ai',
    projectName: 'AssetFlow AI',
    subtitle: 'Group Minor Project · Enterprise Asset Tracking, Lifecycle & Planned AI Intelligence',
    currentDevelopmentStatus: 'in_progress',
    statusSummaryBadge: 'In Progress · Partial UI Evidence Only',
    problemStatement:
      'Organizations managing hardware and operational inventory need structured tracking across asset allocation, transfers, and maintenance workflows while preventing duplicate catalog records and unauthorized role actions.',
    objective:
      'Establish a structured asset management workspace combining multiple role-scoped views, lifecycle approvals, barcode workflow support, and planned ML/RAG operational assistance.',
    actualRoleAndContribution:
      'Group minor project contribution: owner-reported frontend prototype structure, backend/API contract planning, role-based access (RBAC) design, asset lifecycle flow modeling, and AI/ML integration planning. Exact git commit breakdown and backend module authorship remain pending source repository inspection.',
    architecture: {
      summary:
        'Layered client-server architecture separating a deployed web prototype UI from planned authenticated APIs, relational storage, and AI assistance services.',
      backend:
        'Planned REST API & RBAC enforcement boundaries (PostgreSQL / Prisma directions noted; source repository and live API verification currently pending).',
      frontendOrClient:
        'Deployed web interface hosted at assetflow-ai-web.onrender.com (sign-in & organization workflow entry verified visually from owner-supplied preview).'
    },
    technologyStack: {
      confirmedOrStated: ['Web Frontend (Deployed on Render)', 'REST API & RBAC Design (Planned)', 'PostgreSQL / Prisma Direction (Unverified in Repo)'],
      pendingVerificationNote:
        'Described group features (multiple dashboards, RBAC enforcement, ML functionality, RAG-based assistance, barcode scanning) are NOT assumed fully implemented without inspecting the actual source codebase and repository history.'
    },
    implementedFeatures: {
      verifiedNow: [
        'Public web prototype landing & sign-in UI accessible via owner-supplied Render link (assetflow-overview.jpg)',
        'Executive Overview dashboard showing fleet metrics, custody split & status mix staging UI (assetflow-dashboard.jpg)',
        '3D Hardware & Motherboard Lab PCB component inspector staging view (assetflow-3d-inspector.jpg)',
        'Asset Requests & Fulfilment workflow + floating AssetFlow AI Copilot overlay staging UI (assetflow-requests-copilot.jpg)',
        'AI & Predictive Intelligence chat view explicitly indicating "Local Deterministic DB/RAG Fallback" while GEMINI_API_KEY is unset (assetflow-ai-assistant.jpg)'
      ],
      unverifiedOrPlanned: [
        'Source-verified implementation status of multi-role dashboards (Admin / IT / Manager / Employee)',
        'End-to-end backend persistence, enforced server-side RBAC, barcode scanning hardware/UI flow',
        'Production ML prediction & live LLM-backed RAG endpoints (UI screenshot indicates deterministic local fallback when API key is unset)'
      ]
    },
    aiMlMethodology:
      'Stated project direction includes RAG-based operational Q&A and ML-assisted asset intelligence (copilot UI screenshot notes Local Deterministic DB/RAG Fallback); methodology, model selection, retrieval pipeline, and evaluations remain explicitly pending source verification.',
    evaluationAndMeasurableResults: {
      status: 'pending',
      summary: 'Pending Verification — no test reports, latency measurements, or ML evaluation metrics verified in this repository.'
    },
    repositoryUrl: null,
    demoUrl: 'https://assetflow-ai-web.onrender.com',
    evidenceAndScreenshots: {
      workingDemoUrl: 'https://assetflow-ai-web.onrender.com',
      screenshotAssets: [
        '/images/projects/assetflow-overview.jpg',
        '/images/projects/assetflow-dashboard.jpg',
        '/images/projects/assetflow-3d-inspector.jpg',
        '/images/projects/assetflow-requests-copilot.jpg',
        '/images/projects/assetflow-ai-assistant.jpg'
      ],
      implementationEvidence:
        '5 owner-supplied staging UI screenshots (Sign-In, Executive Overview Dashboard, 3D Hardware Lab, Requests + AI Copilot, AI & Predictive Intelligence) and deployed frontend URL. Source repository is absent from local workspace verification.',
      personalContribution:
        'Frontend prototype architecture, API/RBAC planning, lifecycle workflow structure, and security-oriented AI/ML integration design (pending commit-level attribution).',
      lastVerifiedDate: '2026-12-29'
    },
    pendingVerificationItems: [
      'Supply GitHub source repository URL so implemented vs mocked features can be audited directly',
      'Confirm which dashboards, barcode flows, DB schemas, and RAG/ML endpoints are live vs deterministic fallbacks',
      'Supply automated test, backend API, and benchmark evaluation evidence'
    ]
  },
  {
    slug: 'sih-next-route',
    projectName: 'SIH Next Route (NexRoute)',
    subtitle: 'Smart India Hackathon Prototype · Quantum Particle Swarm Optimization (Google Colab)',
    currentDevelopmentStatus: 'prototype',
    statusSummaryBadge: 'Prototype (Not Deployed · Colab Research)',
    problemStatement:
      'Urban transportation networks face persistent traffic congestion, inefficient routing, and high operational cost. Classical exact solvers degrade on large-scale NP-hard Vehicle Routing Problems (VRP), while physical quantum hardware limits prevent direct large-scale QPU execution.',
    objective:
      'Develop a quantum-inspired metaheuristic optimization framework modeling road networks as weighted graphs and applying Quantum Particle Swarm Optimization (QPSO) in Google Colab to generate near-optimal routes while studying convergence and scalability vs classical methods.',
    actualRoleAndContribution:
      'Performed end-to-end Google Colab experimentation and optimization workflow execution using Quantum Particle Swarm Optimization (QPSO), weighted-graph problem modeling, constraint handling, and preparation of SIH Team NEXROUTE research documentation (exact line-by-line team split pending repository audit).',
    architecture: {
      summary:
        'Basic research prototype executed in Google Colab notebooks rather than a deployed production web service.',
      backend:
        'No live production backend server deployed yet; optimization logic runs as Python notebook scripts inside Google Colab with planned future API wrapping.',
      frontendOrClient:
        'No live hosted web demo URL configured; outputs and convergence plots are inspectable inside Colab / repository / SIH research evidence folder.'
    },
    technologyStack: {
      confirmedOrStated: ['Python', 'Google Colab', 'Quantum Particle Swarm Optimization (QPSO)', 'Weighted Graph VRP Formulation'],
      pendingVerificationNote:
        'Marked strictly as Prototype (further development planned) — does NOT appear as deployed merely because a GitHub repository exists.'
    },
    implementedFeatures: {
      verifiedNow: [
        'Public GitHub repository URL supplied (github.com/bloody14/NexRoute)',
        'SIH_Research_Evidence Drive folder supplied documenting problem framing & Colab research artifacts',
        'QPSO formulation & Google Colab optimization workflow described by owner'
      ],
      unverifiedOrPlanned: [
        'Live interactive traffic routing web application & real-time telemetry ingestion',
        'Independent runtime/benchmark table comparing QPSO vs classical metaheuristics under controlled trials'
      ]
    },
    aiMlMethodology:
      'Quantum-inspired metaheuristic optimization (QPSO): models particle state sampling around the mean best position (mbest) via a delta-potential-well attractor instead of classical velocity updates, aiming to balance global search exploration and local exploitation on weighted-graph VRP constraints.',
    evaluationAndMeasurableResults: {
      status: 'pending',
      summary:
        'Pending Verification — quantitative convergence charts, runtime tables, and comparative speedup figures vs classical baselines await verified notebook output logs.'
    },
    repositoryUrl: 'https://github.com/bloody14/NexRoute',
    demoUrl: null,
    evidenceAndScreenshots: {
      repositoryUrl: 'https://github.com/bloody14/NexRoute',
      screenshotAssets: [],
      externalLinks: [
        {
          label: 'SIH_Research_Evidence (Google Drive)',
          url: 'https://drive.google.com/drive/folders/15GSOeQ_JV-SYNOcVZzEQsxMlS06pOkas'
        }
      ],
      implementationEvidence:
        'Repository URL and SIH_Research_Evidence Drive folder supplied by owner; Colab notebook screenshots and quantitative benchmark tables remain pending.',
      personalContribution:
        'Google Colab optimization runs, QPSO algorithm formulation & tuning, weighted graph setup, and Team NEXROUTE internal submission.',
      lastVerifiedDate: '2026-12-28'
    },
    deliverablesTable: [
      {
        deliverable: 'Weighted Graph Network Model',
        scope: 'Graph representation of intersections, edges, distances, and dynamic congestion weights.',
        status: 'Prototype / Colab Scope'
      },
      {
        deliverable: 'QPSO Mathematical & Constraint Engine',
        scope: 'Delta-potential-well particle updates (mbest / attractor) for VRP constraints.',
        status: 'Executed in Google Colab'
      },
      {
        deliverable: 'Convergence & Baseline Benchmarking',
        scope: 'Systematic comparison against conventional metaheuristics and exact solvers.',
        status: 'Metrics Pending Verification'
      },
      {
        deliverable: 'Production Routing Platform',
        scope: 'Hosted backend solver API, real-time traffic pipeline & interactive route UI.',
        status: 'Planned Future Work'
      }
    ],
    pendingVerificationItems: [
      'Attach verified Google Colab notebook screenshots & quantitative benchmark outputs',
      'Upload official internal SIH recognition certificate/letter before finalizing public distinction wording',
      'Confirm whether further backend API or live visualization modules are implemented before promoting from Prototype'
    ]
  }
];
