import { ArrowRight } from 'lucide-react';
import { APPROACH_STEPS } from '@/landing/landingContent';

export function ApproachSection() {
  return (
    <section className="lp-section lp-section-tint" id="approach">
      <div className="lp-container">
        <div className="lp-heading">
          <span className="lp-eyebrow">Our approach</span>
          <h2>From profile to personalized roadmap.</h2>
          <p>Each stage builds on the one before it, so every recommendation can be traced back to the information you provided.</p>
        </div>
        <ol className="lp-approach">
          {APPROACH_STEPS.map(({ icon: Icon, title, description }, index) => (
            <li className="lp-approach-node" key={title}>
              <div className="lp-approach-icon"><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
              {index < APPROACH_STEPS.length - 1 && <ArrowRight className="lp-approach-arrow" size={20} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <p className="lp-disclaimer">GradPath AI recommendations are intended to support student decision-making. They are not guarantees of employment or career suitability.</p>
      </div>
    </section>
  );
}
