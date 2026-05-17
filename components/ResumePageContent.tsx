import Link from "next/link";
import type { CSSProperties } from "react";

type ResumeItem = {
  title: string;
  meta: string;
  body: string;
  tags?: string[];
  links?: {
    label: string;
    href: string;
  }[];
};

type AwardItem = {
  signal: string;
  title: string;
  meta: string;
};

const experiences: ResumeItem[] = [
  {
    title: "Research Intern",
    meta: "Boston University | Mentored by Dr. Eugene Pinsky | Jun. 2025 - Mar. 2026",
    body: "Evaluated different volatility proxies for ETF forecasting with recurrent neural networks, presented my work at IEEE MIT URTC, and extended related time-series research accepted to ITISE 2026",
    tags: ["deep learning","RNNs", "volatility", "time series"],
  },
  {
    title: "akshayderives",
    meta: "Creator | Math and physics education | Jun. 2025 - present",
    body: "Blogged high-level math and physics content in accessible format. Also built approachable lessons and problem sets around Calculus and Physics C content",
    tags: ["physics", "calculus", "writing"],
  },
  {
    title: "Lab Intern",
    meta: "UT Dallas Applied Logic, Programming Languages, Systems Lab | Jun. 2024 - Aug. 2024",
    body: "Explored formal logic systems, Prolog, autonomous reasoning classifiers, recursive search problems, and comparative logic-learning methods. Wrote paper analyzing Explainabale (XAI) classifiers vs. traditional ML models",
    tags: ["Prolog", "machine learning", "logic", "reasoning"],
  },
  {
    title: "Co-Founder",
    meta: "TextbooksForTomorrow | June 2023 - present",
    body: "Nationwide book-collecting non-profit with 7,800+ books collected and 200+ volunteers; host fun book drives and fundraising tournaments",
    tags: ["physics", "calculus", "writing"],
  },
];

const foundation: ResumeItem[] = [
  {
    title: "California Institute of Technology",
    meta: "B.S. Applied and Computational Mathematics | incoming Aug. 2026",
    body: "Planning to focus on scientific machine learning, mathematical modeling, complex systems, and computational physics.",
  },
  {
    title: "Liberty High School",
    meta: "Salutatorian | 1570 SAT | 5.61 weighted GPA",
    body: "Coursework includes differential equations, multivariable calculus, AP Calculus BC, AP Statistics, DSA, AP Computer Science A, AP Physics C, and AP Macroeconomics.",
  },
];

const projects: ResumeItem[] = [
  
  {
    title: "Pursuit of Pendulums",
    meta: "Python, SciPy, React, FastAPI | Dec. 2025 - Feb. 2026",
    body: "Sharing the beauty of physics+math: showcasing chaos visualizations and music sandbox and fractal lab for users to generate art",
    tags: ["ODEs", "chaos", "complex systems","React"],
    links: [
      { label: "GitHub", href: "https://github.com/AkshayMurthy1/MathVisualizations" },
      { label: "Website", href: "https://pursuitofpendulums-1.onrender.com/" },
    ],
  },
  {
    title: "Darcy Flow Fourier Neural Operator",
    meta: "Python, PyTorch, SciPy | Feb. 2026",
    body: "Implemented Fourier Neural Operator to solve the Darcy flow equation",
    tags: ["FNO", "PDEs", "complex systems", "scientific machine learning"],
    links: [
      { label: "GitHub", href: "https://github.com/AkshayMurthy1/Darcy-FNO" },
    ],
  },
  {
    title: "3D Heat PINN",
    meta: "Python, PyTorch, SciPy | Feb. 2026",
    body: "Created PINN to solve heat-equation in 3D with piecewise initial conditions through custom-weighted loss function",
    tags: [ "PINNs", "PDEs", "scientific machine learning"],
    links: [
      { label: "GitHub", href: "https://github.com/AkshayMurthy1/3DHeatPINN" },
    ],
  },
  {
    title: "Schedule maker chatbot",
    meta: "Python, Prolog, OpenAI API | Jul. 2025",
    body: "Built course-scheduling assistant that uses LLM as semantic parser and Prolog as logic backbone for grounded and interpretable recommendations.",
    tags: ["LLMs", "Prolog", "planning"],
    links: [
      { label: "GitHub", href: "https://github.com/AkshayMurthy1/schedule-chat-bot" },
    ],
  },
];

