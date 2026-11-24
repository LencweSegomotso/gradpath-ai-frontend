/*
# Email OTP login challenges and login rate limiting

1. Purpose
This migration adds the server-side storage needed for mandatory email OTP verification
during graduate/student sign-in. It does not change any existing table.

2. New tables
- `login_otp_challenges`: one row per pending sign-in that has passed password
  verification but not yet completed email code verification.
  - `id` (uuid, primary key) — the challenge identifier.
  - `user_id` (uuid, not null) — references `auth.users(id)`; the account the challenge belongs to.
  - `otp_hash` (text, not null) — SHA-256 hash of the 6-digit code. The plaintext code is NEVER stored.
  - `challenge_token_hash` (text, not null, unique) — SHA-256 hash of the random challenge token the
    browser holds during verification. The plaintext token is never stored, so a database leak cannot
    be used to verify codes.
  - `expires_at` (timestamptz, not null) — when the code stops being accepted (5 minutes default).
  - `attempts` (integer, not null, default 0) — failed verification attempts so far.
  - `max_attempts` (integer, not null, default 5) — allowed failed attempts before the challenge is dead.
  - `resend_count` (integer, not null, default 0) — how many replacement codes have been sent.
  - `last_sent_at` (timestamptz, not null) — used to enforce the resend cooldown server-side.
  - `verified_at` (timestamptz, null) — set when the challenge is successfully verified (single use).
  - `invalidated_at` (timestamptz, null) — set when the challenge is cancelled, expired-out or replaced.
  - `created_at`, `updated_at` (timestamptz, not null) — row timestamps.

3. New table: `login_rate_limits`
Records rolling-window attempt counts per key (for example "ip:1.2.3.4:login" or
"account:user-id:resend") so the server can throttle login attempts, verification
attempts and resend requests without permanent account lockouts.

4. Security changes
- RLS is ENABLED on both tables.
- NO policies are created: the anon and authenticated roles have no direct access at all.
  All reads and writes happen through the `gradpath-auth` edge function, which uses the
  service role and bypasses RLS.
- No grants are given to anon or authenticated. Only `service_role` can touch these tables.
- Indexes on `challenge_token_hash`, `user_id` and `expires_at` support the server queries.

5. Important notes
- Plaintext OTP codes and plaintext challenge tokens are never written to the database.
- A challenge can only be verified once (`verified_at` is checked atomically by the server).
- Expired challenges are invalidated lazily by the server and can be purged by retention cleanup.
*/

CREATE TABLE IF NOT EXISTS public.login_otp_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  otp_hash text NOT NULL,
  challenge_token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts integer NOT NULL DEFAULT 5 CHECK (max_attempts > 0),
  resend_count integer NOT NULL DEFAULT 0 CHECK (resend_count >= 0),
  last_sent_at timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz,
  invalidated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS login_otp_challenges_user_idx ON public.login_otp_challenges (user_id);
CREATE INDEX IF NOT EXISTS login_otp_challenges_expires_idx ON public.login_otp_challenges (expires_at);

CREATE TABLE IF NOT EXISTS public.login_rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0)
);

ALTER TABLE public.login_otp_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_rate_limits ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.login_otp_challenges TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.login_rate_limits TO service_role;