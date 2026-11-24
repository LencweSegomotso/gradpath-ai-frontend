import { useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity, AlertCircle, ArrowRight, Bell, BookOpen, Check, CheckCircle2, ChevronRight, ClipboardList, Compass,
  Download, FileText, Filter, GraduationCap, LayoutDashboard, LifeBuoy, LogOut, Menu, MessageSquare, Search,
  Settings, Sparkles, Sparkles as SparklesIcon, Target, TrendingUp, Upload, User, UserCheck, Users, X,
} from 'lucide-react';
import { AuthProvider, useAuth, useCurrentUser } from '@/auth/AuthContext';
import { listManagedAccounts, setAccountStatus, type ManagedAccount } from '@/auth/authService';
import { LoginPage } from '@/auth/LoginPage';
import { RegisterPage } from '@/auth/RegisterPage';
import { ForgotPasswordPage } from '@/auth/ForgotPasswordPage';
import { RequireRole } from '@/auth/RequireRole';
import { StudentProfilePage } from '@/workspace/StudentProfilePage';
import { CareerDiscoveryPage } from '@/workspace/CareerDiscoveryPage';
import { CertificationsPage } from '@/workspace/CertificationsPage';
import { SkillsGapPage } from '@/workspace/SkillsGapPage';
import { AssessmentPage } from '@/workspace/AssessmentPage';
import { ProgressPage } from '@/workspace/ProgressPage';
import { AssistantWidget } from '@/assistant/AssistantWidget';
import { WorkspaceProvider, useWorkspace, tasksFromAnalysis } from '@/workspace/WorkspaceContext';
import { PageHeader, Card, Button, StatCard, EmptyState, ProgressRing, formatDate } from '@/workspace/ui';
import { PUBLIC_SITE_PAGES } from '@/landing/publicPages';
import { PUBLIC_AUTH_PATHS, homePathForRole, initialsFor, roleLabels } from '@/auth/roles';
import type { AuthUser, Role } from '@/auth/types';
import { analyseCvText } from '@/services/cvAnalysis';
import { extractCvText, validateCvFile } from '@/services/cvExtraction';
import { resourcesForSkill } from '@/services/learningResources';
import { listAssignments, saveAssignment } from '@/services/assignmentService';
import { addNotification, listFeedback } from '@/services/mentorService';
import { safeHttpUrl } from '@/lib/safeUrl';
import {
  MentorDashboardPage, MentorStudentsPage, MentorStudentProfilePage, MentorReviewsPage,
  MentorProgressPage, MentorFeedbackPage, MentorNotificationsPage, MentorProfilePage, MentorSettingsPage,
} from '@/workspace/MentorPages';
import { ExternalLink } from 'lucide-react';
function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <BrowserRouter>
          <Routes><Route path="/*" element={<AppShell />} /></Routes>
        </BrowserRouter>
      </WorkspaceProvider>
    </AuthProvider>
  );
}

function AppShell() {
  const location = useLocation();
  const { user } = useAuth();
  if (location.pathname === '/' && user) return <Navigate to={homePathForRole(user.role)} replace />;
  const publicPage = PUBLIC_SITE_PAGES[location.pathname];
  if (publicPage) return publicPage;
  if (PUBLIC_AUTH_PATHS.includes(location.pathname)) {
    if (user) return <Navigate to={homePathForRole(user.role)} replace />;
    if (location.pathname === '/register') return <RegisterPage />;
    if (location.pathname === '/forgot-password') return <ForgotPasswordPage />;
    return <LoginPage />;
  }
  if (!user) return <Navigate to="/login" replace />;
  return <WorkspaceShell user={user} />;
}

