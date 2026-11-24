import type { ReactElement } from 'react';
import '@/landing/landing.css';
import { AboutPage } from '@/landing/AboutPage';
import { ContactPage } from '@/landing/ContactPage';
import { FaqPage } from '@/landing/FaqPage';
import { FeaturesPage } from '@/landing/FeaturesPage';
import { HomePage } from '@/landing/HomePage';
import { HowItWorksPage } from '@/landing/HowItWorksPage';
import { LegalPage } from '@/landing/LegalPage';
import { PublicLayout } from '@/landing/PublicLayout';

export const PUBLIC_SITE_PAGES: Record<string, ReactElement> = {
  '/': <PublicLayout><HomePage /></PublicLayout>,
  '/features': <PublicLayout><FeaturesPage /></PublicLayout>,
  '/how-it-works': <PublicLayout><HowItWorksPage /></PublicLayout>,
  '/about': <PublicLayout><AboutPage /></PublicLayout>,
  '/faq': <PublicLayout><FaqPage /></PublicLayout>,
  '/contact': <PublicLayout><ContactPage /></PublicLayout>,
  '/privacy': <PublicLayout><LegalPage kind="privacy" /></PublicLayout>,
  '/terms': <PublicLayout><LegalPage kind="terms" /></PublicLayout>,
};
