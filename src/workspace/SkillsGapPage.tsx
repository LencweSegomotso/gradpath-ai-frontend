import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Compass, ExternalLink, Target } from 'lucide-react';
import { Card, EmptyState, PageHeader } from '@/workspace/ui';
import { useWorkspace } from '@/workspace/WorkspaceContext';
import { resourcesForSkill } from '@/services/learningResources';

// Assessment interest labels point at one or two careers; codes follow careerProfiles.
const INTEREST_TO_CAREERS: Record<string, string[]> = {
  'software development': ['software-developer'],
  'web development': ['web-developer'],
  'mobile development': ['mobile-developer'],
  'data analytics': ['data-analyst'],
  'data science': ['data-scientist'],
  'systems analysis': ['systems-analyst'],
  'cybersecurity': ['cybersecurity-analyst'],
  networking: ['network-administrator'],
  'cloud computing': ['cloud-engineer'],
  'it support': ['it-support'],
};

export function SkillsGapPage() {
  const { state } = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const latest = state.analyses[0];
  const requestedCode = searchParams.get('career');
  const selected = latest
    ? latest.matches.find((match) => match.career.code === requestedCode) ?? latest.matches[0]
    : undefined;
  const assessmentInterest = state.assessment?.topInterest;
  const assessmentCodes = assessmentInterest
    ? (INTEREST_TO_CAREERS[assessmentInterest.toLowerCase()] ?? [])
    : [];
  const agreesWithAssessment = Boolean(
    selected && assessmentCodes.includes(selected.career.code)
  );
  const assessmentAlternatives = assessmentCodes
    .map((code) => latest?.matches.find((match) => match.career.code === code))
    .filter((match): match is NonNullable<typeof match> => Boolean(match));

  if (!latest || !selected) {
    return <>
      <PageHeader eyebrow="Development" title="Skills gap analysis" description="Compare your skills with the requirements of your recommended career." />
      <Card><EmptyState icon={Target} title="No analysis yet" description="Skills gap analysis compares the skills found in your completed CV analysis with the requirements of your recommended career, showing exactly which skills to develop. Run a CV analysis first and your gaps will be identified automatically here." action={<Link className="button primary" to="/student/cv-analysis">Go to CV analysis</Link>} /></Card>
    </>;
  }

  return <>
    <PageHeader eyebrow="Development" title="Skills gap analysis" description={`Based on your latest analysis of ${latest.fileName}. Compare against any career from your saved matches.`} />
    <div className="filter-bar">
      <label className="field-label compact">Selected career
        <select value={selected.career.code} onChange={(event) => setSearchParams({ career: event.target.value })} aria-label="Choose career for skills gap">
          {latest.matches.map((match) => <option key={match.career.code} value={match.career.code}>{match.career.title} — {match.score}% match</option>)}
        </select>
      </label>
    </div>
    {assessmentInterest && (
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Career assessment signal</span><h3>Your assessment points to {assessmentInterest}</h3></div><Compass size={20} className="heading-icon" /></div>
        {agreesWithAssessment ? (
          <p className="card-copy">Your assessment interest ({assessmentInterest}) and your selected career ({selected.career.title}) point in the same direction — that consistency is a good signal you are on a fitting path.</p>
        ) : (
          <>
            <p className="card-copy">Your assessment interest ({assessmentInterest}) differs from the career you selected here ({selected.career.title}). That is fine: your CV shows what you can evidence today, the assessment shows what energises you. Explore both directions below — your selected career has not been changed.</p>
            {assessmentAlternatives.length > 0 && <div className="skill-tags">{assessmentAlternatives.map((match) => <Link key={match.career.code} className="skill-tag good" to={`/student/skills-gap?career=${match.career.code}`}>{match.career.title} — explore gaps</Link>)}</div>}
          </>
        )}
      </Card>
    )}
    <div className="dashboard-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">Existing skills</span><h3>Found in your CV</h3></div><span className="metric-chip">{latest.extracted.skills.length} found</span></div>
        {latest.extracted.skills.length ? <div className="skill-tags">{latest.extracted.skills.map((skill) => <span key={skill} className="skill-tag good">{skill}</span>)}</div>
          : <EmptyState compact title="None recognised" description="No reference skills were recognised in this CV. Adding project and skill detail will improve results." />}
      </Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Required skills</span><h3>Core for {selected.career.title}</h3></div><Target size={20} className="heading-icon" /></div>
        <div className="skill-tags">{selected.career.coreSkills.map((skill) => <span key={skill} className={`skill-tag ${selected.matchedCore.includes(skill) ? 'good' : ''}`}>{skill}</span>)}</div>
        <p className="reference-note">Green: evident in your CV. Plain: part of the career's reference set but not yet evident.</p>
      </Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Missing skills</span><h3>Your development priorities</h3></div><span className="metric-chip">{selected.missingCore.length} gaps</span></div>
        {selected.missingCore.length
          ? <div className="gap-list">{selected.missingCore.map((skill, index) => (
            <div className="gap-item" key={skill}><strong>{skill}</strong><small>{index < 3 ? 'High priority' : index < 6 ? 'Medium priority' : 'Low priority'}</small></div>
          ))}</div>
          : <div className="positive-empty"><CheckCircle2 size={16} /><span>All core reference skills for this career were recognised in your CV.</span></div>}
      </Card>
    </div>
    <Card><div className="card-heading"><div><span className="eyebrow">Learning resources</span><h3>Where to learn the missing skills</h3></div><BookOpen size={20} className="heading-icon" /></div>
      {selected.missingCore.length ? <div className="gap-list">{selected.missingCore.slice(0, 6).map((skill) => (
        <div className="gap-item" key={`res-${skill}`}>
          <strong>{skill}</strong>
          <small>Valued in {selected.career.title} — currently not evident in your CV.</small>
          <div className="skill-tags">{resourcesForSkill(skill).map((resource) => (
            <a key={resource.url} className="skill-tag" href={resource.url} target="_blank" rel="noopener noreferrer" title={resource.description}>
              {resource.name} · {resource.provider} · {resource.type}{resource.level ? ` · ${resource.level}` : ''}{resource.free ? ' · Free' : ''} <ExternalLink size={12} />
            </a>
          ))}</div>
        </div>
      ))}</div>
        : <div className="positive-empty"><CheckCircle2 size={16} /><span>No missing core skills for this career — no learning resources needed right now.</span></div>}
      <p className="reference-note">Resources are curated from verified providers (W3Schools, GeeksforGeeks, freeCodeCamp, Microsoft Learn, AWS, Cisco, Oracle) and open in a new tab. Explore any provider for topics not listed here.</p>
    </Card>
    <div className="result-actions">
      <Link className="button secondary" to={`/student/roadmap?career=${selected.career.code}`}>Turn gaps into roadmap tasks <ArrowRight size={15} /></Link>
      <button className="button primary" onClick={() => window.dispatchEvent(new CustomEvent('gradpath:assistant:ask', { detail: { question: `How can I improve these missing skills for ${selected.career.title}?`, scope: 'Skills gap analysis' } }))}>Ask how to improve these skills</button>
    </div>
  </>;
}
