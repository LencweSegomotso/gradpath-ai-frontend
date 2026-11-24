import { CallToAction } from '@/landing/CallToAction';
import { JOURNEY_STEPS } from '@/landing/landingContent';

export function HowItWorksPage() {
  return (
    <>
      <section className="lp-page-hero">
        <div className="lp-container lp-narrow">
          <span className="lp-eyebrow">How it works</span>
          <h1>Your career journey starts here.</h1>
          <p>From understanding your strengths to building the skills employers value, GradPath AI helps you take informed steps towards your future.</p>
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-container lp-narrow">
          <ol className="lp-journey">
            {JOURNEY_STEPS.map(({ icon: Icon, title, description }, index) => (
              <li className="lp-journey-step" key={title}>
                <div className="lp-journey-marker">
                  <span className="lp-journey-number">{index + 1}</span>
                </div>
                <div className="lp-journey-card">
                  <span className="lp-journey-icon"><Icon size={22} /></span>
                  <div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
