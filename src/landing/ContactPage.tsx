import { Briefcase, GraduationCap, LifeBuoy, Users } from 'lucide-react';
import { ContactForm } from '@/landing/ContactForm';

const TOPICS = [
  { icon: GraduationCap, title: 'Student accounts', description: 'Help with registering or signing in to your workspace.' },
  { icon: Users, title: 'Career guidance', description: 'Questions about recommendations, roadmaps and mentoring.' },
  { icon: LifeBuoy, title: 'Technical support', description: 'Problems using the platform or uploading your CV.' },
  { icon: Briefcase, title: 'Partnerships', description: 'Universities and organisations interested in working with us.' },
];

export function ContactPage() {
  return (
    <>
      <section className="lp-page-hero">
        <div className="lp-container lp-narrow">
          <span className="lp-eyebrow">Contact</span>
          <h1>Talk to the GradPath AI team.</h1>
          <p>Send us a message about your account, your career guidance, the platform or a partnership.</p>
        </div>
      </section>

      <section className="lp-section lp-section-tight">
        <div className="lp-container lp-contact-grid">
          <aside className="lp-contact-aside">
            <h2>How can we help?</h2>
            <ul>
              {TOPICS.map(({ icon: Icon, title, description }) => (
                <li key={title}>
                  <span className="lp-benefit-icon"><Icon size={18} /></span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="lp-contact-note">Please do not include passwords or sensitive personal information in your message.</p>
          </aside>
          <div className="lp-contact-card">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
