import { upsertSeedAccounts, type SeedAccount } from '@/auth/authService';

// Local development accounts for the three platform roles.
//
// SECURITY NOTE: these credentials are documented development credentials, agreed
// with the product owner. They exist so the owner and reviewers can sign in to
// each portal in local builds. They are NOT production credentials: before any
// public deployment the account system must move behind the hosted database with
// server-enforced access rules, and these logins must not exist there.
//
// Passwords live in the environment file, not in this source, so the published
// bundle carries no working login. Development builds read them from .env
// (VITE_SEED_STUDENT_PASSWORD / VITE_SEED_MENTOR_PASSWORD / VITE_SEED_ADMIN_PASSWORD)
// and skip seeding entirely when they are absent.

const SEED_EMAILS = {
  student: 'lencwesegomotso@gmail.com',
  mentor: 'tumelo.mentor@graph.com',
  admin: 'Sarah.admin@graph.com',
} as const;

const SEED_NAMES = {
  student: 'Lencwe Segomotso',
  mentor: 'Tumelo Mentor',
  admin: 'Sarah Administrator',
} as const;

function seedAccountsFromEnv(): SeedAccount[] {
  const roles: Array<'student' | 'mentor' | 'admin'> = ['student', 'mentor', 'admin'];
  const seeds: SeedAccount[] = [];
  for (const role of roles) {
    const password = import.meta.env[`VITE_SEED_${role.toUpperCase()}_PASSWORD`];
    if (typeof password !== 'string' || password.length < 12) continue;
    seeds.push({ name: SEED_NAMES[role], email: SEED_EMAILS[role], password, role });
  }
  return seeds;
}

let seedPromise: Promise<void> | null = null;

export function ensureSeedAccounts(): Promise<void> {
  seedPromise ??= (() => {
    const accounts = seedAccountsFromEnv();
    return accounts.length ? upsertSeedAccounts(accounts) : Promise.resolve();
  })();
  return seedPromise;
}
