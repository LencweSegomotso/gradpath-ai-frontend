import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { homePathForRole } from '@/auth/roles';

const NAV_LINKS = [
  { to: '/features', label: 'Features' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About Us' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export function PublicNav() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const close = () => setOpen(false);

  return (
    <header className="lp-nav">
      <div className="lp-nav-inner">
        <Link to="/" className="brand lp-nav-brand" onClick={close} aria-label="GradPath AI home">
          <div className="brand-mark"><GraduationCap size={21} /></div>
          <span>GradPath <b>AI</b></span>
        </Link>
        <nav className="lp-nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'active' : undefined)}>{link.label}</NavLink>
          ))}
        </nav>
        <div className="lp-nav-actions">
          {user ? (
            <Link className="button primary small" to={homePathForRole(user.role)}>Open dashboard</Link>
          ) : (
            <>
              <Link className="lp-nav-signin" to="/login">Sign In</Link>
              <Link className="button primary small" to="/register">Get Started</Link>
            </>
          )}
          <button type="button" className="lp-nav-toggle" aria-expanded={open} aria-controls="lp-mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((value) => !value)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lp-mobile-menu" id="lp-mobile-menu">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={close} className={({ isActive }) => (isActive ? 'active' : undefined)}>{link.label}</NavLink>
          ))}
          <div className="lp-mobile-actions">
            {user ? (
              <Link className="button primary" to={homePathForRole(user.role)} onClick={close}>Open dashboard</Link>
            ) : (
              <>
                <Link className="button secondary" to="/login" onClick={close}>Sign In</Link>
                <Link className="button primary" to="/register" onClick={close}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
