import { useNavigate } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, ClipboardList, Circle, CircleDot, Target } from 'lucide-react';
import { Button, Card, EmptyState, PageHeader } from '@/workspace/ui';
import { useWorkspace } from '@/workspace/WorkspaceContext';

export function ProgressPage() {
  const navigate = useNavigate();
  const { state } = useWorkspace();
  const latest = state.analyses[0];
  const tasks = state.tasks;
  const completed = tasks.filter((task) => task.status === 'Completed');
  const inProgress = tasks.filter((task) => task.status === 'In progress');
  const notStarted = tasks.filter((task) => task.status === 'Not started');
  const overall = tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0;
  // Group tasks by skill so progress by learning activity can be shown per skill.
  const skills = [...new Set(tasks.map((task) => task.skill))].map((skill) => {
    const group = tasks.filter((task) => task.skill === skill);
    return { skill, done: group.filter((task) => task.status === 'Completed').length, total: group.length };
  });
  const certs = state.certifications ?? [];
  const certsPlanned = certs.filter((record) => record.status === 'Planned').length;
  const certsInProgress = certs.filter((record) => record.status === 'In progress').length;
  const certsCompleted = certs.filter((record) => record.status === 'Completed').length;

  return <>
    <PageHeader eyebrow="Tracking" title="My progress" description="Detailed tracking of your roadmap tasks and skill development, calculated from your saved results." />
    {tasks.length ? (
      <>
        <div className="stats-grid">
          <Card><div className="card-heading"><div><span className="eyebrow">Overall roadmap</span><h3>{overall}% complete</h3></div><ClipboardList size={20} className="heading-icon" /></div>
            <div className="large-progress"><i style={{ width: `${overall}%` }} /></div>
            <p className="card-copy">{completed.length} of {tasks.length} tasks completed · {inProgress.length} in progress · {notStarted.length} to start.</p>
          </Card>
          <Card><div className="card-heading"><div><span className="eyebrow">Outstanding work</span><h3>{inProgress.length + notStarted.length} tasks to go</h3></div><Circle size={20} className="heading-icon" /></div>
            {inProgress.length
              ? <div className="list-rows">{inProgress.slice(0, 3).map((task) => <div className="list-row" key={task.id}><div className="list-icon"><CircleDot size={15} /></div><div><strong>{task.skill}</strong><small>{task.activity}</small></div></div>)}</div>
              : <p className="card-copy">Nothing in progress right now. Pick a task below and mark it as started.</p>}
            <button className="text-link" onClick={() => navigate('/student/roadmap')}>Continue in roadmap <ArrowRight size={14} /></button>
          </Card>
        </div>
        <div className="dashboard-grid">
          <Card><div className="card-heading"><div><span className="eyebrow">By skill</span><h3>Progress per skill</h3></div><BookOpen size={20} className="heading-icon" /></div>
            <div className="activity-list">{skills.map(({ skill, done, total }) => (
              <div className="bar-stat" key={skill}><span>{skill}</span><div><i style={{ width: `${(done / total) * 100}%` }} /></div><b>{done}/{total}</b></div>
            ))}</div>
          </Card>
          <Card><div className="card-heading"><div><span className="eyebrow">Certifications</span><h3>Credential progress</h3></div><Award size={20} className="heading-icon" /></div>
            <div className="activity-list">
              <div className="bar-stat"><span>Planned</span><div><i style={{ width: `${certs.length ? (certsPlanned / certs.length) * 100 : 0}%` }} /></div><b>{certsPlanned}</b></div>
              <div className="bar-stat"><span>In progress</span><div><i style={{ width: `${certs.length ? (certsInProgress / certs.length) * 100 : 0}%` }} /></div><b>{certsInProgress}</b></div>
              <div className="bar-stat"><span>Completed</span><div><i style={{ width: `${certs.length ? (certsCompleted / certs.length) * 100 : 0}%` }} /></div><b>{certsCompleted}</b></div>
            </div>
            {certsCompleted > 0 && <div className="list-rows">{certs.filter((record) => record.status === 'Completed').map((record) => <div className="list-row" key={record.certificationName}><div className="list-icon done"><Award size={15} /></div><div><strong>{record.certificationName}</strong><small>{record.organisation}{record.completedAt ? ` · Completed ${record.completedAt.slice(0, 10)}` : ''}</small></div></div>)}</div>}
            <button className="text-link" onClick={() => navigate('/student/certifications')}>Open certification tracker <ArrowRight size={14} /></button>
          </Card>
        </div>
      </>
    ) : (
      <Card><EmptyState icon={Target} title="No tracked progress yet" description="Your progress is measured through the tasks on your learning roadmap, which are generated from the skill gaps in your CV analysis. Once your roadmap exists, task completion and per-skill progress are tracked here." action={<Button onClick={() => navigate(latest ? '/student/skills-gap' : '/student/cv-analysis')}>{latest ? 'Open skills gap analysis' : 'Go to CV analysis'}</Button>} /></Card>
    )}
  </>;
}