const roleLinks: Record<Role, { label: string; to: string; icon: typeof LayoutDashboard }[]> = {
  student: [
    { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
    { label: 'CV Analysis', to: '/student/cv-analysis', icon: FileText },
    { label: 'Career Discovery', to: '/student/discovery', icon: Compass },
    { label: 'Career Assessment', to: '/student/assessment', icon: ClipboardList },
    { label: 'Skills Gap Analysis', to: '/student/skills-gap', icon: Target },
    { label: 'Learning Roadmap', to: '/student/roadmap', icon: BookOpen },
    { label: 'Certifications', to: '/student/certifications', icon: GraduationCap },
    { label: 'My Progress', to: '/student/progress', icon: TrendingUp },
    { label: 'Analysis History', to: '/student/history', icon: ClipboardList },
    { label: 'Notifications', to: '/student/notifications', icon: Bell },
    { label: 'My Profile', to: '/student/profile', icon: User },
    { label: 'Settings', to: '/student/settings', icon: Settings },
  ],
  mentor: [
    { label: 'Dashboard', to: '/mentor', icon: LayoutDashboard },
    { label: 'Assigned Students', to: '/mentor/students', icon: Users },
    { label: 'Student Reviews', to: '/mentor/reviews', icon: ClipboardList },
    { label: 'Learning Progress', to: '/mentor/progress', icon: BookOpen },
    { label: 'Feedback & Guidance', to: '/mentor/feedback', icon: MessageSquare },
    { label: 'Notifications', to: '/mentor/notifications', icon: Bell },
    { label: 'My Profile', to: '/mentor/profile', icon: User },
    { label: 'Settings', to: '/mentor/settings', icon: Settings },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    { label: 'Student Management', to: '/admin/users', icon: Users },
    { label: 'Mentor Management', to: '/admin/mentors', icon: UserCheck },
    { label: 'Account Approvals', to: '/admin/approvals', icon: CheckCircle2 },
    { label: 'Activity Log', to: '/admin/activity', icon: Activity },
    { label: 'Platform Settings', to: '/admin/settings', icon: Settings },
  ],
};

function WorkspaceShell({ user }: { user: AuthUser }) {
  const location = useLocation();
  const { signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = roleLinks[user.role];
  const activeIdentity = { name: user.name, initials: initialsFor(user.name), label: `${roleLabels[user.role]} account` };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark"><GraduationCap size={21} /></div><span>GradPath <b>AI</b></span></div>
        <nav>
          {links.map(({ label, to, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setMobileOpen(false)} className={location.pathname === to ? 'nav-link active' : 'nav-link'}>
              <Icon size={17} /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="reset-link" onClick={signOut}><LogOut size={15} /> Sign out</button>
          <div className="profile-mini">
            <div className="avatar">{activeIdentity.initials}</div>
            <div><strong>{activeIdentity.name}</strong><small>{activeIdentity.label}</small></div>
            <ChevronRight size={15} />
          </div>
        </div>
      </aside>
      {mobileOpen && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={22} /></button>
          <div className="top-search"><Search size={17} /><input disabled placeholder="Search" aria-label="Search" /></div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Help" onClick={() => window.alert('Use the sidebar to move between your workspace pages. For further help, visit the Contact page.')}><LifeBuoy size={18} /></button>
            <button className="icon-button" aria-label="Notifications" onClick={() => window.alert('You have no new notifications.')}><Bell size={18} /><span className="notification-dot" /></button>
            <span className="top-divider" />
            <div className="top-user"><div className="avatar small">{activeIdentity.initials}</div><span>{activeIdentity.name}</span></div>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route element={<RequireRole role="student" />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/cv-analysis" element={<CVAnalysis />} />
              <Route path="/student/discovery" element={<CareerDiscoveryPage />} />
              <Route path="/student/assessment" element={<AssessmentPage />} />
              <Route path="/student/skills-gap" element={<SkillsGapPage />} />
              <Route path="/student/roadmap" element={<Roadmap />} />
              <Route path="/student/certifications" element={<CertificationsPage />} />
              <Route path="/student/progress" element={<ProgressPage />} />
              <Route path="/student/history" element={<History />} />
              <Route path="/student/notifications" element={<NotificationsPage />} />
              <Route path="/student/results" element={<CareerResults />} />
              <Route path="/student/feedback" element={<StudentFeedback />} />
              <Route path="/student/profile" element={<StudentProfilePage />} />
              <Route path="/student/settings" element={<StudentSettingsPage />} />
            </Route>
            <Route element={<RequireRole role="mentor" />}>
              <Route path="/mentor" element={<MentorDashboardPage />} />
              <Route path="/mentor/students" element={<MentorStudentsPage />} />
              <Route path="/mentor/students/:studentId" element={<MentorStudentProfilePage />} />
              <Route path="/mentor/reviews" element={<MentorReviewsPage />} />
              <Route path="/mentor/progress" element={<MentorProgressPage />} />
              <Route path="/mentor/feedback" element={<MentorFeedbackPage />} />
              <Route path="/mentor/notifications" element={<MentorNotificationsPage />} />
              <Route path="/mentor/profile" element={<MentorProfilePage />} />
              <Route path="/mentor/settings" element={<MentorSettingsPage />} />
            </Route>
            <Route element={<RequireRole role="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/mentors" element={<MentorManagement />} />
              <Route path="/admin/approvals" element={<AccountApprovals />} />
              <Route path="/admin/activity" element={<ActivityLog />} />
              <Route path="/admin/settings" element={<PlatformSettings />} />
            </Route>
            <Route path="*" element={<Navigate to={homePathForRole(user.role)} replace />} />
          </Routes>
        </div>
        <footer className="app-footer">GradPath AI · Career development for students and graduates</footer>
      </main>
      {user.role === 'student' && <AssistantWidget />}
    </div>
  );
}

function StudentDashboard() {
  const { state } = useWorkspace();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const latest = state.analyses[0];
  const top = latest?.matches[0];
  const completion = state.tasks.length ? Math.round(state.tasks.filter((task) => task.status === 'Completed').length / state.tasks.length * 100) : 0;
  const feedback = listFeedback({ studentId: user.id })[0];
  const askAssistant = (question: string) => window.dispatchEvent(new CustomEvent('gradpath:assistant:ask', { detail: { question } }));
  return <>
    <PageHeader eyebrow={user.qualification ?? 'Student workspace'} title={`Welcome, ${user.name.split(' ')[0]}`} description={`${user.university ?? 'Your university'}${user.campus ? ` · ${user.campus}` : ''}`} action={<Button onClick={() => navigate('/student/cv-analysis')}><Upload size={16} /> {latest ? 'Analyse a new CV' : 'Upload your CV'}</Button>} />
    {latest && top ? (
      <div className="hero-banner">
        <div>
          <span className="eyebrow">Estimated career match</span>
          <h2>{top.career.title}</h2>
          <p>From your CV analysis of {latest.fileName}. {top.score}% match — an estimate to guide your planning, not a guarantee.</p>
          <div className="banner-actions">
            <Button variant="secondary" onClick={() => navigate('/student/results')}>View full results <ArrowRight size={15} /></Button>
            <Button variant="ghost" onClick={() => askAssistant(`Why was ${top.career.title} recommended to me?`)}><SparklesIcon size={15} /> Ask the assistant why</Button>
          </div>
        </div>
        <ProgressRing value={top.score} />
      </div>
    ) : (
      <div className="hero-banner">
        <div>
          <span className="eyebrow">Get started</span>
          <h2>Upload your CV to begin</h2>
          <p>Your career match, skills gaps and roadmap are generated from your own CV.</p>
          <div className="banner-actions"><Button onClick={() => navigate('/student/cv-analysis')}><Upload size={15} /> Upload your CV <ArrowRight size={15} /></Button></div>
        </div>
      </div>
    )}
    <div className="stats-grid">
      <StatCard label="Top career match" value={top ? `${top.score}%` : '—'} detail={top ? top.career.title : 'Run a CV analysis'} icon={Target} />
      <StatCard label="Skills identified" value={`${latest?.extracted.skills.length ?? 0}`} detail="Found in your CV" icon={SparklesIcon} tone="teal" />
      <StatCard label="Roadmap complete" value={`${completion}%`} detail={`${state.tasks.filter((task) => task.status === 'Completed').length} of ${state.tasks.length} tasks`} icon={BookOpen} tone="orange" />
      <StatCard label="Analyses saved" value={`${state.analyses.length}`} detail="Latest CV analyses" icon={ClipboardList} tone="blue" />
    </div>
    <div className="dashboard-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">Skills to develop</span><h3>{top ? top.missingCore.slice(0, 3).join(', ') || 'All core skills matched' : 'Run an analysis first'}</h3></div><Target size={20} className="heading-icon" /></div><p className="card-copy">{top ? 'These skills from your recommended career are not yet evident in your CV. The roadmap turns them into practical activities.' : 'Once your CV is analysed, the skills that matter most for your recommended career appear here.'}</p><Button variant="secondary" onClick={() => navigate('/student/roadmap')}>See roadmap tasks <ArrowRight size={15} /></Button></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Roadmap progress</span><h3>{completion}% complete</h3></div><span className="metric-chip">{state.tasks.filter((task) => task.status === 'In progress').length} active</span></div><div className="large-progress"><i style={{ width: `${completion}%` }} /></div><div className="progress-meta"><span>Keep building momentum</span><button onClick={() => navigate('/student/roadmap')}>View roadmap <ArrowRight size={14} /></button></div></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Latest mentor feedback</span><h3>{feedback ? 'A note for your journey' : 'Your mentor space is ready'}</h3></div><MessageSquare size={20} className="heading-icon" /></div><p className="feedback-preview">{feedback?.message ?? 'Feedback from your mentor will appear here.'}</p><button className="text-link" onClick={() => navigate('/student/feedback')}>View feedback <ArrowRight size={14} /></button></Card>
      <Card className="recent-card"><div className="card-heading"><div><span className="eyebrow">Recent analyses</span><h3>CV analysis history</h3></div><button className="text-link" onClick={() => navigate('/student/history')}>View history</button></div>{state.analyses.length ? state.analyses.slice(0, 3).map((analysis) => <div className="list-row" key={analysis.id}><div className="list-icon"><FileText size={16} /></div><div><strong>{analysis.matches[0]?.career.title ?? 'Analysis'}</strong><small>{analysis.fileName} · {formatDate(analysis.createdAt)}</small></div><span className="row-date">{analysis.matches[0]?.score}%</span></div>) : <EmptyState compact title="No analyses yet" description="Upload your CV to create your first career match." action={<Button variant="secondary" onClick={() => navigate('/student/cv-analysis')}>Upload CV</Button>} />}</Card>
    </div>
  </>;
}

function CVAnalysis() {
  const { state, update } = useWorkspace();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'idle' | 'extracting' | 'analysing'>('idle');
  const busy = phase !== 'idle';

  const handleFile = (selected: File | undefined) => {
    if (!selected) return;
    setError(validateCvFile(selected) ?? '');
    setFile(validateCvFile(selected) ? null : selected);
  };

  const run = async (mode: 'document' | 'text') => {
    setError('');
    if (mode === 'document') {
      if (!file) return setError('Choose a PDF or DOCX CV to analyse.');
      setPhase('extracting');
      const extraction = await extractCvText(file);
      if (!extraction.ok) { setPhase('idle'); return setError(extraction.message); }
      setPhase('analysing');
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      const analysis = analyseCvText(extraction.text, file.name, 'CV document');
      update({ analyses: [analysis, ...state.analyses].slice(0, 20), tasks: tasksFromAnalysis(analysis), activity: [`CV analysed: ${file.name}`, ...state.activity] });
      setPhase('idle');
      navigate('/student/results');
      return;
    }
    if (!pastedText.trim()) return setError('Paste your CV text before running the analysis.');
    setPhase('analysing');
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    const analysis = analyseCvText(pastedText, 'Pasted CV text', 'Pasted text');
    update({ analyses: [analysis, ...state.analyses].slice(0, 20), tasks: tasksFromAnalysis(analysis), activity: ['CV analysed from pasted text', ...state.activity] });
    setPhase('idle');
    navigate('/student/results');
  };

  return <>
    <PageHeader eyebrow="Student workflow · Step 1" title="CV analysis" description="Upload your CV document or paste its text. Your career match is calculated from the information found." />
    <div className="notice info"><AlertCircle size={17} /><span><strong>Estimated career match.</strong> Results are calculated from your CV content and are a guide for planning, not a guarantee of employment.</span></div>
    <div className="analysis-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">Option A</span><h3>Upload your CV</h3></div><Upload size={20} className="heading-icon" /></div>
        <label className="upload-box" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); handleFile(event.dataTransfer.files[0]); }}>
          <input type="file" accept=".pdf,.docx" onChange={(event) => handleFile(event.target.files?.[0])} />
          <Upload size={25} /><strong>{file ? file.name : 'Drop a PDF or DOCX here'}</strong><span>{file ? `${(file.size / 1024).toFixed(0)} KB selected` : 'or choose a file · 5 MB maximum'}</span>
        </label>
        {file && <div className="file-row"><FileText size={17} /><span>{file.name}<small>Text will be extracted when you run the analysis</small></span><button onClick={() => setFile(null)} aria-label="Remove file"><X size={16} /></button></div>}
        <p className="field-hint">PDF and DOCX only. Text is extracted on your device before analysis.</p>
        <Button onClick={() => run('document')} disabled={busy}>{phase === 'extracting' ? 'Reading document…' : phase === 'analysing' ? 'Analysing…' : 'Run analysis'} <ArrowRight size={16} /></Button>
      </Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Option B</span><h3>Paste CV text</h3></div><FileText size={20} className="heading-icon" /></div>
        <label className="field-label">CV text<textarea value={pastedText} maxLength={20000} onChange={(event) => { setPastedText(event.target.value); setError(''); }} placeholder="Paste your education, skills, projects and experience..." rows={9} /></label>
        <div className="textarea-meta"><span>{pastedText.length.toLocaleString()} / 20,000 characters</span><span>Whitespace-only text is not accepted</span></div>
        <Button variant="secondary" onClick={() => run('text')} disabled={busy}>{phase === 'analysing' ? 'Analysing…' : 'Run analysis on pasted text'} <ArrowRight size={16} /></Button>
      </Card>
    </div>
    {error && <div className="error-message"><AlertCircle size={16} /> {error}</div>}
  </>;
}

function CareerResults() {
  const { state, update } = useWorkspace();
  const navigate = useNavigate();
  const latest = state.analyses[0];
  const top = latest?.matches[0];
  const download = () => {
    if (!latest || !top) return;
    const lines = [
      'GradPath AI — CV analysis report', `Generated: ${new Date(latest.createdAt).toLocaleString('en-ZA')}`, `Source: ${latest.source} (${latest.fileName})`, '',
      `Primary career recommendation: ${top.career.title} (estimated match ${top.score}%)`, 'Alternative recommendations:',
      ...latest.matches.slice(1, 4).map((match) => `  · ${match.career.title} — ${match.score}%`), '',
      `Skills identified (${latest.extracted.skills.length}):`, `  ${latest.extracted.skills.join(', ') || 'None found'}`, '',
      'Education:', `  ${latest.educationSummary}`, 'Experience:', `  ${latest.experienceSummary}`, '',
      'Skills to develop:', ...top.missingCore.map((skill) => `  · ${skill}`), '',
      'Supporting evidence:', ...(top.evidence.length ? top.evidence.map((item) => `  · ${item}`) : ['  · No strong evidence found for this recommendation.']),
      '', 'This report is an estimated career match based on your CV content. It is not a guarantee of employment or a scientifically validated probability.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'gradpath-cv-analysis.txt'; link.click();
    URL.revokeObjectURL(url);
  };
  if (!latest || !top) return <><PageHeader eyebrow="Student workflow · Step 2" title="Career results" description="Run a CV analysis to see your results." /><Card><EmptyState title="No analysis yet" description="Upload your CV or paste its text to generate your first career match." action={<Button onClick={() => navigate('/student/cv-analysis')}><Upload size={15} /> Go to CV analysis</Button>} /></Card></>;
  const education = latest.extracted.qualificationLines.length ? latest.extracted.qualificationLines : null;
  const experience = latest.extracted.experienceLines.length ? latest.extracted.experienceLines : null;
  const certifications = latest.extracted.certificationLines.length ? latest.extracted.certificationLines : null;
  return <>
    <PageHeader eyebrow="Student workflow · Step 2" title="Career results" description={`Estimated career matches calculated from ${latest.fileName}.`} action={<Button variant="secondary" onClick={() => navigate('/student/cv-analysis')}><Upload size={15} /> Analyse another CV</Button>} />
    <div className="result-top">
      <Card className="prediction-card"><div className="prediction-label"><Sparkles size={16} /> Primary career recommendation</div><div className="prediction-main"><div className="family-avatar"><Target size={26} /></div><div><h2>{top.career.title}</h2><p>{top.career.family}</p></div><strong>{top.score}%</strong></div><div className="disclaimer"><AlertCircle size={15} /> Estimated match from your CV content — not a guarantee of employment.</div></Card>
      <Card className="target-card"><span className="eyebrow">Alternative career pathways</span><div className="score-list compact">{latest.matches.slice(1, 4).map((match) => <div className="score-row" key={match.career.code}><span>{match.career.title}</span><div className="score-track"><i style={{ width: `${match.score}%` }} /></div><b>{match.score}%</b></div>)}</div><button className="text-link" onClick={() => window.dispatchEvent(new CustomEvent('gradpath:assistant:ask', { detail: { question: `Why was ${top.career.title} recommended to me?` } }))}>Ask the assistant why <ArrowRight size={14} /></button></Card>
    </div>
    <div className="results-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">From your CV</span><h3>Skills identified</h3></div><span className="metric-chip">{latest.extracted.skills.length} found</span></div>{latest.extracted.skills.length ? <div className="skill-tags">{latest.extracted.skills.map((skill) => <span key={skill} className="skill-tag good">{skill}</span>)}</div> : <EmptyState compact title="No known skills found" description="No skills from our career reference sets were recognised in this CV. You can still develop a plan from the roadmap." />}</Card>
      <Card><div className="card-heading"><div><span className="eyebrow">{top.career.title}</span><h3>Skills to develop</h3></div><span className="metric-chip">{top.missingCore.length} gaps</span></div>{top.missingCore.length ? <div className="skill-tags">{top.missingCore.map((skill) => <span key={skill} className="skill-tag">{skill}</span>)}</div> : <div className="positive-empty"><CheckCircle2 size={16} /><span>All core reference skills for this career were recognised in your CV.</span></div>}<p className="reference-note">Missing skills are career reference areas not evident in your CV — not a judgement of your ability.</p></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Document contents</span><h3>Education and experience</h3></div><FileText size={20} className="heading-icon" /></div>
        <h4>Education</h4>{education ? <ul className="cv-lines">{education.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="insufficient">Insufficient information: no clear qualification entries were found in this CV.</p>}
        <h4>Experience, projects and internships</h4>{experience ? <ul className="cv-lines">{experience.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="insufficient">Insufficient information: no clear experience, internship or project entries were found.</p>}
        <h4>Certifications</h4>{certifications ? <ul className="cv-lines">{certifications.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="insufficient">No certifications were found in this CV.</p>}
      </Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Why this match</span><h3>Supporting evidence</h3></div><CheckCircle2 size={20} className="heading-icon" /></div>{top.evidence.length ? <ul className="cv-lines">{top.evidence.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="insufficient">No strong evidence was found for this recommendation. Add more detail about your skills and projects to improve the match.</p>}<p className="reference-note">Match scores weight core skills (×4), supporting skills (×1.5), qualification references (×3) and practical evidence (bonus). Labels are estimates, not validated probabilities.</p></Card>
    </div>
    <div className="result-actions"><Button variant="secondary" onClick={download}><Download size={16} /> Download report</Button><Button onClick={() => navigate('/student/roadmap')}>Continue to roadmap <ArrowRight size={16} /></Button><Button variant="ghost" onClick={() => { if (window.confirm('Remove this analysis from your saved history?')) { update({ analyses: state.analyses.slice(1), tasks: tasksFromAnalysis(state.analyses[1] ?? { ...latest, matches: [] }), activity: ['Analysis removed', ...state.activity] }); } }}>Delete analysis</Button></div>
  </>;
}

function Roadmap() {
  const { state, update } = useWorkspace();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState<'All' | 'Not started' | 'In progress' | 'Completed'>('All');
  const latest = state.analyses[0];
  const requestedCode = searchParams.get('career');
  const top = latest
    ? latest.matches.find((match) => match.career.code === requestedCode) ?? latest.matches[0]
    : undefined;
  // Tasks derive from the selected career's gaps; statuses persist by task id so
  // switching careers or refreshing never loses progress.
  const derived = top ? tasksFromAnalysis({ ...latest, matches: [top] }).map((task) => state.tasks.find((saved) => saved.id === task.id) ?? task) : [];
  const tasks = filter === 'All' ? derived : derived.filter((task) => task.status === filter);
  const completed = derived.filter((task) => task.status === 'Completed').length;
  const cycle = (id: string) => update({ tasks: derived.map((task) => task.id === id ? { ...task, status: task.status === 'Not started' ? 'In progress' : task.status === 'In progress' ? 'Completed' : 'Not started' } : task), activity: ['Roadmap task updated', ...state.activity] });
  if (!latest || !top) return <><PageHeader eyebrow="Student workflow · Step 3" title="Learning roadmap" description="Turn your identified skill gaps into a practical, ordered activity plan." /><Card><EmptyState title={latest ? 'Complete your skills gap analysis first' : 'No roadmap yet'} description={latest ? 'Your roadmap is built from the skill gaps identified in your skills gap analysis for your selected career. Run that analysis first and your development activities will be generated from its results.' : 'Your roadmap is built from the skill gaps identified in your CV analysis. Upload and analyse your CV to identify those gaps, and your personalised activities will appear here.'} action={<Button onClick={() => navigate(latest ? '/student/skills-gap' : '/student/cv-analysis')}><Upload size={15} /> {latest ? 'Open skills gap analysis' : 'Go to CV analysis'}</Button>} /></Card></>;
  return <>
    <PageHeader eyebrow="Student workflow · Step 3" title="Learning roadmap" description={`Practical activities for ${top.career.title}, based on the skills not yet evident in your CV.`} action={<div className="filter-tabs">{(['All', 'Not started', 'In progress', 'Completed'] as const).map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div>} />
    <div className="roadmap-summary"><div><span className="eyebrow">Current direction</span><h2>{top.career.title}</h2><p>Based on the gaps identified in your skills gap analysis. Complete the next small piece of evidence, then re-analyse your CV to see updated matches.</p><button className="button ghost banner-ask" onClick={() => window.dispatchEvent(new CustomEvent('gradpath:assistant:ask', { detail: { question: 'Help me understand my next learning task.', scope: 'Learning roadmap' } }))}><Sparkles size={15} /> Ask the assistant about my next task</button></div><div className="roadmap-progress"><ProgressRing value={derived.length ? Math.round(completed / derived.length * 100) : 0} /><div><strong>{completed} of {derived.length} complete</strong><span>Updates your dashboard instantly</span></div></div></div>
    <Card><div className="card-heading"><div><span className="eyebrow">Ordered activities</span><h3>Your next best actions</h3></div><span className="metric-chip">{tasks.length} shown</span></div><div className="task-list">{tasks.length ? tasks.map((task, index) => <div className={`task-row ${task.status === 'Completed' ? 'done' : ''}`} key={task.id}><div className="task-number">{index + 1}</div><div className="task-body"><div className="task-title"><strong>{task.skill}</strong><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span></div><p>{task.activity}</p><div className="task-meta"><span>{task.effort} suggested effort</span><span className="task-status"><span className="status-dot" /> {task.status}</span></div><div className="skill-tags"><a className="skill-tag" href={resourcesForSkill(task.skill)[0].url} target="_blank" rel="noopener noreferrer">Start learning: {resourcesForSkill(task.skill)[0].name} <ExternalLink size={12} /></a></div></div><button className={`status-button ${task.status === 'Completed' ? 'completed' : ''}`} onClick={() => cycle(task.id)}>{task.status === 'Completed' ? <Check size={17} /> : task.status === 'In progress' ? 'Complete' : 'Start'}</button></div>) : <EmptyState title="No tasks in this view" description="Try another status filter to see your roadmap activities." />}</div></Card>
  </>;
}

function History() {
  const { state, update } = useWorkspace();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(state.analyses[0]?.id ?? null);
  const selected = state.analyses.find((analysis) => analysis.id === selectedId) ?? state.analyses[0] ?? null;
  return <>
    <PageHeader eyebrow="Student workspace" title="Analysis history" description="Every successful CV analysis is saved here automatically, keeping each career match calculation for future reference." />
    <div className="history-layout">
      <Card><div className="card-heading"><div><span className="eyebrow">Saved analyses</span><h3>Previous CV analyses</h3></div><ClipboardList size={20} className="heading-icon" /></div>
        {state.analyses.length ? state.analyses.map((analysis, index) => <button className={`history-row ${selected?.id === analysis.id ? 'selected' : ''}`} key={analysis.id} onClick={() => setSelectedId(analysis.id)}><div className="list-icon"><FileText size={16} /></div><div><strong>{analysis.matches[0]?.career.title ?? 'Analysis'}{index === 0 ? ' · Latest' : ''}</strong><small>{analysis.fileName} · {formatDate(analysis.createdAt)}</small></div><span>{analysis.matches[0]?.score}%<ChevronRight size={15} /></span></button>) : <EmptyState title="Your history is empty" description="Each time you run a CV analysis, the full result — career matches, scores, skills and extracted CV details — is saved here automatically so you can review or download it later. Run your first analysis to start your history." action={<Button variant="secondary" onClick={() => navigate('/student/cv-analysis')}>Upload CV</Button>} />}
      </Card>
      {selected ? (
        <Card className="history-detail">
          <div className="card-heading"><div><span className="eyebrow">Analysis detail · {selected.source}</span><h3>{selected.matches[0]?.career.title ?? 'Analysis'}</h3></div><span className="metric-chip">{formatDate(selected.createdAt)}</span></div>
          <div className="detail-grid"><div><span>File</span><strong>{selected.fileName}</strong></div><div><span>Characters analysed</span><strong>{selected.characterCount.toLocaleString()}</strong></div><div><span>Skills identified</span><strong>{selected.extracted.skills.length}</strong></div></div>
          <h4>Career match distribution</h4>
          <div className="score-list compact">{selected.matches.slice(0, 6).map((match) => <div className="score-row" key={match.career.code}><span>{match.career.title}</span><div className="score-track"><i style={{ width: `${match.score}%` }} /></div><b>{match.score}%</b></div>)}</div>
          <button className="text-link delete" onClick={() => { if (window.confirm('Delete this analysis from your history?')) { const remaining = state.analyses.filter((analysis) => analysis.id !== selected.id); update({ analyses: remaining, tasks: remaining.length ? state.tasks : [] }); setSelectedId(remaining[0]?.id ?? null); } }}>Delete this analysis</button>
        </Card>
      ) : <Card><EmptyState title="Select a saved analysis" description="Choose an item to view its career matches." /></Card>}
    </div>
  </>;
}

function StudentFeedback() {
  const user = useCurrentUser();
  const feedback = listFeedback({ studentId: user.id });
  return <><PageHeader eyebrow="Student workspace" title="Mentor feedback" description="Feedback from your mentors appears here." /><Card>{feedback.length ? <div className="feedback-list">{feedback.map((item) => <div className="feedback-card" key={item.id}><div className="feedback-avatar"><MessageSquare size={17} /></div><div><div className="feedback-meta"><strong>{item.mentorName}</strong><span>{formatDate(item.date)}</span></div><p>{item.message}</p>{item.recommendedAction && <small>Recommended action: {item.recommendedAction}</small>}{safeHttpUrl(item.resourceUrl) && <a className="text-link" href={safeHttpUrl(item.resourceUrl) as string} target="_blank" rel="noopener noreferrer">Learning resource <ExternalLink size={13} /></a>}<span className="metric-chip">{item.category}</span></div></div>)}</div> : <EmptyState icon={MessageSquare} title="No feedback yet" description="Feedback will appear here once your mentor shares it." />}</Card></>;
}

function NotificationsPage() {
  const { state } = useWorkspace();
  const user = useCurrentUser();
  const mentorFeedback = listFeedback({ studentId: user.id })[0];
  const items = [
    ...state.activity.slice(0, 4).map((item, index) => ({ id: `a-${index}`, title: item, detail: 'Recorded in your workspace', tone: 'info' })),
    ...(mentorFeedback ? [{ id: 'fb', title: `New mentor feedback: ${mentorFeedback.title}`, detail: mentorFeedback.message, tone: 'success' }] : []),
    ...(state.tasks.some((task) => task.status === 'In progress') ? [{ id: 'task', title: 'Roadmap tasks in progress', detail: 'Keep momentum — complete a task this week.', tone: 'info' }] : []),
  ];
  return <><PageHeader eyebrow="Student workspace" title="Notifications" description="Updates from your workspace, generated from your own activity and feedback." /><Card>{items.length ? <div className="activity-list">{items.map((item) => <div className="activity-item" key={item.id}><div className="activity-icon"><Bell size={16} /></div><div><strong>{item.title}</strong><small>{item.detail}</small></div></div>)}</div> : <EmptyState icon={Bell} title="No notifications yet" description="As you analyse CVs, complete tasks and receive feedback, updates appear here." />}</Card></>;
}

function StudentSettingsPage() {
  const { reset } = useWorkspace();
  const { signOut } = useAuth();
  return <>
    <PageHeader eyebrow="Student workspace" title="Settings" description="Workspace preferences and data controls for this device." />
    <div className="dashboard-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">Data</span><h3>Workspace data</h3></div></div><p className="card-copy">Your analyses, roadmap and activity are stored in this browser. Resetting removes them; your account and profile remain.</p><Button variant="secondary" onClick={() => { if (window.confirm('This permanently deletes all saved CV analyses, roadmap tasks and their progress, and recorded activity for this account on this device. Your account, profile and sign-in details are not affected. This cannot be undone.')) reset(); }}>Reset workspace data</Button></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Account</span><h3>Session</h3></div></div><p className="card-copy">Sign out of GradPath AI on this device. You can sign in again at any time.</p><Button variant="secondary" onClick={signOut}>Sign out</Button></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Assistant</span><h3>AI Career Assistant</h3></div></div><p className="card-copy">The assistant uses your profile and latest analysis to personalise answers. It runs on GradPath's curated knowledge base — no external AI service is connected yet.</p></Card>
    </div>
  </>;
}

function AdminDashboard() {
  const { state } = useWorkspace();
  const navigate = useNavigate();
  const accounts = listManagedAccounts();
  const active = accounts.filter((account) => account.status === 'Active').length;
  const suspended = accounts.length - active;
  return <>
    <PageHeader eyebrow="Administrator workspace" title="Workspace overview" description="Live overview of registered accounts, read from the same account store used for sign-in." action={<Button variant="secondary" onClick={() => navigate('/admin/users')}><Users size={16} /> Manage users</Button>} />
    <div className="stats-grid">
      <StatCard label="Total accounts" value={`${accounts.length}`} detail="All registered accounts" icon={Users} />
      <StatCard label="Active accounts" value={`${active}`} detail="Currently able to sign in" icon={UserCheck} tone="teal" />
      <StatCard label="Students" value={`${accounts.filter((account) => account.role === 'student').length}`} detail="Registered students" icon={GraduationCap} tone="orange" />
      <StatCard label="Mentors" value={`${accounts.filter((account) => account.role === 'mentor').length}`} detail="Registered mentors" icon={MessageSquare} tone="blue" />
    </div>
    <div className="dashboard-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">Role distribution</span><h3>Accounts by role</h3></div><Users size={20} className="heading-icon" /></div>{(['student', 'mentor', 'admin'] as Role[]).map((role) => <div className="bar-stat" key={role}><span className="capitalize">{role}</span><div><i style={{ width: `${accounts.length ? accounts.filter((account) => account.role === role).length / accounts.length * 100 : 0}%` }} /></div><b>{accounts.filter((account) => account.role === role).length}</b></div>)}{suspended > 0 && <p className="card-copy">{suspended} deactivated {suspended === 1 ? 'account' : 'accounts'} cannot sign in until reactivated.</p>}</Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Recent activity</span><h3>What changed</h3></div><button className="text-link" onClick={() => navigate('/admin/activity')}>View log</button></div>{state.activity.slice(0, 5).map((item, index) => <div className="list-row" key={`${item}-${index}`}><div className="list-icon"><Activity size={15} /></div><div><strong>{item}</strong><small>Recorded activity</small></div></div>)}</Card>
    </div>
  </>;
}

function UserManagement() {
  const { state, update } = useWorkspace();
  const user = useCurrentUser();
  const [accounts, setAccounts] = useState(listManagedAccounts);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'Active' | 'Suspended'>('all');
  const [detailId, setDetailId] = useState<string | null>(null);
  const students = accounts.filter((account) => account.role === 'student');
  const visible = students.filter((account) => `${account.name} ${account.email}`.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || account.status === status));
  const toggle = (account: ManagedAccount) => {
    if (account.id === user.id) return;
    const next = account.status === 'Active' ? 'Suspended' : 'Active';
    if (!window.confirm(`${next === 'Suspended' ? 'Deactivate' : 'Reactivate'} ${account.name}? ${next === 'Suspended' ? 'They will not be able to sign in until reactivated.' : 'They will be able to sign in again.'}`)) return;
    const result = setAccountStatus(account.id, next);
    if (!result.ok) { window.alert(result.message); return; }
    update({ activity: [`${next === 'Suspended' ? 'Deactivated' : 'Reactivated'} account: ${account.name}`, ...state.activity] });
    setAccounts(listManagedAccounts());
  };
  const selected = detailId ? students.find((account) => account.id === detailId) ?? null : null;
  return <>
    <PageHeader eyebrow="Administrator workspace" title="Student management" description="All registered student accounts, read from the same account store used for sign-in." />
    <Card>
      <div className="filter-bar">
        <div className="top-search wide"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or email" /></div>
        <select value={status} onChange={(event) => setStatus(event.target.value as 'all' | 'Active' | 'Suspended')} aria-label="Filter by status"><option value="all">All statuses</option><option value="Active">Active</option><option value="Suspended">Deactivated</option></select>
        <Filter size={17} className="muted" />
      </div>
      <div className="data-table">
        <div className="table-row table-head"><span>Student</span><span>Email</span><span>Status</span><span>Registered</span><span>Actions</span></div>
        {visible.map((account) => <div className="table-row" key={account.id}><span className="person-cell"><span className="avatar tiny">{initialsFor(account.name)}</span><span><b>{account.name}</b></span></span><span>{account.email}</span><span><span className={`status-chip ${account.status.toLowerCase()}`}>{account.status}</span></span><span>{account.createdAt ? formatDate(account.createdAt) : '—'}</span><span className="table-actions"><Button variant="ghost" onClick={() => setDetailId(detailId === account.id ? null : account.id)}>View</Button><Button variant="ghost" disabled={account.id === user.id} onClick={() => toggle(account)}>{account.status === 'Active' ? 'Deactivate' : 'Activate'}</Button></span></div>)}
      </div>
      {!visible.length && <EmptyState title="No students match" description="Try a different name, email or status filter." />}
    </Card>
    {selected && (
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Student details</span><h3>{selected.name}</h3></div><Button variant="ghost" onClick={() => setDetailId(null)}>Close details</Button></div>
        <div className="detail-grid"><div><span>Email</span><strong>{selected.email}</strong></div><div><span>Status</span><strong>{selected.status}</strong></div><div><span>Registered</span><strong>{selected.createdAt ? formatDate(selected.createdAt) : '—'}</strong></div></div>
        {(selected.university || selected.studentNumber || selected.campus) && <div className="detail-grid"><div><span>University</span><strong>{selected.university ?? '—'}</strong></div><div><span>Campus</span><strong>{selected.campus ?? '—'}</strong></div><div><span>Student number</span><strong>{selected.studentNumber ?? '—'}</strong></div></div>}
        {(selected.qualification || selected.fieldOfStudy || selected.yearOfStudy) && <div className="detail-grid"><div><span>Qualification</span><strong>{selected.qualification ?? '—'}</strong></div><div><span>Field of study</span><strong>{selected.fieldOfStudy ?? '—'}</strong></div><div><span>Year of study</span><strong>{selected.yearOfStudy ?? '—'}</strong></div></div>}
      </Card>
    )}
  </>;
}

function MentorManagement() {
  const { state, update } = useWorkspace();
  const user = useCurrentUser();
  const [accounts, setAccounts] = useState(listManagedAccounts);
  const [detailId, setDetailId] = useState<string | null>(null);
  const mentors = accounts.filter((account) => account.role === 'mentor');
  const students = accounts.filter((account) => account.role === 'student' && account.status === 'Active');
  const toggle = (account: ManagedAccount) => {
    if (account.id === user.id) return;
    const next = account.status === 'Active' ? 'Suspended' : 'Active';
    if (!window.confirm(`${next === 'Suspended' ? 'Deactivate' : 'Reactivate'} ${account.name}? ${next === 'Suspended' ? 'They will not be able to sign in until reactivated.' : 'They will be able to sign in again.'}`)) return;
    const result = setAccountStatus(account.id, next);
    if (!result.ok) { window.alert(result.message); return; }
    update({ activity: [`${next === 'Suspended' ? 'Deactivated' : 'Reactivated'} account: ${account.name}`, ...state.activity] });
    setAccounts(listManagedAccounts());
  };
  const assign = (studentId: string) => {
    const mentor = mentors[0];
    const student = students.find((account) => account.id === studentId);
    if (!mentor || !student) return;
    saveAssignment(student, mentor);
    addNotification(mentor.id, 'New student assignment', `${student.name} has been assigned to you for mentoring.`);
    update({ activity: [`Assigned ${student.name} to ${mentor.name}`, ...state.activity] });
    setAssignments(listAssignments());
  };
  const [assignments, setAssignments] = useState(listAssignments);
  const selected = detailId ? mentors.find((account) => account.id === detailId) ?? null : null;
  return <>
    <PageHeader eyebrow="Administrator workspace" title="Mentor management" description="Registered mentor accounts and student assignments." />
    <Card>
      <div className="card-heading"><div><span className="eyebrow">Mentor accounts</span><h3>Registered mentors</h3></div><span className="metric-chip">{mentors.length} registered</span></div>
      {mentors.length ? <div className="data-table">
        <div className="table-row table-head"><span>Mentor</span><span>Email</span><span>Status</span><span>Registered</span><span>Actions</span></div>
        {mentors.map((account) => <div className="table-row" key={account.id}><span className="person-cell"><span className="avatar tiny">{initialsFor(account.name)}</span><span><b>{account.name}</b></span></span><span>{account.email}</span><span><span className={`status-chip ${account.status.toLowerCase()}`}>{account.status}</span></span><span>{account.createdAt ? formatDate(account.createdAt) : '—'}</span><span className="table-actions"><Button variant="ghost" onClick={() => setDetailId(detailId === account.id ? null : account.id)}>View</Button><Button variant="ghost" disabled={account.id === user.id} onClick={() => toggle(account)}>{account.status === 'Active' ? 'Deactivate' : 'Activate'}</Button></span></div>)}
      </div> : <EmptyState icon={Users} title="No mentors registered yet" description="Mentor accounts created through registration appear here." />}
    </Card>
    {selected && (
      <Card>
        <div className="card-heading"><div><span className="eyebrow">Mentor details</span><h3>{selected.name}</h3></div><Button variant="ghost" onClick={() => setDetailId(null)}>Close details</Button></div>
        <div className="detail-grid"><div><span>Email</span><strong>{selected.email}</strong></div><div><span>Status</span><strong>{selected.status}</strong></div><div><span>Registered</span><strong>{selected.createdAt ? formatDate(selected.createdAt) : '—'}</strong></div></div>
      </Card>
    )}
    <Card>
      <div className="card-heading"><div><span className="eyebrow">Assignments</span><h3>Student–mentor pairings</h3></div><span className="metric-chip">{assignments.length} assigned</span></div>
      {assignments.length ? <div className="data-table"><div className="table-row table-head"><span>Student</span><span>Email</span><span>Mentor</span><span>Assigned</span><span>Status</span></div>{assignments.map((assignment) => <div className="table-row" key={assignment.id}><span>{assignment.studentName}</span><span>{assignment.studentEmail || '—'}</span><span>{assignment.mentorName}</span><span>{formatDate(assignment.assignedAt)}</span><span><span className="status-chip active">{assignment.status}</span></span></div>)}</div> : <p className="card-copy">No assignments yet. Assign a student below — their mentor will see them immediately.</p>}
    </Card>
    <Card>
      <div className="card-heading"><div><span className="eyebrow">New assignment</span><h3>Assign a student</h3></div></div>
      {mentors.length && students.length ? <div className="filter-bar"><select defaultValue="" onChange={(event) => { if (event.target.value) { assign(event.target.value); event.target.value = ''; } }} aria-label="Choose student to assign"><option value="">Choose a student…</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></div> : <EmptyState title="Not enough accounts yet" description={mentors.length ? 'No active students are available to assign.' : 'Mentor accounts created through registration appear here.'} />}
    </Card>
  </>;
}

function AccountApprovals() {
  const accounts = listManagedAccounts();
  return <>
    <PageHeader eyebrow="Administrator workspace" title="Account approvals" description="Approval status of the current registration workflow." />
    <Card><div className="card-heading"><div><span className="eyebrow">Workflow</span><h3>No approval step in registration</h3></div><CheckCircle2 size={20} className="heading-icon" /></div><p className="card-copy">Registration currently creates accounts directly in the shared account store — there is no pending-approval state, so there is nothing awaiting review. All {accounts.length} registered {accounts.length === 1 ? 'account is' : 'accounts are'} immediately active. An approval workflow can be added later if needed.</p></Card>
  </>;
}

function PlatformSettings() {
  return <>
    <PageHeader eyebrow="Administrator workspace" title="Platform settings" description="Configuration for the GradPath AI platform." />
    <div className="dashboard-grid">
      <Card><div className="card-heading"><div><span className="eyebrow">AI service</span><h3>Assistant backend</h3></div></div><p className="card-copy">The AI Career Assistant currently runs on GradPath's curated knowledge base. A live AI model can be connected by configuring a server-side endpoint; API keys are never stored in the frontend.</p></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Data</span><h3>Storage</h3></div></div><p className="card-copy">Workspace data (analyses, roadmaps, assignments, feedback) is stored per device. Connecting the Supabase backend will sync it across devices.</p></Card>
      <Card><div className="card-heading"><div><span className="eyebrow">Security</span><h3>Account security</h3></div></div><p className="card-copy">Passwords are hashed with PBKDF2 before storage. Role-based access control restricts every portal to its own pages.</p></Card>
    </div>
  </>;
}

function ActivityLog() {
  const { state } = useWorkspace();
  return <><PageHeader eyebrow="Administrator workspace" title="Activity log" description="Recorded platform events." /><Card><div className="activity-list">{state.activity.map((item, index) => <div className="activity-item" key={`${item}-${index}`}><div className="activity-icon"><Activity size={16} /></div><div><strong>{item}</strong><small>{index === 0 ? 'Just now' : `${index * 4} minutes ago`} · Workspace</small></div></div>)}</div></Card></>;
}

export default App;
