import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Compass, FileText, GraduationCap, MessageSquare } from 'lucide-react';
import '@/auth/auth.css';

export function pause(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function AuthLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="ga-auth">
      <aside className="ga-auth-hero">
        <Link to="/" className="ga-brand" aria-label="GradPath AI home">
          <span className="ga-brand-mark"><GraduationCap size={21} /></span>
          <span>GradPath <b>AI</b></span>
        </Link>
        <div className="ga-hero-copy">
          <span className="ga-eyebrow">Graduate career readiness</span>
          <h1>Turn your skills into a clear career plan.</h1>
          <p>Analyse your CV, compare your profile with technology career families and follow a roadmap your mentor can review with you.</p>
          <ul className="ga-feature-list">
            <li><Compass size={18} /> Career-family guidance across seven technology pathways</li>
            <li><FileText size={18} /> Skill-gap analysis for your chosen target career</li>
            <li><MessageSquare size={18} /> Structured feedback from your assigned mentor</li>
          </ul>
        </div>
        <p className="ga-hero-foot">GradPath AI · Career development for students and graduates</p>
      </aside>
      <main className="ga-auth-panel">
        <div className={`ga-auth-card ${wide ? 'wide' : ''}`}>{children}</div>
      </main>
    </div>
  );
}

export function Field({ id, label, error, hint, icon: Icon, children }: { id: string; label: string; error?: string; hint?: string; icon?: typeof AlertCircle; children: ReactNode }) {
  return (
    <div className="ga-field">
      <label htmlFor={id}>{label}</label>
      <div className="ga-input-wrap">
        {Icon && <Icon size={17} className="ga-input-icon" aria-hidden="true" />}
        {children}
      </div>
      {error ? <p className="ga-error" id={`${id}-error`}><AlertCircle size={14} aria-hidden="true" />{error}</p> : hint ? <p className="ga-hint">{hint}</p> : null}
    </div>
  );
}
