import { HOW_IT_WORKS_STEPS } from '@/landing/landingContent';

export function HowItWorksSection() {
  return (
    <section className="lp-section lp-section-tint" id="how-it-works">
      <div className="lp-container">
        <div className="lp-heading">
          <span className="lp-eyebrow">How it works</span>
          <h2>A clearer path from education to opportunity.</h2>
          <p>From understanding your strengths to building the skills employers value, GradPath AI helps you take informed steps towards your future.</p>
        </div>
        <ol className="lp-timeline">
          {HOW_IT_WORKS_STEPS.map(({ icon: Icon, title, description }, index) => (
            <li className="lp-timeline-step" key={title}>
              <div className="lp-timeline-marker">
                <span className="lp-timeline-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="lp-timeline-icon"><Icon size={22} /></span>
              </div>
              <div className="lp-timeline-body">
                <span className="lp-step-label">Step {String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
