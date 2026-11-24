import { FEATURES } from '@/landing/landingContent';

export function FeaturesSection() {
  return (
    <section className="lp-section" id="features">
      <div className="lp-container">
        <div className="lp-heading">
          <span className="lp-eyebrow">Features</span>
          <h2>Everything you need to move your career forward.</h2>
          <p>GradPath AI combines career discovery, intelligent CV analysis and personalized skills development to help students prepare for their professional future.</p>
        </div>
        <div className="lp-feature-grid">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <article className="lp-feature-card" key={title}>
              <div className="lp-feature-icon"><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
