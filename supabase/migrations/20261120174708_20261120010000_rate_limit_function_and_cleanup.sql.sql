/*
# Atomic rate-limit function and expired-challenge cleanup

1. Purpose
Provides the `gradpath-auth` edge function with:
- an atomic, race-condition-safe rate limiter (`consume_login_rate_limit`), and
- a retention cleanup for expired or spent OTP challenges.

2. New function: `consume_login_rate_limit`
- Arguments: `limit_key` (text), `max_attempts` (int), `window_seconds` (int).
- Behaviour: atomically increments the counter for the key inside a rolling window.
  If the counter would exceed `max_attempts`, the attempt is refused and the number of
  seconds until the window resets is returned. Uses a single UPSERT with a row lock
  (via `rc = rc + 1` on re-insert) so parallel requests cannot slip past the limit.
- Returns a table: `allowed` (boolean), `retry_after_seconds` (int).

3. New function: `cleanup_expired_login_challenges`
- Deletes OTP challenge rows that are expired, verified, or invalidated more than 24 hours ago.
  Called opportunistically by the edge function (retention policy).

4. Security changes
- Both functions run as SECURITY DEFINER with a fixed search_path so they can touch the
  RLS-protected tables as the service role.
- EXECUTE is revoked from PUBLIC/anon/authenticated: only service_role may call them.
  The browser never calls these functions directly.

5. Important notes
- No data is read or exposed by these functions beyond allow/refuse decisions.
- The rate-limit table only stores an opaque key hash-free string (e.g. ip + action) and counters.
*/

CREATE OR REPLACE FUNCTION public.consume_login_rate_limit(
  limit_key text,
  max_attempts integer,
  window_seconds integer
)
RETURNS TABLE (allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_count integer;
  window_start timestamptz;
  elapsed integer;
BEGIN
  INSERT INTO public.login_rate_limits (key, window_start, count)
  VALUES (limit_key, now(), 1)
  ON CONFLICT (key) DO UPDATE
    SET count = public.login_rate_limits.count + 1
  RETURNING public.login_rate_limits.count, public.login_rate_limits.window_start
  INTO current_count, window_start;

  elapsed = EXTRACT(EPOCH FROM (now() - window_start));
  IF elapsed >= window_seconds THEN
    -- Window elapsed while we were holding the row: restart the window with this attempt.
    UPDATE public.login_rate_limits
      SET count = 1, window_start = now()
      WHERE key = limit_key
      RETURNING count INTO current_count;
    RETURN QUERY SELECT true, 0;
    RETURN;
  END IF;

  IF current_count > max_attempts THEN
    RETURN QUERY SELECT false, GREATEST(1, window_seconds - elapsed)::integer;
    RETURN;
  END IF;

  RETURN QUERY SELECT true, 0;
END;
$$;

CREATE OR REPLACE FUNCTION public.cleanup_expired_login_challenges()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.login_otp_challenges
  WHERE verified_at IS NOT NULL
     OR invalidated_at IS NOT NULL
     OR expires_at < now() - interval '24 hours';
$$;

REVOKE EXECUTE ON FUNCTION public.consume_login_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_expired_login_challenges() FROM PUBLIC, anon, authenticated;