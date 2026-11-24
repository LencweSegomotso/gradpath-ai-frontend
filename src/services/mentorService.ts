import type { ManagedAccount } from '@/auth/authService';
import { listManagedAccounts } from '@/auth/authService';
import type { CvAnalysis } from '@/services/cvAnalysis';
import type { Assignment } from '@/services/assignmentService';
import { assignmentsForMentor } from '@/services/assignmentService';
import type { WorkspaceState, Task } from '@/workspace/WorkspaceContext';
import { safeHttpUrl } from '@/lib/safeUrl';

// Students' workspaces live in per-account storage. The mentor portal reads them
// read-only through the shared assignment service — never writes student data.
const WORKSPACE_PREFIX = 'gradpath-workspace:';

function readWorkspace(studentId: string): WorkspaceState | null {
  try {
    const raw = localStorage.getItem(`${WORKSPACE_PREFIX}${studentId}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && Array.isArray((parsed as WorkspaceState).analyses)) {
      return { ...defaultWorkspace(), ...(parsed as WorkspaceState) };
    }
  } catch { /* malformed or missing workspace */ }
  return null;
}

// Minimal replica of the workspace default so mentor reads never import app context.
function defaultWorkspace(): WorkspaceState {
  return {
    analyses: [], tasks: [], feedback: [], users: [], activity: ['Workspace ready'], assignments: [], assessment: null,
  };
}

export type StudentSummary = {
  assignment: Assignment;
  account: ManagedAccount | undefined;
  analysis: CvAnalysis | null;
  tasks: Task[];
  taskTotal: number;
  taskCompleted: number;
  taskPercent: number;
  assessmentTopInterest: string | null;
  assessmentCompletedAt: string | null;
  certifications: { certificationName: string; organisation: string; status: string; completedAt?: string }[];
  lastActivity: string | null;
};

export function assignedStudentSummaries(mentorId: string): StudentSummary[] {
  return assignmentsForMentor(mentorId).map((assignment) => {
    const workspace = readWorkspace(assignment.studentId);
    const account = listManagedAccounts().find((account) => account.id === assignment.studentId);
    const analysis = workspace?.analyses[0] ?? null;
    const tasks = workspace?.tasks ?? [];
    const taskTotal = tasks.length;
    const taskCompleted = tasks.filter((task) => task.status === 'Completed').length;
    return {
      assignment,
      account,
      analysis,
      tasks,
      taskTotal,
      taskCompleted,
      taskPercent: taskTotal ? Math.round((taskCompleted / taskTotal) * 100) : 0,
      assessmentTopInterest: workspace?.assessment?.topInterest ?? null,
      assessmentCompletedAt: workspace?.assessment?.completedAt ?? null,
      certifications: workspace?.certifications ?? [],
      lastActivity: workspace?.activity[0] ?? null,
    };
  });
}

export function assignedStudentDetail(mentorId: string, studentId: string): StudentSummary | null {
  return assignedStudentSummaries(mentorId).find((summary) => summary.assignment.studentId === studentId) ?? null;
}

// --- Feedback: shared store keyed by student account id ---

export type FeedbackCategory =
  | 'CV Improvement' | 'Career Guidance' | 'Technical Skills'
  | 'Learning Roadmap' | 'Interview Preparation' | 'General Development';

export type MentorFeedbackItem = {
  id: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  category: FeedbackCategory;
  title: string;
  message: string;
  recommendedAction?: string;
  resourceUrl?: string;
  date: string;
};

const FEEDBACK_KEY = 'gradpath-mentor-feedback';

export function listFeedback(filter?: { studentId?: string; mentorId?: string }): MentorFeedbackItem[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return [];
    let items = parsed.filter((item) => item && typeof item === 'object' && typeof (item as MentorFeedbackItem).id === 'string') as MentorFeedbackItem[];
    if (filter?.studentId) items = items.filter((item) => item.studentId === filter.studentId);
    if (filter?.mentorId) items = items.filter((item) => item.mentorId === filter.mentorId);
    return items;
  } catch { return []; }
}

function writeFeedback(items: MentorFeedbackItem[]): boolean {
  try { localStorage.setItem(FEEDBACK_KEY, JSON.stringify(items)); return true; } catch { return false; }
}

export function addFeedback(item: Omit<MentorFeedbackItem, 'id' | 'date'>): MentorFeedbackItem | null {
  const record: MentorFeedbackItem = { ...item, resourceUrl: safeHttpUrl(item.resourceUrl) ?? undefined, id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, date: new Date().toISOString() };
  if (!writeFeedback([...listFeedback(), record])) return null;
  // Student-side notification: write into the student's own workspace activity.
  try {
    const key = `${WORKSPACE_PREFIX}${item.studentId}`;
    const raw = localStorage.getItem(key);
    const workspace = raw ? JSON.parse(raw) : null;
    if (workspace && typeof workspace === 'object') {
      const next = { ...(workspace as WorkspaceState), activity: [`New mentor feedback: ${item.title}`, ...((workspace as WorkspaceState).activity ?? [])] };
      localStorage.setItem(key, JSON.stringify(next));
    }
  } catch { /* best-effort notification */ }
  return record;
}

// Ownership is checked here, not in the UI: the caller's mentor id must match
// the record's owner, and identity fields can never be patched.
export function updateFeedback(mentorId: string, id: string, patch: Partial<MentorFeedbackItem>): boolean {
  if (!mentorId) return false;
  const all = listFeedback();
  const target = all.find((item) => item.id === id);
  if (!target || target.mentorId !== mentorId) return false;
  const safePatch: Partial<MentorFeedbackItem> = { ...patch };
  delete safePatch.id; delete safePatch.mentorId; delete safePatch.date;
  if ('resourceUrl' in safePatch) safePatch.resourceUrl = safeHttpUrl(safePatch.resourceUrl) ?? undefined;
  const next = all.map((item) => item.id === id && item.mentorId === mentorId ? { ...item, ...safePatch } : item);
  return writeFeedback(next);
}

export function deleteFeedback(mentorId: string, id: string): boolean {
  if (!mentorId) return false;
  const all = listFeedback();
  const target = all.find((item) => item.id === id);
  if (!target || target.mentorId !== mentorId) return false;
  return writeFeedback(all.filter((item) => item.id !== id));
}

// --- Reviews: per student+mentor pair ---

export type ReviewStatus = 'Not reviewed' | 'In review' | 'Reviewed';

export type ReviewRecord = {
  id: string;
  studentId: string;
  mentorId: string;
  status: ReviewStatus;
  notes: string;
  updatedAt: string;
};

const REVIEWS_KEY = 'gradpath-mentor-reviews';

export function listReviews(mentorId: string): ReviewRecord[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return [];
    return (parsed as ReviewRecord[]).filter((item) => item && item.mentorId === mentorId);
  } catch { return []; }
}

function allReviews(): ReviewRecord[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? (parsed as ReviewRecord[]).filter(Boolean) : [];
  } catch { return []; }
}

export function saveReview(mentorId: string, studentId: string, patch: Partial<ReviewRecord>): ReviewRecord | null {
  if (!mentorId) return null;
  // Read the whole store, not just this mentor's slice: writing back a filtered
  // list would delete every other mentor's reviews.
  const everyone = allReviews();
  const existing = everyone.find((review) => review.mentorId === mentorId && review.studentId === studentId);
  const safePatch: Partial<ReviewRecord> = { ...patch };
  delete safePatch.id; delete safePatch.mentorId; delete safePatch.studentId;
  const record: ReviewRecord = existing
    ? { ...existing, ...safePatch, updatedAt: new Date().toISOString() }
    : { id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, studentId, mentorId, status: 'Not reviewed', notes: '', ...safePatch, updatedAt: new Date().toISOString() };
  const others = everyone.filter((review) => !(review.mentorId === mentorId && review.studentId === studentId));
  try { localStorage.setItem(REVIEWS_KEY, JSON.stringify([...others, record])); return record; } catch { return null; }
}

// --- Mentor notifications: shared store keyed by mentor id ---

export type MentorNotification = {
  id: string;
  mentorId: string;
  title: string;
  detail: string;
  date: string;
  read: boolean;
};

const NOTIFICATIONS_KEY = 'gradpath-mentor-notifications';

export function listNotifications(mentorId: string): MentorNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed)) return [];
    return (parsed as MentorNotification[]).filter((item) => item && item.mentorId === mentorId);
  } catch { return []; }
}

function allNotifications(): MentorNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? (parsed as MentorNotification[]).filter(Boolean) : [];
  } catch { return []; }
}

// All three writers below operate on the full store; writing back a
// mentor-filtered list would wipe every other mentor's notifications.
export function addNotification(mentorId: string, title: string, detail: string): void {
  if (!mentorId) return;
  try {
    const next = [...allNotifications(), { id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, mentorId, title, detail, date: new Date().toISOString(), read: false }];
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next));
  } catch { /* best effort */ }
}

export function markNotificationRead(mentorId: string, id: string): void {
  if (!mentorId) return;
  const next = allNotifications().map((item) => item.id === id && item.mentorId === mentorId ? { ...item, read: true } : item);
  try { localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next)); } catch { /* best effort */ }
}

export function markAllNotificationsRead(mentorId: string): void {
  if (!mentorId) return;
  const next = allNotifications().map((item) => item.mentorId === mentorId ? { ...item, read: true } : item);
  try { localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next)); } catch { /* best effort */ }
}

// --- Mentor profile: stored per mentor account ---

export type MentorProfile = {
  professionalTitle?: string;
  biography?: string;
  experience?: string;
  expertise?: string;
  skills?: string;
  qualifications?: string;
};

const PROFILE_KEY = 'gradpath-mentor-profile:';

export function loadMentorProfile(mentorId: string): MentorProfile {
  try {
    const raw = localStorage.getItem(`${PROFILE_KEY}${mentorId}`);
    return raw ? { ...JSON.parse(raw) } : {};
  } catch { return {}; }
}

export function saveMentorProfile(mentorId: string, patch: MentorProfile): boolean {
  try {
    localStorage.setItem(`${PROFILE_KEY}${mentorId}`, JSON.stringify({ ...loadMentorProfile(mentorId), ...patch }));
    return true;
  } catch { return false; }
}
