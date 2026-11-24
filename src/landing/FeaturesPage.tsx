import { CheckCircle2 } from 'lucide-react';
import { CallToAction } from '@/landing/CallToAction';
import { FEATURE_DETAILS } from '@/landing/landingContent';

export function FeaturesPage() {
  return (
    <>
      <section className="lp-page-hero">
        <div className="lp-container lp-narrow">
          <span className="lp-eyebrow">Features</span>
          <h1>Everything you need to build your career path.</h1>
          <p>GradPath AI combines career discovery, intelligent CV analysis and personalized skills development to help students prepare for their professional future.</p>
        </div>
      </section>

      {FEATURE_DETAILS.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <section className={`lp-feature-detail${index % 2 === 1 ? ' reverse' : ''}`} id={feature.id} key={feature.id}>
            <div className="lp-container lp-feature-detail-grid">
              <div className="lp-feature-detail-copy">
                <span className="lp-feature-detail-icon"><Icon size={22} /></span>
                <h2>{feature.title}</h2>
                <p>{feature.description}</p>
                <ul className="lp-benefit-list">
                  {feature.benefits.map((benefit) => (
                    <li key={benefit}><CheckCircle2 size={18} aria-hidden="true" /> <span>{benefit}</span></li>
                  ))}
                </ul>
              </div>
              <figure className="lp-feature-detail-figure">
                <img src={feature.imageUrl} alt={feature.imageAlt} loading="lazy" />
              </figure>
            </div>
          </section>
        );
      })}

      <CallToAction />
    </>
  );
}
