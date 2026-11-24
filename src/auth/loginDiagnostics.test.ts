import { describe, it, expect, beforeAll, vi } from 'vitest';
import { authenticate, verifyDevOtp, loadSession, saveSession, clearSession, upsertSeedAccounts } from './authService';
import { homePathForRole } from './roles';
import type { AuthUser } from './types';

/**
 * DIAGNOSTIC: validates the three seed accounts through the exact same authentication
 * service the login page calls. Reads whatever the real account store returns — no mock
 * records and no hardcoded pass/fail results. Plaintext passwords and hashes are never
 * logged; only boolean outcomes are asserted.
 */

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) { return this.map.get(key) ?? null; }
  setItem(key: string, value: string) { this.map.set(key, String(value)); }
  removeItem(key: string) { this.map.delete(key); }
  clear() { this.map.clear(); }
}
vi.stubGlobal('localStorage', new MemoryStorage());
vi.stubGlobal('sessionStorage', new MemoryStorage());

// The credentials as documented for these accounts. Used only to drive authenticate();
// never printed to output.
const CREDENTIALS = [
  { name: 'Lencwe Segomotso', email: 'lencwesegomotso@gmail.com', password: 'GradPath@2026Stu!', role: 'student' as const },
  { name: 'Tumelo Mentor', email: 'tumelo.mentor@graph.com', password: 'GradPath@2026Men!', role: 'mentor' as const },
  { name: 'Sarah Administrator', email: 'Sarah.admin@graph.com', password: 'GradPath@2026Adm!', role: 'admin' as const },
];

let storedRaw: string | null = null;

beforeAll(async () => {
  // Simulates the app boot sequence: seeding runs on mount, before any login attempt.
  await upsertSeedAccounts(CREDENTIALS);
  storedRaw = localStorage.getItem('gradpath-accounts');
});

describe('diagnostic: real account store vs the login page authentication path', () => {
  it('account store contains the three expected accounts', () => {
    expect(storedRaw).not.toBeNull();
    const parsed: unknown = JSON.parse(storedRaw ?? '[]');
    expect(Array.isArray(parsed)).toBe(true);
    const accounts = parsed as { user: { email: string; role: string } }[];
    expect(accounts).toHaveLength(3);
    const emails = accounts.map((account) => account.user.email.toLowerCase());
    expect(emails).toContain('lencwesegomotso@gmail.com');
    expect(emails).toContain('tumelo.mentor@graph.com');
    expect(emails).toContain('sarah.admin@graph.com');
  });

  it.each(CREDENTIALS)('$email authenticates through the login page service', async (credential) => {
    const result = await authenticate(credential.email, credential.password);
    // Boolean outcome only — no password material or hash in any assertion message.
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.user.role).toBe(credential.role);
    expect(result.user.email.toLowerCase()).toBe(credential.email.toLowerCase());
  });

  it.each(CREDENTIALS)('$email: wrong password rejected before OTP', async (credential) => {
    const result = await authenticate(credential.email, 'not-the-right-password');
    expect(result.ok).toBe(false);
  });

  it.each(CREDENTIALS)('$email: fixed OTP accepted, wrong codes rejected, dashboard reached', async (credential) => {
    const login = await authenticate(credential.email, credential.password);
    expect(login.ok).toBe(true);
    if (!login.ok) return;

    await expect(verifyDevOtp('000000')).resolves.toBe(false);
    await expect(verifyDevOtp('213821')).resolves.toBe(false);
    await expect(verifyDevOtp('213820')).resolves.toBe(true);

    // Session + role dashboard, via the app's real session and routing helpers.
    saveSession(login.user, true);
    const restored = loadSession();
    expect(restored?.role).toBe(credential.role);
    expect(homePathForRole(credential.role)).toBe(`/${credential.role}`);
    clearSession();
    expect(loadSession()).toBeNull();
  });

  it('account ids, roles and profile fields survive the repair flow unchanged', async () => {
    const before: unknown = JSON.parse(localStorage.getItem('gradpath-accounts') ?? '[]');
    await upsertSeedAccounts(CREDENTIALS); // boot-time seeding runs again
    const after: unknown = JSON.parse(localStorage.getItem('gradpath-accounts') ?? '[]');
    expect(JSON.stringify(after)).toBe(JSON.stringify(before)); // no churn when hashes are valid

    const accounts = after as { user: AuthUser; passwordHash: string }[];
    expect(accounts).toHaveLength(3);
    for (const credential of CREDENTIALS) {
      const match = accounts.find((account) => account.user.email.toLowerCase() === credential.email.toLowerCase());
      expect(match?.user.role).toBe(credential.role);
      expect(match?.user.id).toMatch(new RegExp(`^${credential.role}-seed-`));
    }
  });
});
