/**
 * Products promoted across the library.
 * Source of truth: https://manifoldailearning.com/ai-course-catalogue.json (Nov 2026).
 * No prices or cohort dates here on purpose: they change, and the product page is authoritative.
 */
export type Product = {
  id: string;
  name: string;
  url: string;
  /** Short label above the name. */
  kind: string;
  /** One or two sentences: the outcome, in the learner's terms. */
  pitch: string;
  cta: string;
  /** Topic slugs (see topics.ts) this product is the natural next step for, most relevant first. */
  topics: string[];
  /** Extra match on video title / series names. */
  match?: RegExp;
  /** Higher wins ties. Flagship programmes get a nudge. */
  weight?: number;
};

export const COMMUNITY = {
  name: 'Free Agentic AI Community',
  url: 'https://community.nachiketh.in',
  pitch:
    'Slides, production patterns, interview prep and live-session notes from these videos, plus a place to ask questions alongside engineers making the same switch.',
  cta: 'Join the free community',
};

export const FREE_LINKS = [
  { name: 'Free mini-courses (no login)', url: 'https://manifoldailearning.com/free-courses' },
  { name: 'Free templates & field kits', url: 'https://tools.nachiketh.com/free-resources/' },
  { name: 'Find your learning path by experience', url: 'https://manifoldailearning.com/agentic-ai-learning-paths' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'enterprise-mastery',
    name: 'Agentic AI Enterprise Mastery Bootcamp',
    url: 'https://manifoldailearning.com/services/agenticaibootcamp',
    kind: 'Live cohort · Flagship',
    pitch:
      'Connect architecture, tools, retrieval, evaluation and operations in one production-style build — the deeper path from working demo to a system you can own.',
    cta: 'Explore Enterprise Mastery',
    topics: ['production-agents', 'agent-patterns-and-tools', 'agent-memory', 'ai-governance-and-safety', 'agent-ops', 'langgraph-and-mcp', 'agentic-ai-projects', 'agentic-ai', 'ai-system-design', 'rag', 'evals-and-testing'],
    weight: 3,
  },
  {
    id: 'interview-playbook',
    name: 'FDE + Agentic AI Interview Playbook',
    url: 'https://manifoldailearning.com/services/agentic-interview',
    kind: 'Self-paced · Interviews',
    pitch:
      'You may already know the material. Learn to structure how you explain agents, RAG and production trade-offs at the depth senior and FDE interviews expect.',
    cta: 'Get the Interview Playbook',
    topics: ['agentic-ai-interview-prep', 'forward-deployed-engineer', 'ai-career-transition'],
    match: /interview|answer|hiring|rejected|candidate/i,
    weight: 2,
  },
  {
    id: 'ai-architect',
    name: 'AI Architect System Design',
    url: 'https://manifoldailearning.com/services/ai-system-design',
    kind: 'Self-paced · System design',
    pitch:
      'Move from naming AI components to defending why a design fits the constraint — quality, latency, cost and failure handling at senior-engineer depth.',
    cta: 'Explore AI Architect System Design',
    topics: ['ai-system-design', 'agentic-ai-interview-prep', 'production-agents'],
    match: /system design|\barchitects?\b|(ai|agent|agentic|llm|rag|production) architecture|design an?\b|trade-?off/i,
    weight: 2,
  },
  {
    id: 'prod-rag',
    name: 'Production RAG System Design',
    url: 'https://manifoldailearning.com/services/prodrag',
    kind: 'Self-paced · RAG',
    pitch:
      'Go beyond a vector-search demo: know what is retrieved, why an answer is supported, and build the caching, guardrails and service boundaries production needs.',
    cta: 'Explore Production RAG',
    topics: ['rag'],
    match: /\brag\b|retriev|rerank|vector|embedding|chunk/i,
  },
  {
    id: 'evals',
    name: 'AI Evals & Reliability',
    url: 'https://manifoldailearning.com/services/testing-agentic-ai-systems',
    kind: 'Self-paced · Evals',
    pitch:
      'Turn a successful demo into repeatable evidence about quality, safety and reliability — evaluate LLM apps, RAG pipelines and agent workflows.',
    cta: 'Explore AI Evals & Reliability',
    topics: ['evals-and-testing'],
    match: /\bevals?\b|evaluat|test|reliab|golden|rubric/i,
  },
  {
    id: 'agentic-ops',
    name: 'Agentic Ops Bootcamp',
    url: 'https://manifoldailearning.com/agentic-ops-bootcamp',
    kind: 'Self-paced · 10 labs',
    pitch:
      'Ten hands-on observability labs with runnable code and worked solutions: trace, evaluate and troubleshoot AI applications running in production.',
    cta: 'Explore Agentic Ops',
    topics: ['agent-ops', 'production-agents'],
    match: /\bops\b|monitor|observab|tracing|drift|incident|silent/i,
  },
  {
    id: 'fde-residency',
    name: 'Forward Deployed AI Engineer Residency',
    url: 'https://manifoldailearning.com/forward-deployed-ai-engineer-residency',
    kind: 'Live residency · FDE',
    pitch:
      'Apply technical skill to customer discovery, scope, architecture, evaluation and adoption — the delivery work the Forward Deployed AI Engineer role is hired for.',
    cta: 'Explore the FDE Residency',
    topics: ['forward-deployed-engineer'],
    match: /forward deployed|\bfde\b|customer/i,
    weight: 1,
  },
  {
    id: 'fde-pathway',
    name: 'Enterprise AI Delivery & FDE Pathway',
    url: 'https://manifoldailearning.com/enterprise-ai-delivery-fde-pathway',
    kind: 'Pathway · Enterprise + FDE',
    pitch:
      'Build technical capability in Enterprise Mastery, then practise customer-facing delivery in the FDE live cohort — one combined path.',
    cta: 'See the FDE Pathway',
    topics: ['forward-deployed-engineer'],
  },
  {
    id: 'design-build',
    name: 'Agentic AI Design & Build Bootcamp',
    url: 'https://manifoldailearning.com/services/agentic-ai-design-build-bootcamp',
    kind: 'Live cohort · 6 weeks',
    pitch:
      'Learn the concepts, create the architectures and build five applications with AI — and be able to explain what shipped and why each component is there.',
    cta: 'Explore Design & Build',
    topics: ['agentic-ai-projects', 'agentic-ai', 'langgraph-and-mcp', 'ai-career-transition', 'genai-and-llms'],
    match: /beginner|first|start|learn|fundamental|what is|how .* works|journey/i,
  },
  {
    id: 'portfolio',
    name: 'AI Project Portfolio Accelerator',
    url: 'https://manifoldailearning.com/ai-project-portfolio-accelerator',
    kind: 'Self-paced · Portfolio',
    pitch:
      'Make your judgement visible through implementation, decisions and ownership — portfolio evidence that senior AI roles actually respect.',
    cta: 'Build your AI portfolio',
    topics: ['ai-career-transition', 'agentic-ai-projects'],
    match: /portfolio|project|proof of work|explain your|senior/i,
  },
  {
    id: 'ncp-aai',
    name: 'NVIDIA NCP-AAI Exam Prep',
    url: 'https://manifoldailearning.com/services/nvidiancpaai',
    kind: 'Certification prep',
    pitch:
      'Structured study and practice for the NVIDIA Certified Professional – Agentic AI exam, built for engineers who already do practical work.',
    cta: 'Prepare for NCP-AAI',
    topics: ['nvidia-ncp-aai', 'certifications'],
    match: /ncp|nvidia/i,
    weight: 2,
  },
  {
    id: 'nca-genl',
    name: 'NVIDIA NCA-GENL Exam Prep',
    url: 'https://manifoldailearning.com/services/nca-genl-exam-prep',
    kind: 'Certification prep',
    pitch: 'Consolidate foundational generative AI concepts for the NVIDIA Associate (NCA-GENL) certification.',
    cta: 'Prepare for NCA-GENL',
    topics: ['certifications'],
    match: /nca|genl|associate/i,
  },
  {
    id: 'claude-pack',
    name: 'Claude Certification Full Pack',
    url: 'https://manifoldailearning.com/claude-certification-full-pack',
    kind: 'Certification prep',
    pitch:
      'Structured study and practice across the four current Claude certification exams — developer, associate and architect tracks.',
    cta: 'Prepare for Claude certification',
    topics: ['claude-code'],
    match: /claude|claud|anthropic|ccdv/i,
    weight: 2,
  },
  {
    id: 'genai-nlp',
    name: 'Generative AI & NLP Engineering Bootcamp',
    url: 'https://manifoldailearning.com/services/generative-ai-nlp-engineering-bootcamp',
    kind: 'Self-paced · Model layer',
    pitch:
      'Understand the model layer underneath agents: text representations, neural networks, attention, transformers and adaptation.',
    cta: 'Explore GenAI & NLP',
    topics: ['genai-and-llms', 'machine-learning-and-data-science'],
    match: /transformer|attention|nlp|embedding|fine-?tun|llm|neural|deep learning/i,
  },
  {
    id: 'mlops-bundle',
    name: 'Complete MLOps Bootcamp Bundle',
    url: 'https://manifoldailearning.com/services/complete-mlops-bootcamp-bundle',
    kind: 'Self-paced · MLOps',
    pitch:
      'Connect experimentation, packaging, serving and operations into repeatable model delivery — recordings plus implementation material.',
    cta: 'Explore the MLOps Bundle',
    topics: ['mlops'],
    match: /mlops|docker|deploy|kubernetes|aws|pipeline/i,
    weight: 1,
  },
  {
    id: 'python',
    name: 'Python Foundations & Automation',
    url: 'https://manifoldailearning.com/services/python-automation-for-agentic-ai-mlops',
    kind: 'Self-paced · Foundation',
    pitch:
      'Build independence with Python, API calls and automation — the foundation under every Agentic AI, MLOps and FDE role.',
    cta: 'Strengthen your Python',
    topics: ['machine-learning-and-data-science', 'mlops'],
    match: /python|numpy|pandas|matplotlib|jupyter|api/i,
  },
];

/** Shown when nothing matches (e.g. a general motivation Short). */
export const DEFAULT_PRODUCTS = ['enterprise-mastery', 'interview-playbook', 'ai-architect'];

export const withUtm = (url: string, campaign: string, content?: string) => {
  const u = new URL(url);
  u.searchParams.set('utm_source', 'resources');
  u.searchParams.set('utm_medium', 'web');
  u.searchParams.set('utm_campaign', campaign);
  if (content) u.searchParams.set('utm_content', content.slice(0, 80));
  return u.toString();
};
