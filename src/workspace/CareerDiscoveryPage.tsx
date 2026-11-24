import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Search, Target } from 'lucide-react';
import { CAREER_PROFILES } from '@/services/careerProfiles';
import { Card, EmptyState, PageHeader } from '@/workspace/ui';
import { useWorkspace } from '@/workspace/WorkspaceContext';

export function CareerDiscoveryPage() {
  const navigate = useNavigate();
  const { state } = useWorkspace();
  const [query, setQuery] = useState('');
  const latest = state.analyses[0];
  const scoreFor = (code: string) => latest?.matches.find((match) => match.career.code === code);
  const visible = useMemo(() => CAREER_PROFILES.filter((profile) =>
    `${profile.title} ${profile.family} ${profile.coreSkills.join(' ')}`.toLowerCase().includes(query.toLowerCase())
  ), [query]);

  return <>
    <PageHeader eyebrow="Explore" title="Career discovery" description="Your personalised career matches from your latest CV analysis, plus the full catalogue of careers GradPath AI can match you against." />
    {latest && latest.matches.length > 0 && (
      <Card className="matches-card">
        <div className="card-heading"><div><span className="eyebrow">Your personalised matches</span><h3>From your latest CV analysis of {latest.fileName}</h3></div><span className="metric-chip">Saved {new Date(latest.createdAt).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
        <div className="score-list compact">{latest.matches.slice(0, 4).map((match) => (
          <div className="score-row" key={match.career.code}>
            <span>{match.career.title}</span>
            <div className="score-track"><i style={{ width: `${match.score}%` }} /></div>
            <b>{match.score}%</b>
            <Link className="text-link" to={`/student/skills-gap?career=${match.career.code}`}>Compare skills <ArrowRight size={14} /></Link>
          </div>
        ))}</div>
        <p className="reference-note">These scores come from your saved CV analysis and update only when you analyse a new CV.</p>
      </Card>
    )}
    {!latest && (
      <Card className="matches-card"><EmptyState compact icon={Target} title="No personalised matches yet" description="Analyse your CV once and your actual match scores for every career in the catalogue below will appear here. Nothing is shown until then." action={<button className="button primary" onClick={() => navigate('/student/cv-analysis')}>Go to CV analysis</button>} /></Card>
    )}
    <div className="filter-bar"><div className="top-search wide"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search careers or skills" aria-label="Search careers" /></div></div>
    {visible.length ? <div className="discovery-grid">
      {visible.map((profile) => (
        <Card key={profile.code} className="discovery-card">
          <span className="eyebrow">{profile.family}</span>
          <h3>{profile.title}</h3>
          <div className="skill-tags"><span className="skill-tag good">{profile.coreSkills[0]}</span><span className="skill-tag">{profile.coreSkills[1]}</span></div>
          <p>Core skills: {profile.coreSkills.join(', ')}.</p>
          {(() => {
            const match = scoreFor(profile.code);
            if (match && latest) return <div className="discovery-actions"><span className="metric-chip">{match.score}% from your latest CV analysis</span><Link className="text-link" to={`/student/skills-gap?career=${profile.code}`}>Compare your skills <ArrowRight size={14} /></Link></div>;
            return <div className="discovery-actions"><button className="text-link" onClick={() => navigate('/student/cv-analysis')}>Analyse a CV to see your match <ArrowRight size={14} /></button></div>;
          })()}
        </Card>
      ))}
    </div> : <Card><EmptyState icon={Compass} title="No careers match your search" description="Try a shorter term, like 'data' or 'developer'." /></Card>}
  </>;
}
