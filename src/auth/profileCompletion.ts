import type { AuthUser } from '@/auth/types';

const PROFILE_FIELDS: { label: string; filled: (user: AuthUser) => boolean }[] = [
  { label: 'Full name', filled: (user) => Boolean(user.name) },
  { label: 'Login email', filled: (user) => Boolean(user.email) },
  { label: 'University email', filled: (user) => Boolean(user.universityEmail) },
  { label: 'Student number', filled: (user) => Boolean(user.studentNumber) },
  { label: 'University', filled: (user) => Boolean(user.university) },
  { label: 'Campus', filled: (user) => Boolean(user.campus) },
  { label: 'Qualification', filled: (user) => Boolean(user.qualification) },
  { label: 'Field of study', filled: (user) => Boolean(user.fieldOfStudy) },
  { label: 'Year of study', filled: (user) => Boolean(user.yearOfStudy) },
  { label: 'Career interests', filled: (user) => Boolean(user.careerInterests) },
  { label: 'Skills', filled: (user) => Boolean(user.skills?.length) },
];

export function profileCompletion(user: AuthUser) {
  const missing = PROFILE_FIELDS.filter((field) => !field.filled(user)).map((field) => field.label);
  const percent = Math.round(((PROFILE_FIELDS.length - missing.length) / PROFILE_FIELDS.length) * 100);
  return { percent, missing };
}
