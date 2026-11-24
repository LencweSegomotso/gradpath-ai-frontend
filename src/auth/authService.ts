import type { AuthUser, ProfileUpdate, Role } from '@/auth/types';
import type { RegistrationValues } from '@/auth/validation';

export type RegistrationInput = Omit<RegistrationValues, 'confirmPassword' | 'acceptedTerms'>;

/**
 * DEVELOPMENT-ONLY fixed verification code. This build is intentionally frontend-only:
 * no email is sent, no external service is contacted. It must never be used in production.
 *
 * The code is stored only as a salted SHA-256 digest so the plaintext never appears in
 * the shipped bundle, page text or devtools-visible strings.
 */
const DEV_OTP_SALT = 'gradpath-dev-otp';
const DEV_OTP_HASH = 'd47130bc05870c4b3cb5dc476ed25ff11d38eacffa808699efd89bb7378e84e6';

export async function verifyDevOtp(code: string): Promise<boolean> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${DEV_OTP_SALT}:${code}`));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex === DEV_OTP_HASH;
}

type StoredAccount = { user: AuthUser; salt: string; passwordHash: string; status?: 'Active' | 'Suspended' };

const SESSION_KEY = 'gradpath-session';
const ACCOUNTS_KEY = 'gradpath-accounts';
const ROLES: Role[] = ['student', 'mentor', 'admin'];
const PBKDF2_ITERATIONS = 100_000;

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string' && typeof candidate.name === 'string' && typeof candidate.email === 'string' && ROLES.includes(candidate.role as Role);
}

function isStoredAccount(value: unknown): value is StoredAccount {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return isAuthUser(candidate.user) && typeof candidate.salt === 'string' && typeof candidate.passwordHash === 'string';
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isStoredAccount) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): boolean {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return true;
  } catch {
    return false;
  }
}

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: encoder.encode(salt), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function authenticate(email: string, password: string): Promise<{ ok: true; user: AuthUser } | { ok: false; message: string }> {
  const normalisedEmail = email.trim().toLowerCase();
  const account = readAccounts().find((item) => item.user.email.toLowerCase() === normalisedEmail);
  const invalid = { ok: false as const, message: 'The email address or password is incorrect. Check your details and try again.' };
  if (!account) return invalid;
  const passwordHash = await hashPassword(password, account.salt);
  if (passwordHash !== account.passwordHash) return invalid;
  if (account.status === 'Suspended') return { ok: false as const, message: 'This account has been deactivated. Contact a GradPath AI administrator for help.' };
  return { ok: true, user: account.user };
}

export async function registerStudent(input: RegistrationInput): Promise<{ ok: true; user: AuthUser } | { ok: false; errors: Record<string, string> }> {
  const email = input.email.trim();
  if (readAccounts().some((item) => item.user.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, errors: { email: 'An account already uses this email address. Sign in or use a different email.' } };
  }
  const salt = randomHex(16);
  const now = new Date().toISOString();
  const user: AuthUser = {
    id: `student-${randomHex(8)}`,
    name: input.fullName.trim(),
    email,
    role: 'student',
    createdAt: now,
    updatedAt: now,
    studentNumber: input.studentNumber.trim() || undefined,
    university: input.university.trim(),
    campus: input.campus.trim(),
    qualification: input.qualification.trim(),
    fieldOfStudy: input.fieldOfStudy.trim(),
    yearOfStudy: input.yearOfStudy,
  };
  const passwordHash = await hashPassword(input.password, salt);
  if (!writeAccounts([...readAccounts(), { user, salt, passwordHash }])) {
    return { ok: false, errors: { form: 'Your account could not be saved in this browser. Check that browser storage is enabled and try again.' } };
  }
  return { ok: true, user };
}

export function updateStudentProfile(userId: string, patch: ProfileUpdate): { ok: true; user: AuthUser } | { ok: false; message: string } {
  const accounts = readAccounts();
  const index = accounts.findIndex((item) => item.user.id === userId);
  if (index === -1) return { ok: false, message: 'Your account could not be found. Sign in again and retry.' };
  const current = accounts[index];
  if (patch.email && accounts.some((item) => item.user.id !== userId && item.user.email.toLowerCase() === patch.email?.toLowerCase())) {
    return { ok: false, message: 'Another account already uses this email address.' };
  }
  const user: AuthUser = { ...current.user, ...patch, updatedAt: new Date().toISOString() };
  const next = accounts.map((item, position) => (position === index ? { ...item, user } : item));
  if (!writeAccounts(next)) return { ok: false, message: 'Your changes could not be saved in this browser. Check that browser storage is enabled.' };
  return { ok: true, user };
}

export type SeedAccount = { name: string; email: string; password: string; role: Role };

export async function upsertSeedAccounts(seeds: SeedAccount[]): Promise<void> {
  const accounts = readAccounts();
  let changed = false;
  for (const seed of seeds) {
    const email = seed.email.trim().toLowerCase();
    const existing = accounts.find((item) => item.user.email.toLowerCase() === email);
    if (existing) {
      const profileIntact = existing.user.role === seed.role && existing.user.name === seed.name;
      // Verify the stored hash actually validates against the documented password with
      // the current PBKDF2 parameters. A stale record written by an earlier app version
      // (different scheme or parameters) would never verify, locking the documented
      // credentials out permanently — repair it in place instead.
      const hashValid = await hashPassword(seed.password, existing.salt) === existing.passwordHash;
      if (profileIntact && hashValid) continue;
      const now = new Date().toISOString();
      const salt = randomHex(16);
      const passwordHash = await hashPassword(seed.password, salt);
      // Same account record: id, role and profile fields are preserved. Only the hash
      // material is refreshed so the documented credentials verify again.
      const user: AuthUser = profileIntact ? existing.user : { ...existing.user, name: seed.name, role: seed.role, updatedAt: now };
      const position = accounts.findIndex((item) => item === existing);
      accounts[position] = { user, salt, passwordHash };
      changed = true;
      continue;
    }
    const salt = randomHex(16);
    const passwordHash = await hashPassword(seed.password, salt);
    const now = new Date().toISOString();
    const user: AuthUser = { id: `${seed.role}-seed-${randomHex(8)}`, name: seed.name, email, role: seed.role, createdAt: now, updatedAt: now };
    accounts.push({ user, salt, passwordHash });
    changed = true;
  }
  if (changed) writeAccounts(accounts);
}

export function loadSession(): AuthUser | null {
  for (const storage of [localStorage, sessionStorage]) {
    try {
      const raw = storage.getItem(SESSION_KEY);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (!isAuthUser(parsed)) continue;
      // Never trust the role carried in the session blob: reconcile it against
      // the stored account record, and reject sessions for accounts that no
      // longer exist or have been suspended.
      const account = listManagedAccounts().find((candidate) => candidate.id === parsed.id);
      if (!account || account.status === 'Suspended') {
        clearSession();
        return null;
      }
      return { ...parsed, email: account.email, role: account.role };
    } catch {
      continue;
    }
  }
  return null;
}

export function saveSession(user: AuthUser, remember: boolean) {
  clearSession();
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(user));
}

export function refreshSession(user: AuthUser) {
  const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
  if (storage.getItem(SESSION_KEY)) storage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export type ManagedAccount = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'Active' | 'Suspended';
  createdAt?: string;
  university?: string;
  qualification?: string;
  fieldOfStudy?: string;
  yearOfStudy?: string;
  studentNumber?: string;
  campus?: string;
};

export function listManagedAccounts(): ManagedAccount[] {
  return readAccounts()
    .map(({ user, status }): ManagedAccount => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: status ?? 'Active',
      createdAt: user.createdAt,
      university: user.university,
      qualification: user.qualification,
      fieldOfStudy: user.fieldOfStudy,
      yearOfStudy: user.yearOfStudy,
      studentNumber: user.studentNumber,
      campus: user.campus,
    }))
    .sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
}

export function setAccountStatus(accountId: string, status: 'Active' | 'Suspended'): { ok: true } | { ok: false; message: string } {
  const accounts = readAccounts();
  const index = accounts.findIndex((item) => item.user.id === accountId);
  if (index === -1) return { ok: false, message: 'The account could not be found. Refresh the page and try again.' };
  accounts[index] = { ...accounts[index], status };
  if (!writeAccounts(accounts)) return { ok: false, message: 'The status change could not be saved in this browser. Check that browser storage is enabled.' };
  return { ok: true };
}

export function countAccountsByRole(role: Role): number {
  return readAccounts().filter((item) => item.user.role === role).length;
}
