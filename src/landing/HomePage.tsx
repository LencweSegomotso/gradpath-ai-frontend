import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import '@/landing/home.css';
import { AudienceSection } from '@/landing/AudienceSection';
import { CallToAction } from '@/landing/CallToAction';
import { FaqAccordion } from '@/landing/FaqAccordion';
import { FAQ_ITEMS } from '@/landing/landingContent';
import { FeaturesSection } from '@/landing/FeaturesSection';
import { HomeAboutSection } from '@/landing/HomeAboutSection';
import { HomeHero } from '@/landing/HomeHero';
import { HowItWorksSection } from '@/landing/HowItWorksSection';
import { ProblemSection } from '@/landing/ProblemSection';

export function HomePage() {
  return (
    <>
      <HomeHero />
      <ProblemSection />
      <FeaturesSection />
      <HowItWorksSection />
      <AudienceSection />
      <HomeAboutSection />
      <section className="lp-section lp-section-tint lp-faq-section" id="faq">
        <div className="lp-container lp-narrow">
          <div className="lp-heading">
            <span className="lp-eyebrow">FAQ</span>
            <h2>Frequently asked questions</h2>
          </div>
          <FaqAccordion items={FAQ_ITEMS.slice(0, 4)} />
          <div className="lp-section-footer">
            <Link className="lp-text-link" to="/faq">View all questions <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
