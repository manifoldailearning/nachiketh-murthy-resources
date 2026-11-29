export type Topic = {
  slug: string;
  name: string;
  /** H1 + <title> for the topic page. */
  heading: string;
  /** Intro paragraph shown on the topic page and used as its meta description. */
  intro: string;
  /** Short keyword label appended to video page titles that lack the keyword. */
  seoLabel: string;
  /** Search phrases this topic should rank for; shown on pages and used in structured data. */
  keywords: string[];
  /** Matched against the video title, curated tags and series names. */
  match: RegExp;
};

export const TOPICS: Topic[] = [
  {
    slug: 'agentic-ai',
    keywords: ["agentic ai", "agentic ai course", "agentic ai tutorial", "agentic ai full course", "agentic ai for beginners", "ai agents explained", "ai agents course", "ai agents tutorial", "agentic ai explained", "agentic ai examples"],
    seoLabel: 'Agentic AI Tutorial',
    name: 'Agentic AI',
    heading: "Agentic AI Tutorial & Free Course: From Fundamentals to Production",
    intro:
      'Everything on Agentic AI in one place — what agents are (and are not), how they work, the building blocks, and how experienced engineers take them from first build to production.',
    match: /agentic|\bai agents?\b|\bagents?\b|chatbot|launchpad/i,
  },
  {
    slug: 'agentic-ai-projects',
    keywords: ["agentic ai projects","ai agent projects","agentic ai projects for beginners","ai engineer projects","build ai agent","ai agent development","end to end agentic ai project"],
    seoLabel: 'Agentic AI Projects',
    name: 'Projects & Builds',
    heading: "Agentic AI Projects: Build AI Agents End to End",
    intro:
      'Hands-on builds you can follow and adapt: real agentic AI projects, from a first agent to production-style systems — with the decisions explained, not just the code.',
    match: /\bprojects?\b|build (a|an|your)|end.to.end|step.by.step|from scratch|let'?s build|live build/i,
  },
  {
    slug: 'langgraph-and-mcp',
    keywords: ["langgraph","langgraph tutorial","langgraph agents","mcp","model context protocol","mcp server","mcp tutorial","langgraph memory"],
    seoLabel: 'LangGraph & MCP Tutorial',
    name: 'LangGraph & MCP',
    heading: "LangGraph & MCP Tutorials: Building Agents with Tools",
    intro:
      'Practical LangGraph and Model Context Protocol (MCP) walkthroughs: wiring tools into agents, state and memory in LangGraph, and what changes when you take them to production.',
    match: /langgraph|\bmcp\b|model context protocol/i,
  },
  {
    slug: 'agentic-ai-interview-prep',
    keywords: ["agentic ai interview questions", "agentic ai interview questions and answers", "ai engineer interview questions", "llm interview questions", "genai interview questions", "langgraph interview questions", "ai engineer interview experience", "ai interview guide"],
    seoLabel: 'Agentic AI Interview Questions',
    name: 'Interview Prep',
    heading: "Agentic AI & AI Engineer Interview Questions (with Answers)",
    intro:
      'Real Agentic AI and GenAI interview questions, worked answers and the reasoning senior interviewers look for — for engineers preparing for AI engineer, AI architect and experienced-hire interviews.',
    match: /interview|interviewer|hiring manager|experienced hire|answer like|senior engineers? fail/i,
  },
  {
    slug: 'ai-system-design',
    keywords: ["ai system design", "ai system design interview", "ai system design interview questions", "ai system design course", "agentic ai system design", "llm system design", "ai agent architecture", "ai system design mock interview", "ai system design tutorial"],
    seoLabel: 'AI System Design',
    name: 'System Design',
    heading: "AI System Design & Agentic AI System Design: Interview Questions and Walkthroughs",
    intro:
      'How to design agentic and LLM systems that hold up in production: architecture trade-offs, failure boundaries, cost and latency budgets, and design walkthroughs for real use cases.',
    match: /system design|\barchitects?\b|(ai|agent|agentic|llm|rag|production|enterprise|\d-layer) architecture|design an?\b|design (a|the|your)|what breaks first|trade-?off|scalab/i,
  },
  {
    slug: 'production-agents',
    keywords: ["ai agents in production", "deploy ai agents", "production-ready ai agents", "agent reliability", "ai agent cost", "llm guardrails", "ai agent failures"],
    seoLabel: 'AI Agents in Production',
    name: 'Production Agents',
    heading: "AI Agents in Production: Deploying Reliable, Cost-Controlled Agents",
    intro:
      'Moving agents from POC to production: deployment choices, guardrails, reliability, cost control, incident stories and the engineering practices that separate shipped systems from demos.',
    match: /production|deploy|poc|guardrail|reliab|latency|incident|failed|failure|fail\b|cost(ing)?|\$\d|safe to|retr(y|ied|ies)|refund|loops?\b|boundar|uptime|3am|breaks|getting worse|end ?point|structured output|validate/i,
  },
  {
    slug: 'agent-ops',
    keywords: ["llm observability", "llm observability tools", "agentops", "ai agent monitoring", "llm evaluation and observability", "agent tracing", "agentic ai ops"],
    seoLabel: 'LLM Observability',
    name: 'Agent Ops',
    heading: "LLM Observability & AgentOps: Monitoring AI Agents in Production",
    intro:
      'Running agents after launch: monitoring, tracing, observability, drift, silent tool errors and the operational loops that keep agent systems healthy.',
    match: /\bops\b|agentops|agentic ai ops|monitor|observab|tracing|telemetry|drift|silent tool/i,
  },
  {
    slug: 'evals-and-testing',
    keywords: ["llm evaluation", "llm evaluation metrics", "llm evals", "llm evaluation framework", "ai agent evaluation", "ai agent testing", "llm evaluation in production", "llm evaluation interview questions", "rag evaluation"],
    seoLabel: 'LLM Evaluation',
    name: 'Evals & Testing',
    heading: "LLM Evaluation & AI Agent Evals: Metrics, Frameworks and Testing",
    intro:
      'How production teams evaluate and test LLM agents: evals, rubrics, golden datasets, regression tests and how to tell whether an agent is actually reliable.',
    match: /\bevals?\b|evaluat|\btesting\b|\btests?\b|golden dataset|rubric|benchmark|reliable\?/i,
  },
  {
    slug: 'rag',
    keywords: ["rag tutorial", "rag tutorial for beginners", "production rag", "retrieval augmented generation", "vector database", "reranker in rag", "rag llm", "rag interview questions"],
    seoLabel: 'RAG Tutorial',
    name: 'RAG',
    heading: "RAG Tutorial: Retrieval-Augmented Generation from Basics to Production",
    intro:
      'Retrieval-augmented generation done properly: when you need RAG and when you do not, chunking, embeddings, vector search, reranking and production RAG architecture.',
    match: /\brag\b|retrieval|vector|embedding|rerank|chunking|knowledge base/i,
  },
  {
    slug: 'agent-memory',
    keywords: ["ai agent memory", "agent memory", "langgraph memory", "long term memory for ai agents", "agent memory architecture"],
    seoLabel: 'AI Agent Memory',
    name: 'Agent Memory',
    heading: "AI Agent Memory: Short-Term, Long-Term and LangGraph Memory",
    intro:
      'Short-term and long-term memory for agents — what to store, what it costs, and why most agents need far less memory than you think.',
    match: /memory/i,
  },
  {
    slug: 'agent-patterns-and-tools',
    keywords: ["ai agent design patterns", "ai agent architecture", "agentic workflows", "multi agent systems", "model context protocol", "tool calling", "ai agent orchestration", "agentic ai architecture"],
    seoLabel: 'AI Agent Design Patterns',
    name: 'Patterns, Tools & MCP',
    heading: "AI Agent Design Patterns, Architecture, MCP & Multi-Agent Systems",
    intro:
      'Agent design patterns that work: planner–worker, orchestration, multi-agent systems, tool calling, MCP and A2A — with the failure modes each one introduces.',
    match: /pattern|planner|orchestrat|multi-?agent|\bmcp\b|\ba2a\b|tool call|tool use|\btools?\b|workflow|system prompt|prompt/i,
  },
  {
    slug: 'ai-governance-and-safety',
    keywords: ["ai governance", "ai guardrails", "ai agent security", "agentic ai security", "human in the loop ai", "ai agent permissions"],
    seoLabel: 'AI Governance & Guardrails',
    name: 'Governance & Safety',
    heading: "AI Agent Governance, Guardrails & Security",
    intro:
      'Keeping agents safe and accountable: policies, permissions, approvals, human-in-the-loop, audit logging, guardrails and the governance layer production agent systems need.',
    match: /governance|polic(y|ies)|permission|approval|human[- ]in[- ]the[- ]loop|audit|safety|\bsafe\b|guardrail|secur|nemoclaw|compliance/i,
  },
  {
    slug: 'nvidia-ncp-aai',
    keywords: ["nvidia ncp-aai", "ncp-aai", "nvidia agentic ai certification", "nvidia ncp aai study guide", "ncp aai exam", "nvidia ncp aai course", "ncp aai worth it", "ncp aai practice questions"],
    seoLabel: 'NCP-AAI Exam Prep',
    name: 'NVIDIA NCP-AAI',
    heading: "NVIDIA NCP-AAI Certification: Study Guide, Exam Prep & Practice Questions",
    intro:
      'Free preparation for the NVIDIA Certified Professional – Agentic AI (NCP-AAI) exam: what to study, how the exam thinks, and practice questions.',
    match: /ncp|agentic ai professional/i,
  },
  {
    slug: 'claude-code',
    keywords: ["claude code", "claude code tutorial", "claude code certification", "claude certified developer", "claude code setup", "claude code cli", "agentic ai claude"],
    seoLabel: 'Claude Code & Claude Certification',
    name: 'Claude Code',
    heading: "Claude Code Tutorial & Claude Certification Prep",
    intro:
      'Using Claude Code and Claude as a developer: foundations, workflows and certification prep for building with Anthropic’s tools.',
    match: /claude|claud certified|anthropic/i,
  },
  {
    slug: 'certifications',
    keywords: ["agentic ai certification", "nvidia certification", "nca-genl", "claude certification", "tensorflow developer certificate", "ai certification exam prep"],
    seoLabel: 'AI Certification Prep',
    name: 'Certifications',
    heading: "AI Certification Prep: NVIDIA NCP-AAI, NCA-GENL, Claude & TensorFlow",
    intro:
      'Exam strategy and practice for AI certifications — NVIDIA NCP-AAI, Claude developer certification, TensorFlow Developer Certificate and more.',
    match: /certif|exam|ncp|nvidia|nca-?genl/i,
  },
  {
    slug: 'forward-deployed-engineer',
    keywords: ["forward deployed engineer", "forward deployed ai engineer", "forward deployed engineer roadmap", "forward deployed engineer interview questions", "forward deployed engineer course", "forward deployed engineer vs ai engineer", "forward deployed engineer meaning", "forward deployed engineer roles and responsibilities"],
    seoLabel: 'Forward Deployed Engineer',
    name: 'Forward Deployed Engineer',
    heading: "Forward Deployed Engineer (FDE): Meaning, Roadmap & Interview Questions",
    intro:
      'What the Forward Deployed AI Engineer role really involves, how to prepare for it, and how experienced engineers can position themselves for FDE roles.',
    match: /forward deployed|\bfde\b/i,
  },
  {
    slug: 'ai-career-transition',
    keywords: ["ai engineer roadmap", "agentic ai roadmap", "agentic ai roadmap 2026", "how to become ai engineer", "software engineer to ai engineer", "agentic ai roadmap for beginners", "ai agent roadmap", "agentic ai jobs"],
    seoLabel: 'AI Engineer Roadmap',
    name: 'Career Transition',
    heading: "AI Engineer Roadmap: Switching into Agentic AI as an Experienced Engineer",
    intro:
      'For working engineers moving into GenAI and Agentic AI: what to learn first, portfolios that senior roles respect, job-switch strategy and honest career advice.',
    match: /career|\bjobs?\b|resume|portfolio|switch|transition|layoff|salary|regret|learn before|roadmap|developer|prerequisite|beginner|getting started|proof of work|\brole|experience|years in|engineer to|devops|\bsre\b|tester|java|behind|stuck|fresher|hours a week|how long|learn agentic|right order|study guide|mentor|senior|explain (your|it|the)|rejected|candidate|too late|maths|without coding|managers?\b|first step|journey|tutorials/i,
  },
  {
    slug: 'genai-and-llms',
    keywords: ["llm tutorial", "llm fundamentals", "llm course", "generative ai", "llm vs generative ai", "transformers explained", "fine tuning llm", "prompt engineering"],
    seoLabel: 'LLM Tutorial',
    name: 'GenAI & LLMs',
    heading: "LLM Tutorial & Generative AI Fundamentals",
    intro:
      'Generative AI and large language model fundamentals — transformers, embeddings, prompting, fine-tuning and how LLM APIs behave as distributed systems.',
    match: /\bllms?\b|llmops|gpt|generative ai|\bgenai\b|gen ai|transformer|fine-?tun|language model|openai|gemini|langchain|langgraph|deep agents|tokens?\b|context window|temperature|structured output|json/i,
  },
  {
    slug: 'mlops',
    keywords: ["mlops", "mlops tutorial", "mlops course", "mlops full course", "mlops tutorial for beginners", "mlops roadmap", "mlops interview questions", "mlops and llmops"],
    seoLabel: 'MLOps Tutorial',
    name: 'MLOps',
    heading: "MLOps Tutorial & Free MLOps Course (with LLMOps)",
    intro:
      'End-to-end MLOps: packaging and deploying ML models, Docker, CI/CD for ML, model monitoring and live MLOps projects — including MLOps for DevOps engineers.',
    match: /mlops|ml ops|docker|kubernetes|mlflow|kubeflow|sagemaker|machine learning deployment|model deployment|ci\/cd|\bec2\b|\baws\b/i,
  },
  {
    slug: 'machine-learning-and-data-science',
    keywords: ["machine learning tutorial", "deep learning tutorial", "tensorflow tutorial", "pytorch tutorial", "python for data science", "numpy tutorial", "pandas tutorial"],
    seoLabel: 'Machine Learning Tutorial',
    name: 'ML & Data Science',
    heading: "Machine Learning, Deep Learning & Python for Data Science Tutorials",
    intro:
      'Hands-on machine learning, deep learning and data science with Python — NumPy, Pandas, Matplotlib, PyTorch, TensorFlow, linear algebra and object detection.',
    match: /machine learning|deep learning|pytorch|tensorflow|numpy|pandas|matplotlib|data scien|data analysis|linear algebra|object detection|neural|python|scikit|regression|classification|\bpca\b|principal component|conv2d|computer vision|kaggle|colab|excel/i,
  },
];
