import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '@/auth/AuthContext';
import type { CvAnalysis } from '@/services/cvAnalysis';
import type { CertificationRecord } from '@/services/learningResources';

export type TaskStatus = 'Not started' | 'In progress' | 'Completed';
export type Task = { id: string; skill: string; activity: string; priority: 'High' | 'Medium' | 'Low'; effort: string; status: TaskStatus };
export type Feedback = { id: string; student: string; mentor: string; message: string; date: string };
export type WorkspaceUser = { id: string; name: string; email: string; role: 'student' | 'mentor' | 'admin'; status: 'Active' | 'Suspended' };
export type Assignment = { id: string; studentName: string; studentEmail: string; mentorId: string; mentorName: string; assignedAt: string };

export type WorkspaceState = {
  analyses: CvAnalysis[];
  tasks: Task[];
  certifications?: CertificationRecord[];
  feedback: Feedback[];
  users: WorkspaceUser[];
  activity: string[];
  assignments: Assignment[];
  assessment: { completedAt: string; answers: Record<string, string>; topInterest: string } | null;
};

export const initialState: WorkspaceState = {
  analyses: [], tasks: [], feedback: [], users: [], activity: ['Workspace ready'], assignments: [], assessment: null,
};

const activityForSkill: Record<string, string> = {
  Java: 'Build a small console or Spring Boot application with tests.', Python: 'Complete a small data-cleaning notebook with clear findings.', SQL: 'Write SQL joins and aggregation queries.', Testing: 'Add automated tests to a sample application.', 'REST APIs': 'Build a small REST API with validation.', Git: 'Keep a project history with meaningful commits.', Linux: 'Complete a Linux administration exercise and document it.', Docker: 'Containerise a project and document how to run it.', 'CI/CD': 'Create a pipeline that runs tests on every change.', AWS: 'Deploy a small service and document its architecture.', Azure: 'Deploy a small service to Azure and document it.', Kubernetes: 'Deploy a containerised app to a local cluster.', Terraform: 'Define a repeatable environment with infrastructure as code.', Networking: 'Map a small network and explain its traffic flow.', 'TCP/IP': 'Trace a request through the TCP/IP layers.', Firewalls: 'Configure firewall rules in a safe lab environment.', Statistics: 'Explain a dataset using descriptive statistics and charts.', Excel: 'Build a spreadsheet analysis with clear formulas.', 'Power BI': 'Build a dashboard that answers three business questions.', Tableau: 'Build a Tableau dashboard from a public dataset.', 'Machine learning': 'Compare two simple models and document the evaluation.', Pandas: 'Clean and summarise a dataset with pandas.', HTML: 'Build a small accessible web page.', CSS: 'Style a page with a consistent layout.', JavaScript: 'Build a small interactive feature with JavaScript.', TypeScript: 'Add type safety to a small JavaScript project.', React: 'Build a small React app with several components.', Communication: 'Present a technical recommendation to a non-technical audience.', Documentation: 'Write clear setup instructions for a project.', Troubleshooting: 'Practise diagnosing a set of common IT faults.', 'Customer service': 'Role-play resolving a user support request.', Security: 'Review a sample application for common vulnerabilities.', 'Vulnerability assessment': 'Run a vulnerability scan in a safe lab and document findings.',
};

export function tasksFromAnalysis(analysis: CvAnalysis): Task[] {
  const top = analysis.matches[0];
  if (!top) return [];
  const high = top.missingCore.slice(0, 3);
  const medium = top.missingCore.slice(3, 6);
  const low = top.matchedCore.slice(0, 2);
  const task = (skill: string, priority: Task['priority'], effort: string): Task => ({
    id: `task-${top.career.code}-${skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    skill, activity: activityForSkill[skill] ?? `Practise ${skill.toLowerCase()} through a focused portfolio activity.`,
    priority, effort, status: 'Not started',
  });
  return [
    ...high.map((skill) => task(skill, 'High', '2–3 hours')),
    ...medium.map((skill) => task(skill, 'Medium', '90 minutes')),
    ...low.map((skill) => task(skill, 'Low', '60 minutes')),
  ];
}

const WorkspaceContext = createContext<{
  state: WorkspaceState;
  update: (patch: Partial<WorkspaceState>) => void;
  reset: () => void;
}>({ state: initialState, update: () => undefined, reset: () => undefined });

export function useWorkspace() { return useContext(WorkspaceContext); }

function parseWorkspace(raw: string | null): WorkspaceState | null {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object' && Array.isArray((parsed as WorkspaceState).analyses)) {
      return { ...initialState, ...(parsed as WorkspaceState) };
    }
  } catch { /* malformed storage falls through to a fresh workspace */ }
  return null;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const storageKey = user ? `gradpath-workspace:${user.id}` : null;
  const [state, setState] = useState<WorkspaceState>(initialState);

  useEffect(() => {
    if (!storageKey) {
      setState(initialState);
      return;
    }
    const saved = parseWorkspace(localStorage.getItem(storageKey));
    if (saved) {
      setState(saved);
      return;
    }
    // Legacy data saved before per-account scoping lived under a single shared
    // key with no record of who it belonged to. Adopting it would hand one
    // person's CV analyses to whoever signs in next on the same browser, so it
    // is discarded instead of claimed.
    try { localStorage.removeItem('gradpath-workspace'); } catch { /* storage unavailable */ }
    setState(initialState);
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* storage unavailable */ }
  }, [state, storageKey]);

  const update = (patch: Partial<WorkspaceState>) => setState((current) => ({ ...current, ...patch }));
  const reset = () => {
    if (storageKey) {
      try { localStorage.removeItem(storageKey); } catch { /* storage unavailable */ }
    }
    setState({ ...initialState });
  };
  return <WorkspaceContext.Provider value={{ state, update, reset }}>{children}</WorkspaceContext.Provider>;
}
