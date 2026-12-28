/**
 * Editable Owner Content & Skills Configuration (Task 01.7 Section 4).
 *
 * Update verified owner details directly in this file without editing UI components.
 * Rules:
 * - Distinguish verified owner entries from pending confirmation items.
 * - Never claim skill proficiency solely because this portfolio uses React/Vite/TypeScript.
 */

export type ContentConfirmationStatus = 'owner_supplied' | 'pending_confirmation';

export interface EditableSkillBucket {
  readonly label: string;
  readonly status: ContentConfirmationStatus;
  readonly verifiedItems: readonly string[];
  readonly pendingConfirmationNotes: string;
}

export interface EditableOwnerContent {
  readonly professionalHeadline: {
    readonly value: string;
    readonly status: ContentConfirmationStatus;
  };
  readonly shortBiography: {
    readonly summary: string;
    readonly paragraphs: readonly string[];
    readonly status: ContentConfirmationStatus;
  };
  readonly education: {
    readonly degree: string;
    readonly institution: string;
    readonly expectedGraduation: string;
    readonly courseworkOrCgpaNote: string;
    readonly status: ContentConfirmationStatus;
  };
  readonly skills: {
    readonly aiMlSkills: EditableSkillBucket;
    readonly backendEngineeringSkills: EditableSkillBucket;
    readonly databases: EditableSkillBucket;
    readonly devopsAndCloud: EditableSkillBucket;
    readonly frontendTechnologies: EditableSkillBucket;
    readonly coreComputerScience: EditableSkillBucket;
  };
  readonly learningInterests: {
    readonly topics: readonly string[];
    readonly status: ContentConfirmationStatus;
    readonly note: string;
  };
}

export const EDITABLE_OWNER_CONTENT: EditableOwnerContent = {
  professionalHeadline: {
    value: 'AI Engineer | Backend Engineer',
    status: 'owner_supplied'
  },
  shortBiography: {
    summary:
      'Computer Science Engineering undergraduate (NIMS University, Jaipur · Class of 2027) building backend APIs and applied AI/ML systems.',
    paragraphs: [
      "I'm a Computer Science Engineering student at NIMS University, Jaipur, graduating in 2027, focused on building intelligent, scalable, and production-oriented software systems.",
      'My primary engineering interests lie at the intersection of Backend Engineering, Artificial Intelligence, Generative AI, Deep Learning, and Agentic AI Systems.',
      'I enjoy solving engineering problems that require more than writing code — designing backend architectures, developing reliable APIs, building intelligent workflows, integrating large language models, experimenting with deep learning architectures, and transforming AI capabilities into practical applications.',
      'I believe intelligent systems should not only produce impressive outputs but also be reliable, secure, explainable, maintainable, and scalable.'
    ],
    status: 'owner_supplied'
  },
  education: {
    degree: 'B.Tech Computer Science Engineering',
    institution: 'NIMS University, Jaipur',
    expectedGraduation: '2027',
    courseworkOrCgpaNote: 'Coursework, CGPA, and official transcript highlights: Pending owner input.',
    status: 'owner_supplied'
  },
  skills: {
    aiMlSkills: {
      label: 'AI / ML Skills',
      status: 'pending_confirmation',
      verifiedItems: ['Python', 'Quantum Particle Swarm Optimization (QPSO · Colab)', 'Supervised & Predictive ML Concepts', 'LLM / RAG / Agentic Concepts'],
      pendingConfirmationNotes:
        'Awaiting public project codebases/notebooks demonstrating measurable evaluation across Deep Learning, RAG, and production LLM serving.'
    },
    backendEngineeringSkills: {
      label: 'Backend Engineering Skills',
      status: 'pending_confirmation',
      verifiedItems: ['Python', 'FastAPI / Flask Architecture', 'RESTful API Design', 'Authentication & RBAC Concepts'],
      pendingConfirmationNotes:
        'Backend mastery claims await inspectable server repositories, API contract tests, and deployment verification.'
    },
    databases: {
      label: 'Databases',
      status: 'pending_confirmation',
      verifiedItems: ['PostgreSQL', 'SQL', 'SQLAlchemy & Alembic Concepts', 'Relational Schema Design'],
      pendingConfirmationNotes:
        'Direct query optimization / pgvector evidence pending linked backend repositories (MongoDB intentionally excluded).'
    },
    devopsAndCloud: {
      label: 'DevOps & Cloud',
      status: 'pending_confirmation',
      verifiedItems: ['Git & GitHub', 'Docker & Nginx Basics', 'CI/CD Pipeline Fundamentals', 'Google Colab Runtime'],
      pendingConfirmationNotes:
        'Production cloud provisioning (AWS S3/CloudFront/ECS) and Linux runtime benchmarks remain pending deployment evidence.'
    },
    frontendTechnologies: {
      label: 'Frontend Technologies',
      status: 'pending_confirmation',
      verifiedItems: ['AssetFlow AI Web Prototype UI (Owner-supplied Live URL)'],
      pendingConfirmationNotes:
        'Proficiency is NOT claimed merely because this Personal Developer OS portfolio itself uses React, Vite, TypeScript, and Tailwind CSS.'
    },
    coreComputerScience: {
      label: 'Core Computer Science',
      status: 'pending_confirmation',
      verifiedItems: ['Data Structures & Graphs', 'Metaheuristic Optimization', 'Operating Systems & Networking Basics', 'ACID Transactions & Software Architecture'],
      pendingConfirmationNotes: 'Academic coursework details and formal CS competition records remain pending verification.'
    }
  },
  learningInterests: {
    topics: [
      'Deep Learning & Transformer Architectures',
      'Hybrid RAG Retrieval, Reranking & Evaluation',
      'Bounded AI Agents & Model Context Protocol (MCP)',
      'LLM Inference, Quantization & Cost/Latency Control',
      'Metaheuristic Optimization (QPSO) & Scalable Backend Design'
    ],
    status: 'owner_supplied',
    note: 'Listed as active study and engineering focus areas rather than verified production mastery.'
  }
};
