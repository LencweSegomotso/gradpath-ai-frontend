import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const HERO_IMAGE_URL = 'https://images.pexels.com/photos/20254779/pexels-photo-20254779.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

export function HomeHero() {
  return (
    <section className="lp-hero">
      <div className="lp-container lp-hero-grid">
        <div>
          <span className="lp-eyebrow">AI-powered career development</span>
          <h1>Your degree is just the beginning.</h1>
          <p className="lp-hero-subhead">Discover your career direction. Understand your skills. Build your future.</p>
          <p className="lp-hero-body">GradPath AI helps students and graduates discover career opportunities, identify skills gaps and create personalized development roadmaps to move confidently towards their professional goals.</p>
          <div className="lp-hero-actions">
            <Link className="button primary" to="/register">Start Your Journey <ArrowRight size={17} /></Link>
            <Link className="button secondary" to="/how-it-works">Explore How It Works</Link>
          </div>
        </div>
        <figure className="lp-hero-media">
          <img src={HERO_IMAGE_URL} alt="A smiling graduate in cap and gown celebrating an achievement outdoors" />
        </figure>
      </div>
    </section>
  );
}
