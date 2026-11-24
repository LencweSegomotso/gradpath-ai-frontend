import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const FOOTER_GROUPS = [
  { title: 'Explore', links: [{ to: '/', label: 'Home' }, { to: '/features', label: 'Features' }, { to: '/how-it-works', label: 'How It Works' }, { to: '/about', label: 'About Us' }] },
  { title: 'Platform', links: [{ to: '/login', label: 'Sign In' }, { to: '/register', label: 'Register' }] },
  { title: 'Support', links: [{ to: '/contact', label: 'Contact' }, { to: '/faq', label: 'FAQ' }] },
  { title: 'Legal', links: [{ to: '/privacy', label: 'Privacy Policy' }, { to: '/terms', label: 'Terms of Service' }] },
];

export function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer-grid">
        <div className="lp-footer-brand">
          <div className="brand">
            <div className="brand-mark"><GraduationCap size={21} /></div>
            <span>GradPath <b>AI</b></span>
          </div>
          <p>An AI-powered career development platform helping students and graduates discover suitable career pathways and build the skills to reach them.</p>
        </div>
        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.links.map((link) => (
                <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="lp-container lp-footer-bottom">
        <span>&copy; {new Date().getFullYear()} GradPath AI. All rights reserved.</span>
      </div>
    </footer>
  );
}
