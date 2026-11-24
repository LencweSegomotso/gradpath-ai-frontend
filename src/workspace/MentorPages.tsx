import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity, Award, ArrowRight, Bell, BookOpen, CheckCircle2, ClipboardList, ExternalLink, FileText,
  Search, Settings, Target, User, Users,
} from 'lucide-react';
import { Button, Card, EmptyState, PageHeader, StatCard, formatDate } from '@/workspace/ui';
import { useCurrentUser } from '@/auth/AuthContext';
import {
  addFeedback, addNotification, assignedStudentDetail, assignedStudentSummaries, deleteFeedback,
  listFeedback, listNotifications, listReviews, loadMentorProfile, markAllNotificationsRead,
  markNotificationRead, saveMentorProfile, saveReview, updateFeedback, type FeedbackCategory,
  type MentorFeedbackItem, type ReviewStatus,
} from '@/services/mentorService';
import { resourcesForSkill } from '@/services/learningResources';
import { safeHttpUrl } from '@/lib/safeUrl';
import { useAuth } from '@/auth/AuthContext';

// Every page reads the signed-in mentor's ID directly — the access-control boundary.
function useMentorId(): string {
  return useCurrentUser().id;
}

function notAssigned(navigate: ReturnType<typeof useNavigate>) {
  return <><PageHeader eyebrow="Mentor workspace" title="Student not found" description="This student is not assigned to you, or the assignment has ended." /><Card><EmptyState icon={Users} title="Not available" description="You can only view students assigned to your mentor account." action={<Button onClick={() => navigate('/mentor')}>Back to dashboard</Button>} /></Card></>;
}

const statusChip = (status: string) => <span className={`status-chip ${status.toLowerCase().includes('not') ? 'suspended' : 'active'}`}>{status}</span>;

// ---------- Dashboard ----------

