import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList } from 'lucide-react';
import { Card, EmptyState, PageHeader } from '@/workspace/ui';
import { useWorkspace } from '@/workspace/WorkspaceContext';

type Question = { id: string; text: string; options: { label: string; interests: string }[] };

const QUESTIONS: Question[] = [
  { id: 'q1', text: 'Which kind of work day appeals to you most?', options: [
    { label: 'Building and shipping applications', interests: 'Software development / Web development' },
    { label: 'Designing mobile experiences', interests: 'Mobile development' },
    { label: 'Finding patterns in data', interests: 'Data analytics / Data science' },
    { label: 'Protecting systems from attacks', interests: 'Cybersecurity' },
  ] },
  { id: 'q2', text: 'Which school or study activity did you enjoy most?', options: [
    { label: 'Programming assignments', interests: 'Software development / Mobile development' },
    { label: 'Databases and SQL', interests: 'Data analytics / Software development' },
    { label: 'Network configuration', interests: 'Networking / Cybersecurity' },
    { label: 'Spreadsheets and reports', interests: 'Data analytics' },
  ] },
  { id: 'q3', text: 'How do you prefer to solve problems?', options: [
    { label: 'Step-by-step logic and structure', interests: 'Software development / Systems analysis' },
    { label: 'Visually, through interfaces', interests: 'Web development / Mobile development' },
    { label: 'With evidence and numbers', interests: 'Data analytics / Data science' },
    { label: 'Hands-on, by trial and error', interests: 'IT support / Networking' },
  ] },
  { id: 'q4', text: 'Which work environment suits you best?', options: [
    { label: 'A product team building releases', interests: 'Software development / Web development' },
    { label: 'Analysing information for decisions', interests: 'Data analytics / Data science' },
    { label: 'Infrastructure and operations', interests: 'Cloud computing / Networking' },
    { label: 'Helping people directly', interests: 'IT support' },
  ] },
  { id: 'q5', text: 'What would you most like to be known for?', options: [
    { label: 'Writing excellent code', interests: 'Software development / Mobile development' },
    { label: 'Turning data into insight', interests: 'Data analytics / Data science' },
    { label: 'Keeping systems secure and reliable', interests: 'Cybersecurity / Cloud computing' },
    { label: 'Designing how systems fit together', interests: 'Systems analysis / Software development' },
  ] },
];

export function AssessmentPage() {
  const navigate = useNavigate();
  const { state, update } = useWorkspace();
  const [step, setStep] = useState(() => (state.assessment ? QUESTIONS.length : 0));
  const [answers, setAnswers] = useState<Record<string, string>>(() => state.assessment?.answers ?? {});

  const answer = (question: Question, label: string) => {
    const next = { ...answers, [question.id]: label };
    setAnswers(next);
    const isLast = step === QUESTIONS.length - 1;
    if (!isLast) return setStep(step + 1);
    const counts: Record<string, number> = {};
    for (const question of QUESTIONS) {
      const option = question.options.find((item) => item.label === next[question.id]);
      if (option) for (const interest of option.interests.split(' / ')) counts[interest] = (counts[interest] ?? 0) + 1;
    }
    const topInterest = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    update({ assessment: { completedAt: new Date().toISOString(), answers: next, topInterest }, activity: ['Career assessment completed', ...state.activity] });
    setStep(QUESTIONS.length);
  };

  const current = QUESTIONS[step];

  return <>
    <PageHeader eyebrow="Discover yourself" title="Career assessment" description="Five quick questions about how you like to work. Combined with your CV analysis, this sharpens your career direction." />
    {step < QUESTIONS.length && current ? (
      <Card className="assessment-card">
        <div className="assessment-progress"><span>Question {step + 1} of {QUESTIONS.length}</span><div className="large-progress"><i style={{ width: `${(step / QUESTIONS.length) * 100}%` }} /></div></div>
        <h3>{current.text}</h3>
        <div className="assessment-options">
          {current.options.map((option) => <button key={option.label} onClick={() => answer(current, option.label)}>{option.label}<ArrowRight size={15} /></button>)}
        </div>
      </Card>
    ) : state.assessment ? (
      <Card className="assessment-result">
        <div className="card-heading"><div><span className="eyebrow">Completed {new Date(state.assessment.completedAt).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}</span><h3>Your strongest interest: {state.assessment.topInterest}</h3></div><CheckCircle2 size={22} className="heading-icon" /></div>
        <p className="card-copy">This reflects how you answered the assessment. Compare it with your CV analysis result: when the two point the same way, you can be more confident in that direction. When they differ, explore both — your CV shows what you can evidence today, this quiz shows what energises you.</p>
        <div className="result-actions">
          <button className="button secondary" onClick={() => { setAnswers({}); setStep(0); update({ assessment: null }); }}>Retake assessment</button>
          <button className="button primary" onClick={() => navigate('/student/results')}>Compare with CV results <ArrowRight size={15} /></button>
        </div>
      </Card>
    ) : (
      <Card><EmptyState icon={ClipboardList} title="Nothing to show" description="Complete the assessment to see your interest profile." /></Card>
    )}
  </>;
}
