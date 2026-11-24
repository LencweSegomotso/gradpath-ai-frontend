import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { LandingFooter } from '@/landing/LandingFooter';
import { PublicNav } from '@/landing/PublicNav';

export function PublicLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="lp">
      <a className="lp-skip-link" href="#main-content">Skip to content</a>
      <PublicNav />
      <main id="main-content" className="lp-main">{children}</main>
      <LandingFooter />
    </div>
  );
}
