type LegalKind = 'privacy' | 'terms';

const CONTENT: Record<LegalKind, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: 'Privacy Policy',
    intro: 'This policy explains what information GradPath AI handles and how it is used.',
    sections: [
      { heading: 'Information you provide', body: 'When you create an account, you provide your name, email address, student details and password. When you send a message through the Contact page, we receive the details you enter in the form.' },
      { heading: 'Where information is stored', body: 'Your account and session details are currently kept in your browser on the device you use. Contact messages are stored in a database that website visitors cannot read back.' },
      { heading: 'Passwords', body: 'Please use a unique password and do not share it. Do not include passwords or sensitive personal information in contact messages.' },
      { heading: 'Career guidance data', body: 'Career suggestions, skills comparisons and dashboard figures are generated from the information you provide and are intended to support your own decisions.' },
    ],
  },
  terms: {
    title: 'Terms of Service',
    intro: 'These terms set out how GradPath AI may be used.',
    sections: [
      { heading: 'Purpose', body: 'GradPath AI provides career development guidance for students and recent graduates. It is not an official university service.' },
      { heading: 'Recommendations', body: 'Career recommendations, feedback and learning roadmaps are intended to support your decisions. They are not guarantees of employment or career suitability.' },
      { heading: 'Accounts', body: 'You are responsible for keeping your sign-in details confidential and for activity under your account.' },
      { heading: 'Changes to the service', body: 'Features may change as the platform develops. We will keep this page up to date when the terms change.' },
    ],
  },
};

export function LegalPage({ kind }: { kind: LegalKind }) {
  const page = CONTENT[kind];
  return (
    <section className="lp-section lp-section-tight">
      <div className="lp-container lp-narrow lp-legal-main">
        <span className="lp-eyebrow">Legal</span>
        <h1>{page.title}</h1>
        <p className="lp-legal-intro">{page.intro}</p>
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
    </section>
  );
}
