// Web résumé option: the June 2026 PDF résumé as text, without the phone number. Wording is Neel's, verbatim, except "Amazon 10,000" (comma added by Neel, 2026-12-07; the PDF still reads 10000).
// `flag`: the line makes a claim content/evidence.json has no README source for (CONTENT_SOURCES.md, "Claims that must not appear"); Neel decides.
export type Item = { text: string; flag?: string };
export const resume = {
  name: 'Neel Kachhadia',
  contact: [
    { label: 'neel1234kachhadia@gmail.com', href: 'mailto:neel1234kachhadia@gmail.com' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/neelkachhadia' },
    { label: 'GitHub', href: 'https://github.com/neel-kachhadia' },
  ],
  place: 'Mumbai, India',
  education: { school: 'Dwarkadas J. Sanghvi College of Engineering: Mumbai', when: '2024 – 2028', degree: 'B.Tech, Electronics & Telecommunication · Honours in VLSI' },
  projects: [
    {
      name: 'Equity Research Platform', links: [{ label: 'GitHub', href: 'https://github.com/Neel-Kachhadia/Equity-research-platform' }],
      stack: 'React · FastAPI · LangGraph · Python · Tailwind CSS · AWS (EC2, S3)',
      items: [
        { text: 'Architected an AI-powered equity research platform processing live market data streams and delivering scalable, low-latency financial insights.' },
        { text: 'Built a modular FastAPI microservice integrated with LangGraph for multi-step AI reasoning workflows; implemented RAG pipelines for contextual market data retrieval, consumed multiple REST APIs for live market data ingestion, and fine-tuned LLM behaviour to reduce hallucinations in stock analysis outputs.', flag: 'fine-tuned to reduce hallucinations' },
        { text: 'Designed a stateless processing pipeline for high-frequency financial data, enabling high-throughput processing under sustained load.' },
        { text: 'Deployed cloud infrastructure on AWS EC2/S3 supporting concurrent API requests with consistent low-latency backend services.' },
        { text: 'Surfaced context-aware LLM investment recommendations through interactive React dashboards with Recharts, enabling real-time portfolio analysis and stock visualisation.' },
      ] as Item[],
    },
    {
      name: 'NeuroFin: AI Financial Assistant', links: [{ label: 'GitHub', href: 'https://github.com/Neel-Kachhadia/NeuroFin' }, { label: 'Demo (System Walkthrough)', href: 'https://youtu.be/e44duKUrC7k' }],
      stack: 'React · Python · LangGraph · AWS Lambda · S3',
      items: [
        { text: 'Architected an agentic AI financial assistant using React and LangGraph; implemented RAG pipelines for grounded financial reasoning, integrated multiple REST APIs for financial data, and fine-tuned chatbot behaviour to reduce hallucinations, enabling reliable conversational forecasting across budgeting, investments, tax optimisation, and goal tracking.', flag: 'fine-tuned to reduce hallucinations' },
        { text: 'Designed a behaviour-based recommendation engine adapting to user spending patterns, improving forecast personalisation over time.' },
        { text: 'Implemented an adaptive feedback loop enabling the model to self-correct predictions, measurably reducing recommendation drift across sessions.', flag: '"measurably": no measurement in the README' },
        { text: 'Containerised with Docker and deployed serverless backend on AWS Lambda with S3-backed persistence, achieving sub-200ms latency under concurrent load.', flag: 'sub-200ms: no measurement in the README' },
        { text: "Integrated a festive financial planning module and expense classification engine, extending the assistant's decision-support coverage beyond standard budgeting workflows." },
      ] as Item[],
    },
    {
      name: 'Mentora: AI Mentor-Mentee Platform', links: [{ label: 'GitHub', href: 'https://github.com/Neel-Kachhadia/Mentore-Mentee-Platform' }],
      stack: 'Next.js 14 · TypeScript · Prisma ORM · PostgreSQL · OpenAI API',
      items: [
        { text: 'Built an LLM-powered mentor-mentee matching platform using Next.js 14 and Prisma ORM, sending structured user profile data to an LLM API for compatibility scoring and ranking.' },
        { text: 'Implemented a real-time bidirectional chat system supporting concurrent mentor-mentee sessions with low-latency message delivery.' },
        { text: "Generated personalised learning paths dynamically using LLM outputs, adapting recommendations to each user's skill level, progress, and stated goals." },
      ] as Item[],
    },
  ],
  skills: [
    ['Languages', 'Python, JavaScript, TypeScript, C++'], ['Frontend', 'React, Tailwind CSS, Framer Motion, Next.js'], ['Backend', 'FastAPI, Node.js, Express.js, PostgreSQL'],
    ['AI / ML', 'LangGraph, OpenAI APIs, Pandas, NumPy, RAG'], ['Cloud', 'AWS, Firebase, GCP'], ['Tools', 'Git, GitHub, Docker, VS Code'],
  ],
  achievements: [
    'Amazon 10,000 AI Ideas Challenge: Selected as top 300 semi-finalist from 115 countries and 10,000+ submissions, built and deployed a prototype app on AWS Free Tier as part of the judging process.',
    'Mumbai Hacks: Conceived and shipped a full-stack AI product at Mumbai Hacks 2024, competing among 3,000+ participants across 300+ teams.',
    'Odoo Hackathon: Delivered an ERP-adjacent feature suite end-to-end within competitive time constraints.',
  ],
};
