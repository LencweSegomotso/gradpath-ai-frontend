import type { ManagedAccount } from '@/auth/authService';
import { listManagedAccounts } from '@/auth/authService';

export type AssignmentStatus = 'Active' | 'Ended';

export type Assignment = {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  mentorId: string;
  mentorName: string;
  mentorEmail: string;
  assignedAt: string;
  status: AssignmentStatus;
};

const ASSIGNMENTS_KEY = 'gradpath-assignments';
const LEGACY_KEYS_PREFIX = 'gradpath-workspace:';

function isAssignment(value: unknown): value is Assignment {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string'
    && typeof candidate.studentId === 'string'
    && typeof candidate.mentorId === 'string'
    && typeof candidate.assignedAt === 'string';
}

export function listAssignments(): Assignment[] {
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) {
      const accounts = listManagedAccounts();
      return parsed.filter(isAssignment).map((assignment) => ({
        ...assignment,
        mentorEmail: assignment.mentorEmail || (accounts.find((account) => account.id === assignment.mentorId)?.email ?? ''),
        status: assignment.status ?? 'Active',
      }));
    }
  } catch { /* fall through to legacy migration */ }
  return migrateLegacyAssignments();
}

function migrateLegacyAssignments(): Assignment[] {
  const migrated: Assignment[] = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith(LEGACY_KEYS_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      const assignments = (parsed as { assignments?: unknown[] } | null)?.assignments;
      if (!Array.isArray(assignments)) continue;
      for (const candidate of assignments) {
        const record = candidate as Record<string, unknown>;
        if (typeof record.id !== 'string' || typeof record.mentorId !== 'string') continue;
        const studentId = typeof record.studentId === 'string'
          ? record.studentId
          : `legacy:${record.studentEmail ?? record.studentName}`;
        const accounts = listManagedAccounts();
        const mentor = accounts.find((account) => account.id === record.mentorId);
        migrated.push({
          id: record.id,
          studentId,
          studentName: String(record.studentName ?? ''),
          studentEmail: String(record.studentEmail ?? ''),
          mentorId: record.mentorId,
          mentorName: typeof record.mentorName === 'string' && record.mentorName ? record.mentorName : mentor?.name ?? 'Mentor',
          mentorEmail: mentor?.email ?? String(record.mentorEmail ?? ''),
          assignedAt: String(record.assignedAt ?? new Date().toISOString()),
          status: 'Active',
        });
      }
      const next = { ...(parsed as object), assignments: [] };
      localStorage.setItem(key, JSON.stringify(next));
      break;
    }
    if (migrated.length) {
      localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch { /* storage unavailable — empty list */ }
  return [];
}

export function saveAssignment(student: ManagedAccount, mentor: ManagedAccount): Assignment {
  const assignment: Assignment = {
    id: `asg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    mentorId: mentor.id,
    mentorName: mentor.name,
    mentorEmail: mentor.email,
    assignedAt: new Date().toISOString(),
    status: 'Active',
  };
  try { localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify([...listAssignments(), assignment])); } catch { /* storage unavailable */ }
  return assignment;
}

export function updateAssignmentStatus(assignmentId: string, status: AssignmentStatus): boolean {
  const next = listAssignments().map((assignment) => assignment.id === assignmentId ? { ...assignment, status } : assignment);
  try { localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(next)); return true; } catch { return false; }
}

export function removeAssignment(assignmentId: string): boolean {
  const next = listAssignments().filter((assignment) => assignment.id !== assignmentId);
  try { localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(next)); return true; } catch { return false; }
}

export function assignmentsForMentor(mentorId: string): Assignment[] {
  return listAssignments().filter((assignment) => assignment.mentorId === mentorId && assignment.status === 'Active');
}

export function countActiveAssignments(): number {
  return listAssignments().filter((assignment) => assignment.status === 'Active').length;
}
