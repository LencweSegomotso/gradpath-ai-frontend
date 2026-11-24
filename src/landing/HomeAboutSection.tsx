import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const POINTS = [
  { label: 'Mission', text: 'Help every student and graduate understand their career options and build the skills to reach them.' },
  { label: 'Vision', text: 'A future where academic achievement translates clearly into meaningful professional opportunity.' },
  { label: 'Our approach', text: 'Career discovery, CV analysis, skills assessment and personalized development, brought together in one connected experience.' },
];

export function HomeAboutSection() {
  return (
    <section className="lp-section lp-section-tint" aria-labelledby="about-title">
      <div className="lp-container lp-about-split">
        <div>
          <span className="lp-eyebrow">About GradPath AI</span>
          <h2 id="about-title">Connecting education, skills and career development.</h2>
          <p>GradPath AI is an AI-powered career development platform that bridges the gap between academic education and professional employment.</p>
          <Link className="lp-text-link" to="/about">Learn more about us <ArrowRight size={16} /></Link>
        </div>
        <dl className="lp-about-points">
          {POINTS.map(({ label, text }) => (
            <div className="lp-about-point" key={label}>
              <dt><span>{label}</span></dt>
              <dd><p>{text}</p></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
