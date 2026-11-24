import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function CallToAction() {
  return (
    <section className="lp-cta" aria-labelledby="lp-cta-title">
      <div className="lp-cta-inner">
        <h2 id="lp-cta-title">Your future deserves more than guesswork.</h2>
        <p>Take the first step towards understanding your potential and building your professional future.</p>
        <div className="lp-cta-actions">
          <Link className="lp-cta-primary" to="/register">Get Started <ArrowRight size={17} /></Link>
          <Link className="lp-cta-secondary" to="/login">Sign In</Link>
        </div>
      </div>
    </section>
  );
}
