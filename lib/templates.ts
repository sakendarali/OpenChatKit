import { PromptTemplate } from '@/types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'code-review',
    title: 'Code Review & Security Audit',
    description: 'Review code for performance bottlenecks, edge cases, and vulnerabilities.',
    category: 'Development',
    prompt: `Please perform a thorough code review and security audit on the following code snippet. Analyze:
1. Potential vulnerabilities (OWASP top 10, sanitization, memory safety)
2. Performance and algorithmic complexity
3. Best practices, readability, and idiomatic modern conventions
4. Specific recommendations with refactored examples

Here is the code:\n`,
  },
  {
    id: 'system-architecture',
    title: 'System Architecture Design',
    description: 'Design a resilient, scalable cloud architecture for a modern system.',
    category: 'Architecture',
    prompt: `Act as a principal software architect. Design a high-availability, fault-tolerant system architecture for:
[Describe your system/requirements]

Please specify:
1. Microservices or modular monolith breakdown
2. Data storage strategy (OLTP, caching, event streaming)
3. API design (REST/gRPC/GraphQL)
4. Failure scenarios and mitigation strategies`,
  },
  {
    id: 'explain-concept',
    title: 'Explain Complex Concept',
    description: 'Break down an intricate technical or scientific subject with analogies.',
    category: 'Learning',
    prompt: `Explain the concept of [insert topic, e.g. Quantum Computing, Raft Consensus, CRDTs] in three levels of depth:
1. Simple ELI5 explanation with a real-world intuitive analogy
2. Technical breakdown explaining mechanics and state transitions
3. Real-world trade-offs, edge cases, and modern production applications`,
  },
  {
    id: 'sql-optimize',
    title: 'SQL Query Optimization',
    description: 'Analyze slow database queries, suggest indexes, and optimize execution.',
    category: 'Database',
    prompt: `Analyze and optimize the following SQL query. Explain:
1. Cost bottlenecks and sequential scans
2. Recommended compound indexes with column ordering
3. Rewritten, optimized query with CTEs or proper joins if applicable

Query:\n`,
  },
];
