import { describe, it, expect, beforeAll, vi } from 'vitest';
import { authenticate, verifyDevOtp, saveSession, loadSession, clearSession, upsertSeedAccounts, type SeedAccount } from './authService';
import { homePathForRole } from './roles';
import type { AuthUser } from './types';

// In-memory localStorage/sessionStorage so the real account store and session code run
// unmodified against the actual storage architecture.
class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) { return this.map.get(key) ?? null; }
  setItem(key: string, value: string) { this.map.set(key, String(value)); }
  removeItem(key: string) { this.map.delete(key); }
  clear() { this.map.clear(); }
}

vi.stubGlobal('localStorage', new MemoryStorage());
vi.stubGlobal('sessionStorage', new MemoryStorage());

const SEEDS: SeedAccount[] = [
  { name: 'Lencwe Segomotso', email: 'lencwesegomotso@gmail.com', password: 'GradPath@2026Stu!', role: 'student' },
  { name: 'Tumelo Mentor', email: 'tumelo.mentor@graph.com', password: 'GradPath@2026Men!', role: 'mentor' },
  { name: 'Sarah Administrator', email: 'Sarah.admin@graph.com', password: 'GradPath@2026Adm!', role: 'admin' },
];

// Snapshot of the account records (including password hashes) taken right after seeding,
// to prove at the end that no hashes or roles were modified by the login flows.
let snapshot: string;

beforeAll(async () => {
  await upsertSeedAccounts(SEEDS);
  snapshot = localStorage.getItem('gradpath-accounts') ?? '';
});

describe('full login flow: existing account → password → OTP → session → role dashboard', () => {
  it.each(SEEDS)('$role account signs in with original credentials and fixed OTP', async (seed) => {
    // A. original email and password accepted (case-insensitive email, surrounding spaces tolerated)
    const padded = await authenticate(`  ${seed.email.toUpperCase()}  `, seed.password);
    expect(padded.ok).toBe(true);
    const result = await authenticate(seed.email, seed.password);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.user.role).toBe(seed.role);
    expect(result.user.email.toLowerCase()).toBe(seed.email.toLowerCase());

    // B. credentials open the OTP step (simulated by the login page calling verify next)

    // C. fixed internal development code accepted, wrong codes rejected
    await expect(verifyDevOtp('213820')).resolves.toBe(true);
    await expect(verifyDevOtp('000000')).resolves.toBe(false);
    await expect(verifyDevOtp('213821')).resolves.toBe(false);

    // D/E. wrong passwords rejected before any OTP step
    const wrongPassword = await authenticate(seed.email, 'Definitely-Wrong-Password');
    expect(wrongPassword.ok).toBe(false);

    // F. session persisted through the existing architecture, role-based redirect target correct
    saveSession(result.user, false);
    const restored = loadSession();
    expect(restored).not.toBeNull();
    expect(restored?.role).toBe(seed.role);
    expect(homePathForRole(seed.role)).toBe(`/${seed.role}`);
  });

  it('rejects any code other than the fixed internal development code', async () => {
    const wrongCodes = ['213821', '000000', '2138200'];
    for (const wrong of wrongCodes) await expect(verifyDevOtp(wrong)).resolves.toBe(false);
  });

  it('restore after refresh: session reloads from storage and logout clears it, then login works again', async () => {
    const login = await authenticate(SEEDS[0].email, SEEDS[0].password);
    expect(login.ok).toBe(true);
    if (!login.ok) return;

    saveSession(login.user, true); // remember-me path
    expect(loadSession()?.email).toBe(login.user.email);

    clearSession(); // logout
    expect(loadSession()).toBeNull();

    // sign in again after logout
    const again = await authenticate(SEEDS[0].email, SEEDS[0].password);
    expect(again.ok).toBe(true);
  });

  it('leaves original account records and password hashes byte-for-byte unchanged', () => {
    expect(localStorage.getItem('gradpath-accounts') ?? '').toBe(snapshot);
    const stored: unknown = JSON.parse(localStorage.getItem('gradpath-accounts') ?? '[]');
    expect(Array.isArray(stored)).toBe(true);
    const accounts = stored as { user: AuthUser; salt: string; passwordHash: string }[];
    expect(accounts).toHaveLength(SEEDS.length);
    for (const seed of SEEDS) {
      const match = accounts.find((account) => account.user.email.toLowerCase() === seed.email.toLowerCase());
      expect(match).toBeDefined();
      expect(match?.user.role).toBe(seed.role);
      expect(match?.passwordHash).toMatch(/^[0-9a-f]{64}$/); // PBKDF2 SHA-256 hex digest intact
      expect(match?.salt).toMatch(/^[0-9a-f]{32}$/);
    }
  });
});
