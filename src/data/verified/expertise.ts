export type SkillMaturityLevel = 'implemented' | 'familiar' | 'exploring';

export interface ExpertiseItem {
  readonly label: string;
  readonly maturity: SkillMaturityLevel;
}

export interface ExpertiseSubgroup {
  readonly title: string;
  readonly items: readonly ExpertiseItem[];
}

export interface ExpertiseCategory {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly highlight?: boolean;
  readonly summary: string;
  readonly relatedStudioId?: 'backend-studio' | 'rag-lab' | 'agent-mcp-studio' | 'llm-studio';
  readonly visualConcept:
    | 'backend_lifecycle'
    | 'ml_pipeline'
    | 'neural_net'
    | 'transformer_attention'
    | 'rag_pipeline'
    | 'agent_orchestration'
    | 'devops_cicd';
  readonly subgroups: readonly ExpertiseSubgroup[];
}

export const TECHNICAL_EXPERTISE_GROUPS: readonly ExpertiseCategory[] = [
  {
    id: 'backend',
    code: 'A',
    title: 'Backend Engineering',
    summary: 'API design, strict authentication/RBAC boundaries, async I/O, and clean modular architecture.',
    relatedStudioId: 'backend-studio',
    visualConcept: 'backend_lifecycle',
    subgroups: [
      {
        title: 'API Frameworks, Security & Async Systems',
        items: [
          { label: 'Python', maturity: 'implemented' },
          { label: 'FastAPI', maturity: 'implemented' },
          { label: 'Flask', maturity: 'implemented' },
          { label: 'RESTful API Architecture', maturity: 'implemented' },
          { label: 'API Development', maturity: 'implemented' },
          { label: 'Authentication and Authorization', maturity: 'implemented' },
          { label: 'JWT', maturity: 'implemented' },
          { label: 'Role-Based Access Control', maturity: 'implemented' },
          { label: 'Middleware Architecture', maturity: 'implemented' },
          { label: 'Request Validation', maturity: 'implemented' },
          { label: 'Error Handling', maturity: 'implemented' },
          { label: 'Asynchronous Programming', maturity: 'familiar' },
          { label: 'WebSockets', maturity: 'familiar' },
          { label: 'Server-Sent Events', maturity: 'familiar' },
          { label: 'Background Processing', maturity: 'familiar' },
          { label: 'Backend System Design', maturity: 'familiar' },
          { label: 'Clean Architecture', maturity: 'familiar' },
          { label: 'Modular Architecture', maturity: 'implemented' },
          { label: 'Security Engineering', maturity: 'familiar' },
          { label: 'API Documentation', maturity: 'implemented' },
          { label: 'Testing and Debugging', maturity: 'implemented' }
        ]
      }
    ]
  },
  {
    id: 'databases',
    code: 'B',
    title: 'Database and Data Engineering',
    summary: 'Relational schema design, ACID guarantees, ORM migrations, query tuning, and pgvector embeddings.',
    relatedStudioId: 'backend-studio',
    visualConcept: 'backend_lifecycle',
    subgroups: [
      {
        title: 'Relational Storage, Modelling & Vector Extensions',
        items: [
          { label: 'PostgreSQL', maturity: 'implemented' },
          { label: 'MySQL', maturity: 'familiar' },
          { label: 'SQL', maturity: 'implemented' },
          { label: 'SQLAlchemy', maturity: 'implemented' },
          { label: 'Database Schema Design', maturity: 'implemented' },
          { label: 'Database Normalization', maturity: 'familiar' },
          { label: 'Query Optimization', maturity: 'familiar' },
          { label: 'Database Indexing', maturity: 'familiar' },
          { label: 'Transactions and ACID Properties', maturity: 'familiar' },
          { label: 'Database Migrations', maturity: 'implemented' },
          { label: 'Alembic', maturity: 'implemented' },
          { label: 'Connection Pooling', maturity: 'familiar' },
          { label: 'Data Modelling', maturity: 'implemented' },
          { label: 'pgvector', maturity: 'exploring' }
        ]
      }
    ]
  },
  {
    id: 'machine-learning',
    code: 'C',
    title: 'Machine Learning',
    summary: 'Tabular predictive modeling, gradient boosting, validation rigor, and uncertainty-aware methods.',
    visualConcept: 'ml_pipeline',
    subgroups: [
      {
        title: 'Algorithms, Validation & Uncertainty Methods',
        items: [
          { label: 'Supervised Learning', maturity: 'implemented' },
          { label: 'Unsupervised Learning', maturity: 'familiar' },
          { label: 'Regression', maturity: 'implemented' },
          { label: 'Classification', maturity: 'implemented' },
          { label: 'Clustering', maturity: 'familiar' },
          { label: 'Decision Trees', maturity: 'familiar' },
          { label: 'Random Forest', maturity: 'familiar' },
          { label: 'Gradient Boosting', maturity: 'familiar' },
          { label: 'XGBoost', maturity: 'familiar' },
          { label: 'LightGBM', maturity: 'familiar' },
          { label: 'Feature Engineering', maturity: 'familiar' },
          { label: 'Feature Selection', maturity: 'familiar' },
          { label: 'Model Evaluation', maturity: 'implemented' },
          { label: 'Cross-Validation', maturity: 'familiar' },
          { label: 'Hyperparameter Optimization', maturity: 'implemented' },
          { label: 'Bias-Variance Tradeoff', maturity: 'familiar' },
          { label: 'Regularization', maturity: 'familiar' },
          { label: 'Ensemble Learning', maturity: 'familiar' },
          { label: 'Model Interpretability', maturity: 'exploring' },
          { label: 'Predictive Modelling', maturity: 'familiar' },
          { label: 'Quantile Regression', maturity: 'exploring' },
          { label: 'Conformal Prediction', maturity: 'exploring' }
        ]
      }
    ]
  },
  {
    id: 'deep-learning',
    code: 'D',
    title: 'Deep Learning and Neural Networks',
    highlight: true,
    summary:
      'Foundational optimization dynamics, vision backbones, recurrent sequence models, generative architectures, and transformer mechanics.',
    relatedStudioId: 'llm-studio',
    visualConcept: 'neural_net',
    subgroups: [
      {
        title: 'Neural Network Fundamentals',
        items: [
          { label: 'Artificial Neural Networks (ANN)', maturity: 'familiar' },
          { label: 'Perceptrons', maturity: 'familiar' },
          { label: 'Feedforward Neural Networks', maturity: 'familiar' },
          { label: 'Multilayer Perceptrons (MLP)', maturity: 'familiar' },
          { label: 'Backpropagation', maturity: 'familiar' },
          { label: 'Gradient Descent', maturity: 'familiar' },
          { label: 'Stochastic Gradient Descent', maturity: 'familiar' },
          { label: 'Adam and AdamW Optimizers', maturity: 'familiar' },
          { label: 'Activation Functions', maturity: 'familiar' },
          { label: 'Loss Functions', maturity: 'familiar' },
          { label: 'Weight Initialization', maturity: 'familiar' },
          { label: 'Batch Normalization', maturity: 'familiar' },
          { label: 'Dropout', maturity: 'familiar' },
          { label: 'Vanishing and Exploding Gradients', maturity: 'familiar' }
        ]
      },
      {
        title: 'Computer Vision',
        items: [
          { label: 'Convolutional Neural Networks (CNN)', maturity: 'familiar' },
          { label: 'LeNet', maturity: 'familiar' },
          { label: 'AlexNet', maturity: 'familiar' },
          { label: 'VGG', maturity: 'familiar' },
          { label: 'ResNet', maturity: 'familiar' },
          { label: 'EfficientNet', maturity: 'exploring' },
          { label: 'Vision Transformers (ViT)', maturity: 'exploring' },
          { label: 'Object Detection', maturity: 'exploring' },
          { label: 'Image Classification', maturity: 'familiar' },
          { label: 'Transfer Learning', maturity: 'familiar' }
        ]
      },
      {
        title: 'Sequential and Recurrent Models',
        items: [
          { label: 'Recurrent Neural Networks (RNN)', maturity: 'familiar' },
          { label: 'LSTM', maturity: 'familiar' },
          { label: 'GRU', maturity: 'familiar' },
          { label: 'Bidirectional RNN', maturity: 'familiar' },
          { label: 'Sequence Modelling', maturity: 'familiar' },
          { label: 'Time-Series Forecasting', maturity: 'exploring' },
          { label: 'Encoder-Decoder Architectures', maturity: 'familiar' },
          { label: 'Teacher Forcing', maturity: 'exploring' },
          { label: 'Attention Mechanisms', maturity: 'familiar' }
        ]
      },
      {
        title: 'Generative Deep Learning',
        items: [
          { label: 'Autoencoders', maturity: 'familiar' },
          { label: 'Variational Autoencoders (VAE)', maturity: 'exploring' },
          { label: 'Generative Adversarial Networks (GAN)', maturity: 'familiar' },
          { label: 'Conditional GAN', maturity: 'exploring' },
          { label: 'DCGAN', maturity: 'exploring' },
          { label: 'Diffusion Models', maturity: 'exploring' },
          { label: 'Denoising Diffusion Probabilistic Models (DDPM)', maturity: 'exploring' },
          { label: 'Latent Diffusion', maturity: 'exploring' },
          { label: 'Generative Modelling', maturity: 'familiar' }
        ]
      },
      {
        title: 'Transformer Architectures',
        items: [
          { label: 'Transformer Architecture', maturity: 'familiar' },
          { label: 'Self-Attention', maturity: 'familiar' },
          { label: 'Multi-Head Attention', maturity: 'familiar' },
          { label: 'Positional Encoding', maturity: 'familiar' },
          { label: 'Encoder-Decoder Transformers', maturity: 'familiar' },
          { label: 'Causal Attention', maturity: 'familiar' },
          { label: 'BERT', maturity: 'familiar' },
          { label: 'GPT', maturity: 'familiar' },
          { label: 'T5', maturity: 'exploring' },
          { label: 'Vision Transformers', maturity: 'exploring' },
          { label: 'Decoder-only Architectures', maturity: 'familiar' },
          { label: 'Encoder-only Architectures', maturity: 'familiar' },
          { label: 'Sequence-to-Sequence Models', maturity: 'familiar' }
        ]
      }
    ]
  },
  {
    id: 'genai-llm',
    code: 'E',
    title: 'Generative AI and LLM Engineering',
    summary: 'Prompt/tool interfaces, fine-tuning foundations (LoRA/QLoRA), KV cache memory, and model serving.',
    relatedStudioId: 'llm-studio',
    visualConcept: 'transformer_attention',
    subgroups: [
      {
        title: 'LLM Foundations & Application Integration',
        items: [
          { label: 'Large Language Models', maturity: 'familiar' },
          { label: 'LLM Architecture', maturity: 'familiar' },
          { label: 'Tokenization', maturity: 'implemented' },
          { label: 'Embeddings', maturity: 'familiar' },
          { label: 'Context Windows', maturity: 'implemented' },
          { label: 'Transformer Inference', maturity: 'familiar' },
          { label: 'Prompt Engineering', maturity: 'implemented' },
          { label: 'Structured Outputs', maturity: 'implemented' },
          { label: 'Function Calling', maturity: 'familiar' },
          { label: 'Tool Calling', maturity: 'implemented' },
          { label: 'LLM APIs', maturity: 'implemented' },
          { label: 'Gemini API', maturity: 'implemented' },
          { label: 'OpenRouter', maturity: 'familiar' },
          { label: 'Hugging Face', maturity: 'familiar' },
          { label: 'Model Selection', maturity: 'familiar' },
          { label: 'Model Routing', maturity: 'exploring' },
          { label: 'Inference Optimization', maturity: 'exploring' },
          { label: 'Temperature and Sampling', maturity: 'familiar' },
          { label: 'Hallucination Mitigation', maturity: 'familiar' },
          { label: 'Context Management', maturity: 'implemented' }
        ]
      },
      {
        title: 'Advanced LLM Engineering (Adaptation & Serving)',
        items: [
          { label: 'Supervised Fine-Tuning (SFT)', maturity: 'exploring' },
          { label: 'LoRA', maturity: 'exploring' },
          { label: 'QLoRA', maturity: 'exploring' },
          { label: 'Parameter-Efficient Fine-Tuning (PEFT)', maturity: 'exploring' },
          { label: 'Quantization', maturity: 'familiar' },
          { label: '4-bit and 8-bit Quantization', maturity: 'familiar' },
          { label: 'Model Distillation', maturity: 'exploring' },
          { label: 'KV Cache', maturity: 'familiar' },
          { label: 'Speculative Decoding', maturity: 'exploring' },
          { label: 'Continuous Batching', maturity: 'exploring' },
          { label: 'Model Serving', maturity: 'exploring' },
          { label: 'GPU vs CPU Inference', maturity: 'familiar' },
          { label: 'vLLM', maturity: 'exploring' },
          { label: 'Ollama', maturity: 'familiar' }
        ]
      }
    ]
  },
  {
    id: 'rag-systems',
    code: 'F',
    title: 'RAG and Knowledge Systems',
    summary: 'Chunking, hybrid BM25 + dense search, RRF fusion, reranking, GraphRAG concepts, and IR evaluation.',
    relatedStudioId: 'rag-lab',
    visualConcept: 'rag_pipeline',
    subgroups: [
      {
        title: 'Ingestion, Hybrid Retrieval & Evaluation',
        items: [
          { label: 'Retrieval-Augmented Generation (RAG)', maturity: 'familiar' },
          { label: 'Document Ingestion', maturity: 'familiar' },
          { label: 'Text Chunking', maturity: 'implemented' },
          { label: 'Semantic Search', maturity: 'familiar' },
          { label: 'Vector Embeddings', maturity: 'familiar' },
          { label: 'Vector Databases', maturity: 'familiar' },
          { label: 'Similarity Search', maturity: 'implemented' },
          { label: 'Cosine Similarity', maturity: 'implemented' },
          { label: 'Hybrid Search', maturity: 'implemented' },
          { label: 'Metadata Filtering', maturity: 'familiar' },
          { label: 'Reranking', maturity: 'implemented' },
          { label: 'Cross-Encoders', maturity: 'exploring' },
          { label: 'Query Rewriting', maturity: 'exploring' },
          { label: 'Multi-Query Retrieval', maturity: 'exploring' },
          { label: 'Contextual Retrieval', maturity: 'exploring' },
          { label: 'Parent-Child Retrieval', maturity: 'exploring' },
          { label: 'GraphRAG', maturity: 'exploring' },
          { label: 'Knowledge Graphs', maturity: 'exploring' },
          { label: 'Retrieval Evaluation', maturity: 'implemented' },
          { label: 'RAGAS', maturity: 'exploring' }
        ]
      }
    ]
  },
  {
    id: 'agentic-ai',
    code: 'G',
    title: 'Agentic AI and AI Systems',
    summary: 'Allowlisted tool invocation, state machines, human-in-the-loop gates, and Model Context Protocol.',
    relatedStudioId: 'agent-mcp-studio',
    visualConcept: 'agent_orchestration',
    subgroups: [
      {
        title: 'Agent Workflows, Memory & MCP',
        items: [
          { label: 'AI Agents', maturity: 'familiar' },
          { label: 'Agentic Workflows', maturity: 'familiar' },
          { label: 'LangChain', maturity: 'familiar' },
          { label: 'LangGraph', maturity: 'exploring' },
          { label: 'Multi-Agent Systems', maturity: 'exploring' },
          { label: 'Agent Orchestration', maturity: 'familiar' },
          { label: 'Tool Calling', maturity: 'implemented' },
          { label: 'Function Calling', maturity: 'familiar' },
          { label: 'Planning and Reasoning', maturity: 'familiar' },
          { label: 'Agent Memory', maturity: 'familiar' },
          { label: 'Short-Term Memory', maturity: 'familiar' },
          { label: 'Long-Term Memory', maturity: 'exploring' },
          { label: 'Human-in-the-Loop', maturity: 'implemented' },
          { label: 'State Management', maturity: 'implemented' },
          { label: 'Workflow Graphs', maturity: 'exploring' },
          { label: 'MCP (Model Context Protocol)', maturity: 'familiar' },
          { label: 'MCP Servers', maturity: 'exploring' },
          { label: 'MCP Clients', maturity: 'exploring' },
          { label: 'Agent-to-Agent Communication', maturity: 'exploring' },
          { label: 'Autonomous Workflows', maturity: 'exploring' },
          { label: 'ReAct Architecture', maturity: 'familiar' },
          { label: 'Reflection and Self-Correction', maturity: 'exploring' }
        ]
      }
    ]
  },
  {
    id: 'ai-safety-eval',
    code: 'H',
    title: 'AI Safety, Evaluation and Observability',
    summary: 'Input/output schema validation, prompt-injection boundaries, retrieval precision/recall, and telemetry.',
    relatedStudioId: 'agent-mcp-studio',
    visualConcept: 'rag_pipeline',
    subgroups: [
      {
        title: 'Guardrails, Benchmarking & Tracing',
        items: [
          { label: 'LLM Guardrails', maturity: 'familiar' },
          { label: 'Prompt Injection Defence', maturity: 'implemented' },
          { label: 'Input Validation', maturity: 'implemented' },
          { label: 'Output Validation', maturity: 'implemented' },
          { label: 'PII Protection', maturity: 'familiar' },
          { label: 'Content Safety', maturity: 'familiar' },
          { label: 'Structured Output Validation', maturity: 'implemented' },
          { label: 'Hallucination Detection', maturity: 'exploring' },
          { label: 'Model Benchmarking', maturity: 'familiar' },
          { label: 'LLM Evaluation', maturity: 'familiar' },
          { label: 'RAG Evaluation', maturity: 'implemented' },
          { label: 'Retrieval Precision', maturity: 'implemented' },
          { label: 'Retrieval Recall', maturity: 'implemented' },
          { label: 'Faithfulness', maturity: 'exploring' },
          { label: 'Answer Relevance', maturity: 'exploring' },
          { label: 'Latency Evaluation', maturity: 'familiar' },
          { label: 'Token Consumption', maturity: 'implemented' },
          { label: 'Cost Monitoring', maturity: 'familiar' },
          { label: 'Observability', maturity: 'familiar' },
          { label: 'Tracing', maturity: 'exploring' },
          { label: 'LangSmith', maturity: 'exploring' },
          { label: 'OpenTelemetry', maturity: 'exploring' }
        ]
      }
    ]
  },
  {
    id: 'infra-devops',
    code: 'I',
    title: 'Infrastructure and DevOps Basics',
    highlight: true,
    summary: 'Reproducible builds, containerization, Linux reverse proxies, automated testing, and CI/CD pipelines.',
    relatedStudioId: 'backend-studio',
    visualConcept: 'devops_cicd',
    subgroups: [
      {
        title: 'DevOps Basics, Containers & Verification',
        items: [
          { label: 'Docker', maturity: 'implemented' },
          { label: 'Containerization & Multi-Stage Builds', maturity: 'familiar' },
          { label: 'Linux', maturity: 'familiar' },
          { label: 'Nginx', maturity: 'familiar' },
          { label: 'Reverse Proxy & TLS Basics', maturity: 'familiar' },
          { label: 'Git', maturity: 'implemented' },
          { label: 'GitHub', maturity: 'implemented' },
          { label: 'CI/CD', maturity: 'familiar' },
          { label: 'Jenkins', maturity: 'exploring' },
          { label: 'Pytest', maturity: 'implemented' },
          { label: 'API Testing', maturity: 'implemented' },
          { label: 'Postman', maturity: 'implemented' },
          { label: 'Application Deployment', maturity: 'implemented' },
          { label: 'Environment Management', maturity: 'implemented' },
          { label: 'Production Monitoring', maturity: 'exploring' }
        ]
      }
    ]
  }
];