const awards: AwardItem[] = [
  {
    signal: "top 6",
    title: "MathWorks Math Modeling Challenge Finalist and Top Presenter",
    meta: "770+ teams | Jane Street presentation",
  },
  {
    signal: "3rd",
    title: "DECA ICDC Winner",
    meta: "Travel and Tourism Team Decision Making | 2x ICDC qualifier",
  },
  {
    signal: "1st",
    title: "BPA National Leadership Conference Champion",
    meta: "SQL Database Fundamentals | 2025",
  },
  {
    signal: "winner",
    title: "Boston University RISE Art of Science Competition",
    meta: "Double pendulum chaos visualization",
  },
  {
    signal: "SB 203",
    title: "Texas Senate Bill 203",
    meta: "Civic advocacy with Senator Jose Menendez",
  },
  {
    signal: "mayor",
    title: "Certificate of Recognition by Frisco Mayor",
    meta: "TextbooksForTomorrow",
  },
  {
    signal: "top 5%",
    title: "Become10 Classic League All-Star",
    meta: "North Texas soccer",
  },
];

const skillGroups = [
  "Python",
  "Java",
  "SQL",
  "JavaScript",
  "PyTorch",
  "SciPy",
  "scikit-learn",
  "pandas",
  "NumPy",
  "Matplotlib",
  "React",
  "FastAPI",
  "Prolog",
];

function Tags({ tags }: { tags?: string[] }) {
  if (!tags?.length) {
    return null;
  }

  return (
    <div>
      {tags.map((tag) => (
        <small key={tag}>{tag}</small>
      ))}
    </div>
  );
}

function ProjectLinks({ links }: { links?: ResumeItem["links"] }) {
  if (!links?.length) {
    return null;
  }

  return (
    <nav className="resume-project-links" aria-label="Project links">
      {links.map((link) => (
        <a key={link.label} href={link.href}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}

export function ResumePageContent() {
  return (
    <main className="resume-page">
      <nav className="resume-nav" aria-label="Resume page navigation">
        <Link href="/">&larr; field</Link>
        <div className="resume-nav__links">
          <a href="#experiences">experiences</a>
          <a href="#foundation">foundation</a>
          <a href="#projects">projects</a>
          <a href="#awards">awards</a>
        </div>
      </nav>

      <section className="resume-page__hero">
        <p className="resume-page__eyebrow">resume notebook</p>
        <h1>Physics, computation, and reasoning systems.</h1>
        <p>
          Incoming Caltech freshman interested in physics-informed machine
          learning, complex system simulation, and interpretability of AI
        </p>
      </section>

      <section id="experiences" className="resume-section resume-section--split">
        <div>
          <p className="resume-page__eyebrow">01</p>
          <h2>Experiences</h2>
        </div>
        <div className="resume-timeline">
          {experiences.map((item, index) => (
            <article
              key={item.title}
              style={{ "--delay": `${index * 80}ms` } as CSSProperties}
            >
              <h3>{item.title}</h3>
              <span>{item.meta}</span>
              <p>{item.body}</p>
              <Tags tags={item.tags} />
            </article>
          ))}
        </div>
      </section>

      <section id="foundation" className="resume-section resume-section--split">
        <div>
          <p className="resume-page__eyebrow">02</p>
          <h2>Foundation</h2>
        </div>
        <div className="resume-timeline">
          {foundation.map((item, index) => (
            <article
              key={item.title}
              style={{ "--delay": `${index * 80}ms` } as CSSProperties}
            >
              <h3>{item.title}</h3>
              <span>{item.meta}</span>
              <p>{item.body}</p>
            </article>
          ))}
          <div className="resume-skill-cloud" aria-label="technical skills">
            {skillGroups.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="projects" className="resume-section">
        <div className="resume-section__heading">
          <p className="resume-page__eyebrow">03</p>
          <h2>Projects</h2>
        </div>
        <div className="resume-section--grid">
          {projects.map((item, index) => (
            <article
              className="resume-page-card"
              key={item.title}
              style={{ "--delay": `${index * 80}ms` } as CSSProperties}
            >
              <span>{item.meta}</span>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
              <ProjectLinks links={item.links} />
              <Tags tags={item.tags} />
            </article>
          ))}
        </div>
      </section>

      <section id="awards" className="resume-section resume-section--split">
        <div>
          <p className="resume-page__eyebrow">04</p>
          <h2>Awards</h2>
        </div>
        <div className="resume-award-grid">
          {awards.map((item, index) => (
            <article
              className="resume-award-card"
              key={item.title}
              style={{ "--delay": `${index * 70}ms` } as CSSProperties}
            >
              <div className="resume-award-card__top">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <small>{item.signal}</small>
              </div>
              <div>
                <h3>{item.title}</h3>
                <em>{item.meta}</em>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
