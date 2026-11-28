export type Topic = {
  slug: string;
  name: string;
  /** H1 + <title> for the topic page. */
  heading: string;
  /** Intro paragraph shown on the topic page and used as its meta description. */
  intro: string;
  /** Search phrases this topic should rank for; shown on pages and used in structured data. */
  keywords: string[];
  /** Matched against the video title, curated tags and series names. */
  match: RegExp;
};

export const TOPICS: Topic[] = [
  {
    slug: 'agentic-ai',
    keywords: ["agentic AI", "AI agents explained", "agentic AI tutorial", "how AI agents work", "agentic AI course free", "agentic AI for engineers", "agentic AI 2026"],
    name: 'Agentic AI',
    heading: 'Agentic AI Videos: From Fundamentals to Production',
    intro:
      'Everything on Agentic AI in one place — what agents are (and are not), how they work, the building blocks, and how experienced engineers take them from first build to production.',
    match: /agentic|\bai agents?\b|\bagents?\b|chatbot|launchpad/i,
  },
  {
    slug: 'agentic-ai-interview-prep',
    keywords: ["agentic AI interview questions", "AI engineer interview questions", "GenAI interview questions", "LLM interview questions", "AI agent interview questions and answers", "senior AI engineer interview"],
    name: 'Interview Prep',
    heading: 'Agentic AI Interview Questions & Prep Videos',
    intro:
      'Real Agentic AI and GenAI interview questions, worked answers and the reasoning senior interviewers look for — for engineers preparing for AI engineer, AI architect and experienced-hire interviews.',
    match: /interview|interviewer|hiring manager|experienced hire|answer like|senior engineers? fail/i,
  },
  {
    slug: 'ai-system-design',
    keywords: ["AI system design", "LLM system design interview", "agentic AI architecture", "AI architect", "GenAI system design", "design an AI agent for production"],
    name: 'System Design',
    heading: 'AI & Agentic System Design Videos',
    intro:
      'How to design agentic and LLM systems that hold up in production: architecture trade-offs, failure boundaries, cost and latency budgets, and design walkthroughs for real use cases.',
    match: /system design|architect|design an?\b|design (a|the|your)|what breaks first|trade-?off|scalab/i,
  },
  {
    slug: 'production-agents',
    keywords: ["AI agents in production", "deploy AI agents", "production-ready AI agents", "agent reliability", "LLM guardrails", "AI agent cost optimization", "agent latency"],
    name: 'Production Agents',
    heading: 'Production-Ready Agentic AI: Deployment, Reliability & Guardrails',
    intro:
      'Moving agents from POC to production: deployment choices, guardrails, reliability, cost control, incident stories and the engineering practices that separate shipped systems from demos.',
    match: /production|deploy|poc|guardrail|reliab|latency|incident|failed|failure|fail\b|cost(ing)?|\$\d|safe to|retr(y|ied|ies)|refund|loops?\b|boundar|uptime|3am|breaks|getting worse|end ?point|structured output|validate/i,
  },
  {
    slug: 'agent-ops',
    keywords: ["AgentOps", "AI agent monitoring", "LLM observability", "agent tracing", "AI agent debugging in production"],
    name: 'Agent Ops',
    heading: 'Agentic AI Ops: Monitoring, Observability & Operations',
    intro:
      'Running agents after launch: monitoring, tracing, observability, drift, silent tool errors and the operational loops that keep agent systems healthy.',
    match: /\bops\b|agentops|agentic ai ops|monitor|observab|tracing|telemetry|drift|silent tool/i,
  },
  {
    slug: 'evals-and-testing',
    keywords: ["LLM evaluation", "AI agent evals", "how to test AI agents", "LLM evals tutorial", "golden dataset", "RAG evaluation"],
    name: 'Evals & Testing',
    heading: 'Evaluating & Testing AI Agents',
    intro:
      'How production teams evaluate and test LLM agents: evals, rubrics, golden datasets, regression tests and how to tell whether an agent is actually reliable.',
    match: /\bevals?\b|evaluat|testing|tests?\b|golden dataset|rubric|benchmark|reliable\?/i,
  },
  {
    slug: 'rag',
    keywords: ["RAG tutorial", "retrieval augmented generation", "production RAG", "RAG vs agents", "reranker", "vector database", "RAG system design"],
    name: 'RAG',
    heading: 'RAG (Retrieval-Augmented Generation) Videos',
    intro:
      'Retrieval-augmented generation done properly: when you need RAG and when you do not, chunking, embeddings, vector search, reranking and production RAG architecture.',
    match: /\brag\b|retrieval|vector|embedding|rerank|chunking|knowledge base/i,
  },
  {
    slug: 'agent-memory',
    keywords: ["AI agent memory", "long-term memory for agents", "LangGraph memory", "agent memory architecture"],
    name: 'Agent Memory',
    heading: 'Agent Memory Architecture Videos',
    intro:
      'Short-term and long-term memory for agents — what to store, what it costs, and why most agents need far less memory than you think.',
    match: /memory/i,
  },
  {
    slug: 'agent-patterns-and-tools',
    keywords: ["agent design patterns", "multi-agent systems", "planner worker pattern", "MCP model context protocol", "tool calling", "A2A protocol", "LangGraph"],
    name: 'Patterns, Tools & MCP',
    heading: 'Agent Design Patterns, Tool Calling, MCP & Multi-Agent Systems',
    intro:
      'Agent design patterns that work: planner–worker, orchestration, multi-agent systems, tool calling, MCP and A2A — with the failure modes each one introduces.',
    match: /pattern|planner|orchestrat|multi-?agent|\bmcp\b|\ba2a\b|tool call|tool use|\btools?\b|workflow|system prompt|prompt/i,
  },
  {
    slug: 'ai-governance-and-safety',
    keywords: ["AI agent governance", "agentic AI security", "human in the loop", "AI agent permissions", "AI guardrails", "audit logging for AI agents"],
    name: 'Governance & Safety',
    heading: 'Agentic AI Governance, Safety & Security',
    intro:
      'Keeping agents safe and accountable: policies, permissions, approvals, human-in-the-loop, audit logging, guardrails and the governance layer production agent systems need.',
    match: /governance|polic(y|ies)|permission|approval|human[- ]in[- ]the[- ]loop|audit|safety|\bsafe\b|guardrail|secur|nemoclaw|compliance/i,
  },
  {
    slug: 'nvidia-ncp-aai',
    keywords: ["NVIDIA NCP-AAI", "NCP-AAI exam", "NVIDIA Agentic AI certification", "NCP-AAI study guide", "NCP-AAI practice questions"],
    name: 'NVIDIA NCP-AAI',
    heading: 'NVIDIA NCP-AAI (Agentic AI Professional) Exam Prep',
    intro:
      'Free preparation for the NVIDIA Certified Professional – Agentic AI (NCP-AAI) exam: what to study, how the exam thinks, and practice questions.',
    match: /ncp|nvidia/i,
  },
  {
    slug: 'claude-code',
    keywords: ["Claude Code", "Claude Code tutorial", "Claude certified developer", "Claude certification exam", "Anthropic Claude for developers"],
    name: 'Claude Code',
    heading: 'Claude Code & Claude Developer Videos',
    intro:
      'Using Claude Code and Claude as a developer: foundations, workflows and certification prep for building with Anthropic’s tools.',
    match: /claude|claud certified|anthropic/i,
  },
  {
    slug: 'certifications',
    keywords: ["AI certification", "NVIDIA certification prep", "Claude certification", "TensorFlow Developer Certificate", "AI exam preparation"],
    name: 'Certifications',
    heading: 'AI Certification Prep Videos',
    intro:
      'Exam strategy and practice for AI certifications — NVIDIA NCP-AAI, Claude developer certification, TensorFlow Developer Certificate and more.',
    match: /certif|exam|ncp/i,
  },
  {
    slug: 'forward-deployed-engineer',
    keywords: ["forward deployed engineer", "forward deployed AI engineer", "FDE interview", "what is a forward deployed engineer", "FDE role"],
    name: 'Forward Deployed Engineer',
    heading: 'Forward Deployed AI Engineer (FDE) Videos',
    intro:
      'What the Forward Deployed AI Engineer role really involves, how to prepare for it, and how experienced engineers can position themselves for FDE roles.',
    match: /forward deployed|\bfde\b/i,
  },
  {
    slug: 'ai-career-transition',
    keywords: ["how to switch to AI", "career transition to AI engineer", "agentic AI roadmap", "AI career for software engineers", "DevOps to AI", "AI portfolio projects"],
    name: 'Career Transition',
    heading: 'Switching into Agentic AI: Career Guidance for Engineers',
    intro:
      'For working engineers moving into GenAI and Agentic AI: what to learn first, portfolios that senior roles respect, job-switch strategy and honest career advice.',
    match: /career|\bjobs?\b|resume|portfolio|switch|transition|layoff|salary|regret|learn before|roadmap|developer|prerequisite|beginner|getting started|proof of work|\brole|experience|years in|engineer to|devops|\bsre\b|tester|java|behind|stuck|fresher|hours a week|how long|learn agentic|right order|study guide|mentor|senior|explain (your|it|the)|rejected|candidate|too late|maths|without coding|managers?\b|first step|journey|tutorials/i,
  },
  {
    slug: 'genai-and-llms',
    keywords: ["generative AI", "LLM fundamentals", "large language models explained", "transformers explained", "tokens and context window", "fine-tuning LLMs"],
    name: 'GenAI & LLMs',
    heading: 'Generative AI & LLM Fundamentals Videos',
    intro:
      'Generative AI and large language model fundamentals — transformers, embeddings, prompting, fine-tuning and how LLM APIs behave as distributed systems.',
    match: /\bllms?\b|llmops|gpt|generative ai|\bgenai\b|gen ai|transformer|fine-?tun|language model|openai|gemini|langchain|langgraph|deep agents|tokens?\b|context window|temperature|structured output|json/i,
  },
  {
    slug: 'mlops',
    keywords: ["MLOps tutorial", "MLOps end to end project", "MLOps for DevOps engineers", "model deployment", "Docker for machine learning", "LLMOps"],
    name: 'MLOps',
    heading: 'MLOps Tutorials & Projects',
    intro:
      'End-to-end MLOps: packaging and deploying ML models, Docker, CI/CD for ML, model monitoring and live MLOps projects — including MLOps for DevOps engineers.',
    match: /mlops|ml ops|docker|kubernetes|mlflow|kubeflow|sagemaker|machine learning deployment|model deployment|ci\/cd|\bec2\b|\baws\b/i,
  },
  {
    slug: 'machine-learning-and-data-science',
    keywords: ["machine learning tutorial", "Python for data science", "NumPy tutorial", "Pandas tutorial", "PyTorch tutorial", "deep learning tutorial"],
    name: 'ML & Data Science',
    heading: 'Machine Learning, Deep Learning & Data Science Tutorials',
    intro:
      'Hands-on machine learning, deep learning and data science with Python — NumPy, Pandas, Matplotlib, PyTorch, TensorFlow, linear algebra and object detection.',
    match: /machine learning|deep learning|pytorch|tensorflow|numpy|pandas|matplotlib|data scien|data analysis|linear algebra|object detection|neural|python|scikit|regression|classification|\bpca\b|principal component|conv2d|computer vision|kaggle|colab|excel/i,
  },
];