export function MentorDashboardPage() {
  const mentorId = useMentorId();
  const navigate = useNavigate();
  const students = assignedStudentSummaries(mentorId);
  const analysed = students.filter((student) => student.analysis);
  const withRoadmap = students.filter((student) => student.taskTotal > 0);
  const needingAttention = students.filter((student) => !student.analysis || (student.taskTotal > 0 && student.taskCompleted === 0));
  const reviews = listReviews(mentorId);
  const feedback = listFeedback({ mentorId });

  return <>
    <PageHeader eyebrow="Mentor workspace" title="Mentor dashboard" description={`Overview of your assigned students and their career development. ${students.length} student${students.length === 1 ? '' : 's'} assigned.`} action={<Button onClick={() => navigate('/mentor/students')}><Users size={16} /> Assigned students</Button>} />
    <div className="stats-grid">
      <StatCard label="Assigned students" value={`${students.length}`} detail="By administrator assignment" icon={Users} />
      <StatCard label="CV analyses completed" value={`${analysed.length}`} detail="Of your assigned students" icon={FileText} tone="teal" />
      <StatCard label="Active roadmaps" value={`${withRoadmap.length}`} detail="Students with roadmap tasks" icon={BookOpen} tone="orange" />
      <StatCard label="Requiring attention" value={`${needingAttention.length}`} detail="No analysis or no roadmap progress" icon={Target} tone="blue" />
    </div>
    <Card>
      <div className="card-heading"><div><span className="eyebrow">Student overview</span><h3>Your assigned students</h3></div><button className="text-link" onClick={() => navigate('/mentor/students')}>View all</button></div>
      {students.length ? <div className="data-table">
        <div className="table-row table-head"><span>Student</span><span>Qualification</span><span>CV analysis</span><span>Roadmap</span><span>Last activity</span><span>Action</span></div>
        {students.map((student) => (
          <div className="table-row" key={student.assignment.id}>
            <span className="person-cell"><span className="avatar tiny">{initials(student.assignment.studentName)}</span><span><b>{student.assignment.studentName}</b><br /><small>{student.assignment.studentEmail}</small></span></span>
            <span>{student.account?.qualification ?? '—'}</span>
            <span>{student.analysis ? `Done (${formatDate(student.analysis.createdAt)})` : 'Not yet'}</span>
            <span>{student.taskTotal ? `${student.taskPercent}%` : '—'}</span>
            <span>{student.lastActivity ?? '—'}</span>
            <Button variant="ghost" onClick={() => navigate(`/mentor/students/${student.assignment.studentId}`)}>View profile</Button>
          </div>
        ))}
      </div> : <EmptyState icon={Users} title="No students assigned yet" description="When an administrator assigns students to your mentor account, they appear here with their career development data." />}
    </Card>
    <div className="dashboard-grid">
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Attention</span><h3>Students needing a check-in</h3></div><Target size={20} className="heading-icon" /></div>
        {needingAttention.length ? <div className="list-rows">{needingAttention.map((student) => (
          <div className="list-row" key={student.assignment.id}>
            <div className="list-icon"><Target size={15} /></div>
            <div><strong>{student.assignment.studentName}</strong><small>{!student.analysis ? 'No completed CV analysis yet.' : 'Has skill gaps but no roadmap progress yet.'}</small></div>
            <Link className="text-link" to={`/mentor/students/${student.assignment.studentId}`}>Open <ArrowRight size={14} /></Link>
          </div>
        ))}</div> : <div className="positive-empty"><CheckCircle2 size={16} /><span>All assigned students have completed analyses or active roadmap progress.</span></div>}
      </Card>
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Recent activity</span><h3>What your students have done</h3></div><Activity size={20} className="heading-icon" /></div>
        {students.some((student) => student.lastActivity && student.lastActivity !== 'Workspace ready') ? <div className="activity-list">
          {students.flatMap((student) => (student.lastActivity && student.lastActivity !== 'Workspace ready' ? [{ student, item: student.lastActivity }] : [])).slice(0, 5).map(({ student, item }) => (
            <div className="activity-item" key={`${student.assignment.id}-${item}`}>
              <div className="activity-icon"><Activity size={16} /></div>
              <div><strong>{item}</strong><small>{student.assignment.studentName}</small></div>
            </div>
          ))}
        </div> : <EmptyState compact icon={Activity} title="No recent activity" description="Student activity such as CV analyses and roadmap updates appears here once recorded." />}
        <p className="reference-note">{reviews.length} review{reviews.length === 1 ? '' : 's'} recorded · {feedback.length} feedback note{feedback.length === 1 ? '' : 's'} sent.</p>
      </Card>
    </div>
  </>;
}

// ---------- Assigned students ----------

export function MentorStudentsPage() {
  const mentorId = useMentorId();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [qualification, setQualification] = useState('all');
  const [status, setStatus] = useState('all');
  const students = assignedStudentSummaries(mentorId);
  const qualifications = [...new Set(students.map((student) => student.account?.qualification).filter(Boolean))] as string[];
  const reviews = listReviews(mentorId);
  const visible = students.filter((student) => {
    const matchQuery = `${student.assignment.studentName} ${student.assignment.studentEmail}`.toLowerCase().includes(query.toLowerCase());
    const matchQualification = qualification === 'all' || student.account?.qualification === qualification;
    const reviewStatus = reviews.find((review) => review.studentId === student.assignment.studentId)?.status ?? 'Not reviewed';
    const matchStatus = status === 'all' || reviewStatus === status;
    return matchQuery && matchQualification && matchStatus;
  });
  return <>
    <PageHeader eyebrow="Mentor workspace" title="Assigned students" description="Only students assigned to you by an administrator are listed." />
    <Card>
      <div className="filter-bar">
        <div className="top-search wide"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or email" aria-label="Search students" /></div>
        {qualifications.length > 0 && <select value={qualification} onChange={(event) => setQualification(event.target.value)} aria-label="Filter by qualification"><option value="all">All qualifications</option>{qualifications.map((item) => <option key={item} value={item}>{item}</option>)}</select>}
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by review status"><option value="all">All review statuses</option><option>Not reviewed</option><option>In review</option><option>Reviewed</option></select>
      </div>
      {visible.length ? <div className="data-table">
        <div className="table-row table-head"><span>Student</span><span>Qualification</span><span>Career interest</span><span>CV analysis</span><span>Roadmap</span><span>Review</span><span>Action</span></div>
        {visible.map((student) => (
          <div className="table-row" key={student.assignment.id}>
            <span className="person-cell"><span className="avatar tiny">{initials(student.assignment.studentName)}</span><span><b>{student.assignment.studentName}</b><br /><small>{student.assignment.studentEmail}</small></span></span>
            <span>{student.account?.qualification ?? '—'}</span>
            <span>{student.assessmentTopInterest ?? '—'}</span>
            <span>{student.analysis ? 'Complete' : 'Not yet'}</span>
            <span>{student.taskTotal ? `${student.taskPercent}%` : '—'}</span>
            <span>{statusChip(reviews.find((review) => review.studentId === student.assignment.studentId)?.status ?? 'Not reviewed')}</span>
            <Button variant="ghost" onClick={() => navigate(`/mentor/students/${student.assignment.studentId}`)}>View profile</Button>
          </div>
        ))}
      </div> : <EmptyState icon={Users} title={students.length ? 'No students match' : 'No students assigned yet'} description={students.length ? 'Try a different search or filter.' : 'Assignments created by an administrator appear here automatically.'} />}
    </Card>
  </>;
}

