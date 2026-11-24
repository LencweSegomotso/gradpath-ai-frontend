import { BookOpen, GraduationCap, School, Users } from 'lucide-react';

const AUDIENCES = [
  { icon: BookOpen, title: 'University students', description: 'Explore career paths that fit your course and interests, and start building relevant skills before you graduate.' },
  { icon: GraduationCap, title: 'Recent graduates', description: 'Turn a finished qualification into a clear plan for your first role, with the skills gaps identified for you.' },
  { icon: Users, title: 'Career mentors', description: 'Review each student’s progress and give feedback that links directly to their development roadmap.' },
  { icon: School, title: 'Educational institutions', description: 'Give your graduates structured, trackable career guidance that connects study with employment goals.' },
];

export function AudienceSection() {
  return (
    <section className="lp-section" aria-labelledby="audience-title">
      <div className="lp-container">
        <div className="lp-heading">
          <span className="lp-eyebrow">Who it serves</span>
          <h2 id="audience-title">Built for everyone preparing for the next step.</h2>
        </div>
        <div className="lp-audience-grid">
          {AUDIENCES.map(({ icon: Icon, title, description }) => (
            <article className="lp-audience-item" key={title}>
              <div className="lp-audience-icon"><Icon size={22} /></div>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
