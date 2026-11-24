/*
# Remove custom OTP login infrastructure (replaced by Supabase Auth managed email OTP)

1. Purpose
The previous implementation added custom OTP challenge storage and rate limiting for a
custom edge-function login flow. The project now uses Supabase Auth's built-in managed
email OTP, which generates, sends, expires and verifies codes on the provider side.
These custom objects are therefore redundant and are removed.

2. Dropped objects
- Table `public.login_otp_challenges` (custom OTP challenge rows).
- Table `public.login_rate_limits` (custom rate-limit counters).
- Function `public.consume_login_rate_limit(text, integer, integer)`.
- Function `public.cleanup_expired_login_challenges()`.

3. Security changes
- Both tables were RLS-locked with no policies (service-role only); no data exposure existed.
  They are dropped cleanly. No user-created data is lost (tables were challenge/counter storage only).
- The SECURITY DEFINER helper functions and their revoked EXECUTE grants are removed with them.

4. Untouched
- `public.contact_messages` and its policies remain exactly as before.
- Supabase Auth's own managed tables (auth schema) handle OTP challenges going forward.
*/

DROP FUNCTION IF EXISTS public.consume_login_rate_limit(text, integer, integer);
DROP FUNCTION IF EXISTS public.cleanup_expired_login_challenges();
DROP TABLE IF EXISTS public.login_otp_challenges;
DROP TABLE IF EXISTS public.login_rate_limits;