// ---------- Detailed student profile ----------

export function MentorStudentProfilePage() {
  const mentorId = useMentorId();
  const { studentId } = useParams();
  const navigate = useNavigate();
  const student = studentId ? assignedStudentDetail(mentorId, studentId) : null;
  const [review, setReview] = useState(() => listReviews(mentorId).find((item) => item.studentId === studentId));
  if (!student) return notAssigned(navigate);
  const resources = student.analysis?.matches[0]?.missingCore.slice(0, 4).flatMap((skill) => resourcesForSkill(skill).slice(0, 2).map((resource) => ({ skill, resource }))) ?? [];
  const save = (status: ReviewStatus, notes?: string) => {
    const record = saveReview(mentorId, student.assignment.studentId, { status, notes: notes ?? review?.notes ?? '' });
    setReview(record ?? undefined);
  };
  return <>
    <PageHeader eyebrow="Mentor workspace · Student profile" title={student.assignment.studentName} description={`${student.assignment.studentEmail} · assigned ${formatDate(student.assignment.assignedAt)} · review: ${review?.status ?? 'Not reviewed'}`} action={
      <div className="filter-tabs">
        <button className={review?.status === 'In review' ? 'active' : ''} onClick={() => save('In review')}>Mark in review</button>
        <button className={review?.status === 'Reviewed' ? 'active' : ''} onClick={() => save('Reviewed')}>Mark reviewed</button>
      </div>
    } />
    <div className="dashboard-grid">
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Student information</span><h3>Academic details</h3></div><User size={20} className="heading-icon" /></div>
        <div className="detail-grid">
          <div><span>Full name</span><strong>{student.assignment.studentName}</strong></div>
          <div><span>Student email</span><strong>{student.assignment.studentEmail}</strong></div>
          <div><span>University</span><strong>{student.account?.university ?? 'Not recorded'}</strong></div>
          <div><span>Campus</span><strong>{student.account?.campus ?? 'Not recorded'}</strong></div>
          <div><span>Qualification</span><strong>{student.account?.qualification ?? 'Not recorded'}</strong></div>
          <div><span>Field of study</span><strong>{student.account?.fieldOfStudy ?? 'Not recorded'}</strong></div>
          <div><span>Year of study</span><strong>{student.account?.yearOfStudy ?? 'Not recorded'}</strong></div>
          <div><span>Career interests</span><strong>{student.assessmentTopInterest ?? 'Not recorded'}</strong></div>
        </div>
      </Card>
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Career assessment</span><h3>Interest profile</h3></div><ClipboardList size={20} className="heading-icon" /></div>
        {student.assessmentTopInterest ? <>
          <p className="card-copy">Strongest interest: <strong>{student.assessmentTopInterest}</strong> (completed {formatDate(student.assessmentCompletedAt!)}).</p>
          {student.analysis?.matches[0] && <p className="reference-note">Compared with the CV analysis top match ({student.analysis.matches[0].career.title}): {student.analysis.matches[0].career.family === student.assessmentTopInterest || student.analysis.matches[0].career.title === student.assessmentTopInterest ? 'the two signals point in a similar direction.' : 'the signals differ — worth discussing in your next session.'}</p>}
        </> : <EmptyState compact icon={ClipboardList} title="No assessment yet" description="The student has not completed the career assessment." />}
      </Card>
    </div>
    <Card>
      <div className="card-heading"><div><span className="eyebrow">CV analysis</span><h3>Latest saved result</h3></div><FileText size={20} className="heading-icon" /></div>
      {student.analysis ? <>
        <div className="detail-grid">
          <div><span>Analysis date</span><strong>{formatDate(student.analysis.createdAt)}</strong></div>
          <div><span>Source</span><strong>{student.analysis.fileName}</strong></div>
          <div><span>Skills identified</span><strong>{student.analysis.extracted.skills.length}</strong></div>
        </div>
        <h4>Recommended career matches (estimates, not guarantees of employment)</h4>
        <div className="score-list compact">{student.analysis.matches.slice(0, 4).map((match) => <div className="score-row" key={match.career.code}><span>{match.career.title}</span><div className="score-track"><i style={{ width: `${match.score}%` }} /></div><b>{match.score}%</b></div>)}</div>
        <h4>Extracted qualifications</h4>
        {student.analysis.extracted.qualificationLines.length ? <ul className="cv-lines">{student.analysis.extracted.qualificationLines.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="insufficient">No clear qualification entries were found in the CV text.</p>}
        <h4>Identified skills</h4>
        <div className="skill-tags">{student.analysis.extracted.skills.map((skill) => <span key={skill} className="skill-tag good">{skill}</span>)}</div>
        <h4>Experience and projects</h4>
        {student.analysis.extracted.experienceLines.length ? <ul className="cv-lines">{student.analysis.extracted.experienceLines.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="insufficient">No clear experience or project entries were found.</p>}
      </> : <EmptyState compact icon={FileText} title="No CV analysis yet" description="The student has not completed a CV analysis, so no career matches are available." />}
    </Card>
    {student.analysis?.matches[0] && (
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Skills gap</span><h3>Against {student.analysis.matches[0].career.title}</h3></div><Target size={20} className="heading-icon" /></div>
        <div className="detail-grid">
          <div><span>Skills already shown in CV</span><strong>{student.analysis.matches[0].matchedCore.length} of {student.analysis.matches[0].career.coreSkills.length}</strong></div>
          <div><span>Missing skills</span><strong>{student.analysis.matches[0].missingCore.join(', ') || 'None'}</strong></div>
        </div>
        {resources.length > 0 && <><h4>Recommended learning resources</h4><div className="skill-tags">{resources.map(({ skill, resource }) => <a key={`${skill}-${resource.url}`} className="skill-tag" href={resource.url} target="_blank" rel="noopener noreferrer">{skill}: {resource.name} <ExternalLink size={12} /></a>)}</div></>}
      </Card>
    )}
    <Card>
      <div className="card-heading"><div><span className="eyebrow">Learning roadmap</span><h3>Tasks and completion</h3></div><BookOpen size={20} className="heading-icon" /></div>
      {student.taskTotal ? <>
        <div className="large-progress"><i style={{ width: `${student.taskPercent}%` }} /></div>
        <p className="card-copy">{student.taskCompleted} of {student.taskTotal} tasks completed ({student.taskPercent}%).</p>
        <div className="task-list">{student.tasks.map((task) => (
          <div className={`task-row ${task.status === 'Completed' ? 'done' : ''}`} key={task.id}>
            <div className="task-body"><div className="task-title"><strong>{task.skill}</strong><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span></div><p>{task.activity}</p><div className="task-meta"><span>{task.status}</span></div></div>
          </div>
        ))}</div>
      </> : <EmptyState compact icon={BookOpen} title="No roadmap tasks yet" description="Tasks appear once the student generates a learning roadmap from their skills gaps." />}
      {student.certifications.length > 0 && <><h4>Certification plans</h4><div className="list-rows">{student.certifications.map((record) => <div className="list-row" key={record.certificationName}><div className="list-icon"><Award size={15} /></div><div><strong>{record.certificationName}</strong><small>{record.organisation} · {record.status}{record.completedAt ? ` · ${record.completedAt.slice(0, 10)}` : ''}</small></div></div>)}</div></>}
      <p className="reference-note">Mentors view progress read-only — only the student can mark their own tasks complete.</p>
    </Card>
    <Card>
      <div className="card-heading"><div><span className="eyebrow">Review notes</span><h3>Your private review record</h3></div><ClipboardList size={20} className="heading-icon" /></div>
      <label className="field-label">Review notes<textarea value={review?.notes ?? ''} rows={4} placeholder="Observations and follow-ups for this student…" onChange={(event) => setReview({ id: review?.id ?? '', studentId: student.assignment.studentId, mentorId, status: review?.status ?? 'Not reviewed', notes: event.target.value, updatedAt: review?.updatedAt ?? '' })} /></label>
      <Button onClick={() => save(review?.status ?? 'Not reviewed', review?.notes)}>Save review notes</Button>
      <p className="reference-note">Opening the profile never changes the review status — use the buttons above to record a review explicitly.</p>
    </Card>
  </>;
}

// ---------- Student reviews ----------

export function MentorReviewsPage() {
  const mentorId = useMentorId();
  const navigate = useNavigate();
  const students = assignedStudentSummaries(mentorId);
  const reviews = listReviews(mentorId);
  return <>
    <PageHeader eyebrow="Mentor workspace" title="Student reviews" description="Track which assigned students you have reviewed and record review outcomes." />
    <Card>
      {students.length ? <div className="data-table">
        <div className="table-row table-head"><span>Student</span><span>CV analysis</span><span>Roadmap</span><span>Review status</span><span>Actions</span></div>
        {students.map((student) => {
          const review = reviews.find((item) => item.studentId === student.assignment.studentId);
          return (
            <div className="table-row" key={student.assignment.id}>
              <span className="person-cell"><span className="avatar tiny">{initials(student.assignment.studentName)}</span><span><b>{student.assignment.studentName}</b><br /><small>{student.assignment.studentEmail}</small></span></span>
              <span>{student.analysis ? 'Complete' : 'Not yet'}</span>
              <span>{student.taskTotal ? `${student.taskPercent}%` : '—'}</span>
              <span>{statusChip(review?.status ?? 'Not reviewed')}</span>
              <span className="table-actions">
                <Button variant="ghost" onClick={() => navigate(`/mentor/students/${student.assignment.studentId}`)}>Open</Button>
                {review?.status !== 'Reviewed' && <Button variant="secondary" onClick={() => saveReview(mentorId, student.assignment.studentId, { status: 'Reviewed', notes: review?.notes ?? '' })}>Mark reviewed</Button>}
              </span>
            </div>
          );
        })}
      </div> : <EmptyState icon={Users} title="No students assigned yet" description="Reviews become available once students are assigned to you." />}
    </Card>
  </>;
}

// ---------- Learning progress ----------

export function MentorProgressPage() {
  const mentorId = useMentorId();
  const navigate = useNavigate();
  const students = assignedStudentSummaries(mentorId);
  return <>
    <PageHeader eyebrow="Mentor workspace" title="Learning progress" description="Actual saved roadmap and certification progress for your assigned students." />
    <Card>
      {students.length ? <div className="data-table">
        <div className="table-row table-head"><span>Student</span><span>Career path</span><span>Tasks</span><span>Completed</span><span>Outstanding</span><span>Progress</span></div>
        {students.map((student) => {
          const career = student.analysis?.matches[0]?.career.title ?? '—';
          const outstanding = student.taskTotal - student.taskCompleted;
          const certsInProgress = student.certifications.filter((record) => record.status === 'In progress').length;
          const certsDone = student.certifications.filter((record) => record.status === 'Completed').length;
          return (
            <div className="table-row" key={student.assignment.id}>
              <span className="person-cell"><span className="avatar tiny">{initials(student.assignment.studentName)}</span><span><b>{student.assignment.studentName}</b></span></span>
              <span>{career}</span>
              <span>{student.taskTotal || '—'}</span>
              <span>{student.taskCompleted}</span>
              <span>{student.taskTotal ? outstanding : '—'}</span>
              <span className="person-cell"><div className="large-progress"><i style={{ width: `${student.taskPercent}%` }} /></div><small>{student.taskPercent}%{certsInProgress || certsDone ? ` · certs: ${certsDone} done, ${certsInProgress} in progress` : ''}</small><Button variant="ghost" onClick={() => navigate(`/mentor/students/${student.assignment.studentId}`)}>Details</Button></span>
            </div>
          );
        })}
      </div> : <EmptyState icon={Users} title="No students assigned yet" description="Learning progress appears once students are assigned to you and start their roadmaps." />}
    </Card>
  </>;
}

const FEEDBACK_CATEGORIES: FeedbackCategory[] = ['CV Improvement', 'Career Guidance', 'Technical Skills', 'Learning Roadmap', 'Interview Preparation', 'General Development'];

// ---------- Feedback and guidance ----------

export function MentorFeedbackPage() {
  const mentorId = useMentorId();
  const students = assignedStudentSummaries(mentorId);
  const [studentId, setStudentId] = useState(students[0]?.assignment.studentId ?? '');
  const [category, setCategory] = useState<FeedbackCategory>('General Development');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [action, setAction] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const history = listFeedback({ mentorId });

  const submit = () => {
    setError('');
    const student = students.find((item) => item.assignment.studentId === studentId);
    if (!student) return setError('Choose one of your assigned students.');
    if (!title.trim()) return setError('Add a short feedback title.');
    if (!message.trim()) return setError('Write the feedback message.');
    if (editingId) {
      updateFeedbackRecord(editingId, { studentId, studentName: student.assignment.studentName, category, title: title.trim(), message: message.trim(), recommendedAction: action.trim() || undefined, resourceUrl: resourceUrl.trim() || undefined });
      setEditingId(null);
    } else {
      const record = addFeedback({ studentId, studentName: student.assignment.studentName, mentorId, mentorName: 'You', category, title: title.trim(), message: message.trim(), recommendedAction: action.trim() || undefined, resourceUrl: resourceUrl.trim() || undefined });
      if (!record) return setError('Feedback could not be saved in this browser.');
      if (record) addNotification(mentorId, 'Feedback submitted', `${record.title} for ${record.studentName}.`);
    }
    setTitle(''); setMessage(''); setAction(''); setResourceUrl(''); setSaved(true);
  };

  const updateFeedbackRecord = (id: string, patch: Partial<MentorFeedbackItem>) => updateFeedback(mentorId, id, patch);

  return <>
    <PageHeader eyebrow="Mentor workspace" title="Feedback and guidance" description="Personalised, category-based feedback for your assigned students. Saved feedback appears in the student's workspace." />
    {saved && <div className="notice success" role="status"><CheckCircle2 size={17} /><span>Feedback saved and visible to the student.</span></div>}
    {error && <div className="error-message" role="alert"> {error}</div>}
    {students.length ? (
      <div className="review-grid">
        <Card>
          <div className="card-heading"><div><span className="eyebrow">New feedback</span><h3>{editingId ? 'Edit feedback' : 'Guidance for a student'}</h3></div></div>
          <label className="field-label">Student<select value={studentId} onChange={(event) => { setStudentId(event.target.value); setSaved(false); }} aria-label="Choose student">{students.map((item) => <option key={item.assignment.studentId} value={item.assignment.studentId}>{item.assignment.studentName}</option>)}</select></label>
          <label className="field-label">Category<select value={category} onChange={(event) => setCategory(event.target.value as FeedbackCategory)} aria-label="Feedback category">{FEEDBACK_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="field-label">Title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Short summary, e.g. Strengthen SQL fundamentals" /></label>
          <label className="field-label">Detailed feedback<textarea value={message} rows={5} onChange={(event) => setMessage(event.target.value)} placeholder="Specific, constructive guidance…" /></label>
          <label className="field-label">Recommended action (optional)<input value={action} onChange={(event) => setAction(event.target.value)} placeholder="e.g. Complete the W3Schools SQL tutorial this week" /></label>
          <label className="field-label">Learning resource URL (optional)<input type="url" value={resourceUrl} onChange={(event) => setResourceUrl(event.target.value)} placeholder="https://…" /></label>
          <div className="result-actions">
            <Button onClick={submit}>{editingId ? 'Save changes' : 'Submit feedback'}</Button>
            {editingId && <Button variant="ghost" onClick={() => { setEditingId(null); setTitle(''); setMessage(''); setAction(''); setResourceUrl(''); }}>Cancel edit</Button>}
          </div>
        </Card>
        <Card>
          <div className="card-heading"><div><span className="eyebrow">History</span><h3>Feedback you have sent</h3></div><span className="metric-chip">{history.length}</span></div>
          {history.length ? <div className="feedback-list">{history.map((item) => (
            <div className="feedback-card" key={item.id}>
              <div className="feedback-meta"><strong>{item.title}</strong><span>{item.category}</span></div>
              <p>{item.message}</p>
              {item.recommendedAction && <small>Recommended action: {item.recommendedAction}</small>}
              {safeHttpUrl(item.resourceUrl) && <a className="text-link" href={safeHttpUrl(item.resourceUrl) as string} target="_blank" rel="noopener noreferrer">Learning resource <ExternalLink size={13} /></a>}
              <small>For {item.studentName} · {formatDate(item.date)}</small>
              <div className="table-actions">
                <Button variant="ghost" onClick={() => { setEditingId(item.id); setStudentId(item.studentId); setCategory(item.category); setTitle(item.title); setMessage(item.message); setAction(item.recommendedAction ?? ''); setResourceUrl(item.resourceUrl ?? ''); }}>Edit</Button>
                <Button variant="ghost" onClick={() => { if (window.confirm('Delete this feedback? The student will no longer see it.')) deleteFeedback(mentorId, item.id); }}>Delete</Button>
              </div>
            </div>
          ))}</div> : <EmptyState compact title="No feedback yet" description="Submit your first guidance note using the form." />}
        </Card>
      </div>
    ) : <Card><EmptyState icon={Users} title="No students assigned yet" description="Feedback can be submitted once an administrator assigns students to you." /></Card>}
  </>;
}

// ---------- Notifications ----------

export function MentorNotificationsPage() {
  const mentorId = useMentorId();
  const items = listNotifications(mentorId);
  const unread = items.filter((item) => !item.read).length;
  return <>
    <PageHeader eyebrow="Mentor workspace" title="Notifications" description="Assignment changes and student activity relevant to your mentoring." action={unread ? <Button variant="secondary" onClick={() => markAllNotificationsRead(mentorId)}>Mark all as read</Button> : undefined} />
    <Card>
      {items.length ? <div className="activity-list">{items.map((item) => (
        <div className="activity-item" key={item.id} style={{ opacity: item.read ? 0.65 : 1 }}>
          <div className="activity-icon"><Bell size={16} /></div>
          <div><strong>{item.title}{!item.read && ' •'}</strong><small>{item.detail} · {formatDate(item.date)}</small></div>
          {!item.read && <Button variant="ghost" onClick={() => markNotificationRead(mentorId, item.id)}>Mark read</Button>}
        </div>
      ))}</div> : <EmptyState icon={Bell} title="No notifications yet" description="New assignments and student activity generate notifications here." />}
    </Card>
  </>;
}

// ---------- Mentor profile ----------

export function MentorProfilePage() {
  const mentorId = useMentorId();
  const user = useCurrentUser();
  const [profile, setProfile] = useState(() => loadMentorProfile(mentorId));
  const [savedMessage, setSavedMessage] = useState(false);
  const fields: { key: keyof typeof profile; label: string; multiline?: boolean; hint?: string }[] = [
    { key: 'professionalTitle', label: 'Professional title', hint: 'e.g. Senior Software Engineer' },
    { key: 'expertise', label: 'Areas of expertise', hint: 'Comma separated, e.g. Databases, Career guidance' },
    { key: 'skills', label: 'Technical skills', hint: 'Comma separated' },
    { key: 'qualifications', label: 'Qualifications' },
    { key: 'experience', label: 'Professional experience', multiline: true },
    { key: 'biography', label: 'Biography', multiline: true },
  ];
  const filled = fields.filter((field) => profile[field.key]?.trim()).length;
  const percent = Math.round((filled / fields.length) * 100);
  return <>
    <PageHeader eyebrow="Mentor workspace" title="My profile" description="Your professional mentoring profile. Students and administrators see your name and role." />
    {savedMessage && <div className="notice success" role="status"><CheckCircle2 size={17} /><span>Profile saved.</span></div>}
    <div className="review-grid">
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Account (read-only)</span><h3>{user.name}</h3></div><User size={20} className="heading-icon" /></div>
        <div className="detail-grid"><div><span>Role</span><strong>Mentor</strong></div><div><span>Login email</span><strong>{user.email}</strong></div></div>
        <p className="reference-note">Account ID, role and login email cannot be changed here.</p>
      </Card>
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Profile completion</span><h3>{percent}%</h3></div></div>
        <div className="large-progress"><i style={{ width: `${percent}%` }} /></div>
        <p className="card-copy">{fields.length - filled} field{fields.length - filled === 1 ? '' : 's'} still open. A complete profile helps students know your background.</p>
      </Card>
    </div>
    <Card>
      <div className="card-heading"><div><span className="eyebrow">Professional profile</span><h3>Your mentoring background</h3></div></div>
      {fields.map((field) => (
        <label className="field-label" key={field.key}>{field.label}
          {field.multiline
            ? <textarea value={profile[field.key] ?? ''} rows={3} onChange={(event) => { setProfile({ ...profile, [field.key]: event.target.value }); setSavedMessage(false); }} />
            : <input value={profile[field.key] ?? ''} onChange={(event) => { setProfile({ ...profile, [field.key]: event.target.value }); setSavedMessage(false); }} />}
          {field.hint && <small>{field.hint}</small>}
        </label>
      ))}
      <Button onClick={() => { if (saveMentorProfile(mentorId, profile)) setSavedMessage(true); }}>Save profile</Button>
    </Card>
  </>;
}

// ---------- Settings ----------

export function MentorSettingsPage() {
  const user = useCurrentUser();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  return <>
    <PageHeader eyebrow="Mentor workspace" title="Settings" description="Account and session information for your mentor account." />
    <div className="dashboard-grid">
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Account</span><h3>{user.name}</h3></div><Settings size={20} className="heading-icon" /></div>
        <div className="detail-grid"><div><span>Role</span><strong>Mentor</strong></div><div><span>Login email</span><strong>{user.email}</strong></div></div>
        <p className="reference-note">Assignments, feedback and reviews are stored in this browser. Account changes are managed by administrators.</p>
      </Card>
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Session</span><h3>Sign out</h3></div></div>
        <p className="card-copy">End your mentoring session on this device. You can sign in again at any time.</p>
        <Button variant="secondary" onClick={() => { signOut(); navigate('/login', { replace: true }); }}>Sign out</Button>
      </Card>
    </div>
  </>;
}

function initials(name: string): string {
  return name.split(' ').map((part) => part[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}
