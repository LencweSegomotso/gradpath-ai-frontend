import type { Role } from '@/auth/types';

export const PUBLIC_AUTH_PATHS = ['/login', '/register', '/forgot-password'];

export const roleLabels: Record<Role, string> = { student: 'Student', mentor: 'Mentor', admin: 'Administrator' };

export function homePathForRole(role: Role) {
  return `/${role}`;
}

export function initialsFor(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('');
}
