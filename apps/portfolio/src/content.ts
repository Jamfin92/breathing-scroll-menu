/**
 * Placeholder portfolio content — swap in your real work.
 * Each section is data-only; sections/*.tsx pour it into the shared shell.
 */

export interface Project {
  name: string;
  blurb: string;
  tech: string[];
  link?: string;
}

export const PROJECTS: Project[] = [
  {
    name: "Latent Cartographer",
    blurb:
      "Interactive atlas of embedding spaces — cluster, label and fly through 100M vectors in the browser.",
    tech: ["PyTorch", "UMAP", "WebGPU", "React"],
    link: "#",
  },
  {
    name: "Sous-Chef",
    blurb:
      "Agentic meal-planning assistant that negotiates pantry inventory, budget and macros with tool-calling LLMs.",
    tech: ["Claude API", "FastAPI", "Postgres"],
    link: "#",
  },
  {
    name: "Drift Sentinel",
    blurb:
      "Production model-monitoring pipeline: shadow deployments, live drift metrics, one-click rollback.",
    tech: ["Kafka", "Evidently", "Grafana", "K8s"],
    link: "#",
  },
  {
    name: "Whisper Patch",
    blurb: "Fine-tuned ASR for radio chatter with 40% WER reduction on noisy in-domain audio.",
    tech: ["Whisper", "LoRA", "CUDA"],
    link: "#",
  },
];

export interface ResearchEntry {
  title: string;
  status: string;
  summary: string;
}

export const RESEARCH: ResearchEntry[] = [
  {
    title: "Sparse Autoencoders for Feature Steering",
    status: "PREPRINT · 2026",
    summary:
      "Probing whether SAE-derived features survive fine-tuning, and what that means for steering reliability.",
  },
  {
    title: "Curriculum Distillation for Small Reasoners",
    status: "IN PROGRESS",
    summary:
      "Teaching 3B models chain-of-thought by staging teacher traces from easy to adversarial.",
  },
  {
    title: "Benchmark Rot in Public Evals",
    status: "BLOG SERIES",
    summary:
      "Longitudinal study of contamination and score inflation across popular LLM leaderboards.",
  },
];

export interface StackGroup {
  group: string;
  items: string[];
}

export const STACK: StackGroup[] = [
  { group: "Models", items: ["PyTorch", "JAX", "Transformers", "vLLM", "LoRA/PEFT"] },
  { group: "Infra", items: ["Kubernetes", "Ray", "Kafka", "Terraform", "AWS/GCP"] },
  { group: "Data", items: ["Postgres", "DuckDB", "Spark", "dbt", "Airflow"] },
  { group: "Languages", items: ["Python", "TypeScript", "Rust", "SQL", "CUDA C++"] },
];

export interface Interest {
  title: string;
  note: string;
}

export const INTERESTS: Interest[] = [
  { title: "JRPG UI design", note: "This site is one long love letter to Metaphor's menus." },
  { title: "Analog synthesizers", note: "Patch cables are just differentiable programming for audio." },
  { title: "Bouldering", note: "V4 on a good day. Gradient descent with skin in the game." },
  { title: "Film photography", note: "Slow feedback loops as an antidote to fast ones." },
];

export interface TimelineEvent {
  year: string;
  event: string;
}

export const ABOUT = {
  paragraphs: [
    "I'm an AI engineer who likes the whole stack — from tokenizer quirks to GPU bin-packing to the UX where a model finally meets a person.",
    "I've shipped ML systems at startups and scale-ups, led evals that killed bad launches, and I believe production telemetry is the best research instrument we have.",
    "Currently obsessed with interpretability tooling and making small models punch above their weight.",
  ],
  timeline: [
    { year: "2026", event: "Deep in interpretability tooling & this portfolio" },
    { year: "2024", event: "Senior ML engineer — LLM platform team" },
    { year: "2022", event: "ML engineer — recommender systems at scale" },
    { year: "2020", event: "First neural net in production. Nobody noticed. Perfect." },
  ] satisfies TimelineEvent[],
};

export interface ContactChannel {
  channel: string;
  value: string;
  href: string;
}

export const CONTACT: ContactChannel[] = [
  { channel: "Email", value: "jamfin92@gmail.com", href: "mailto:jamfin92@gmail.com" },
  { channel: "GitHub", value: "github.com/jamfin92", href: "https://github.com/jamfin92" },
  { channel: "LinkedIn", value: "linkedin.com/in/jamfin92", href: "https://linkedin.com/in/jamfin92" },
];
