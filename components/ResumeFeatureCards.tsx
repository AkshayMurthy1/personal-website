export type ResumeFeature = {
  eyebrow: string;
  title: string;
  description: string;
  tags: string[];
};

export const resumeFeatures: ResumeFeature[] = [
  {
    eyebrow: "research",
    title: "Volatility forecasting with deep learning",
    description:
      "Compared volatility proxies for ETF forecasting with RNNs, presented at IEEE MIT URTC, and extended work to time-series forecasting venues.",
    tags: ["RNNs", "finance", "time series"],
  },
  {
    eyebrow: "project",
    title: "Physics-informed ML exploration",
    description:
      "Implemented FNO and PINN experiments for PDE systems including Darcy flow and heat-equation settings with custom loss design.",
    tags: ["PyTorch", "PDEs", "PINNs"],
  },
  {
    eyebrow: "systems",
    title: "Pursuit of Pendulums",
    description:
      "Built dynamical-system visualizations for double and triple pendulums, including musical mappings and chaos/fractal tools.",
    tags: ["ODEs", "React", "FastAPI"],
  },
  {
    eyebrow: "logic",
    title: "Autonomous reasoning systems",
    description:
      "Explored Prolog, recursive search problems, and logic-backed classifiers through UTD lab work and a schedule-making chatbot.",
    tags: ["Prolog", "LLMs", "reasoning"],
  },
  {
    eyebrow: "teaching",
    title: "AkshayDerives",
    description:
      "Created accessible math and physics lessons, problems, and essays on chaotic systems, probability, PIML, and modern physics ideas.",
    tags: ["physics", "calculus", "writing"],
  },
];

type ResumeFeatureCardsProps = {
  features?: ResumeFeature[];
  open: boolean;
};

export function ResumeFeatureCards({
  features = resumeFeatures,
  open,
}: ResumeFeatureCardsProps) {
  return (
    <aside
      className={`resume-feature-panel${open ? " resume-feature-panel--open" : ""}`}
      aria-hidden={!open}
    >
      <div className="resume-feature-panel__header">
        <span>resume field notes</span>
        <h2>Selected signals</h2>
      </div>
      <div className="resume-feature-grid">
        {features.map((feature) => (
          <article className="resume-feature-card" key={feature.title}>
            <span className="resume-feature-card__eyebrow">{feature.eyebrow}</span>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <div className="resume-feature-card__tags" aria-label="tags">
              {feature.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}
