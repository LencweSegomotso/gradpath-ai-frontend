import { CheckCircle2, Compass, GitCompare, Route } from 'lucide-react';

const PROBLEMS = [
  { icon: Compass, title: 'Unclear career direction', description: 'Many graduates know their field of study but not which roles it can lead to.' },
  { icon: GitCompare, title: 'Difficulty identifying missing skills', description: 'It is hard to see which skills employers expect that are not yet clearly shown on a CV.' },
  { icon: Route, title: 'Lack of a structured development plan', description: 'Without clear priorities, learning feels scattered and progress is difficult to measure.' },
];

export function ProblemSection() {
  return (
    <section className="lp-section" aria-labelledby="problem-title">
      <div className="lp-container">
        <div className="lp-heading">
          <span className="lp-eyebrow">The challenge</span>
          <h2 id="problem-title">Having a qualification is important. Knowing where it can take you matters too.</h2>
          <p>Many students and graduates struggle to connect their academic qualifications, existing skills and career opportunities.</p>
        </div>
        <div className="lp-problem-grid">
          {PROBLEMS.map(({ icon: Icon, title, description }) => (
            <article className="lp-problem-card" key={title}>
              <div className="lp-problem-icon"><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <p className="lp-problem-solution">
          <CheckCircle2 size={20} aria-hidden="true" />
          <span><strong>GradPath AI connects these steps in one workspace:</strong> career discovery, CV analysis, skills gap identification and a personalized learning roadmap.</span>
        </p>
      </div>
    </section>
  );
}
