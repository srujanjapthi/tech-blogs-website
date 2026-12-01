import type { Module } from '@/content/types';

export const aiSystems: Module = {
  id: 'ai-systems',
  title: "Systems for the AI Era",
  summary: "How products built on large language models are served, grounded in data, and given tools.",
  lessons: [
    {
      slug: 'serving-llms',
      title: "Serving Large Language Models",
      summary: "GPUs, batching, KV caches and token streaming: what it takes to answer a prompt.",
      level: 'advanced',
      minutes: 19,
      load: () => import('./serving-llms'),
    },
    {
      slug: 'rag-and-vector-search',
      title: "RAG and Vector Search",
      summary: "Grounding answers in your own data with embeddings and vector databases.",
      level: 'advanced',
      minutes: 16,
      load: () => import('./rag-and-vector-search'),
    },
    {
      slug: 'ai-agents-and-tool-execution',
      title: "AI Agents and Tool Execution",
      summary: "Letting a model call tools and run code safely: loops, sandboxes and guardrails.",
      level: 'advanced',
      minutes: 18,
      load: () => import('./ai-agents-and-tool-execution'),
    },
  ],
};
