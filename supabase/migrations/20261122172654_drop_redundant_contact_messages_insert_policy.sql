/*
  # Remove redundant always-true insert policy on contact_messages

  The table carried two permissive INSERT policies for the same roles. Permissive
  policies are OR'd, so `public_insert_contact_messages` (WITH CHECK true)
  nullified the length validation in `anon_insert_contact_messages` and allowed
  anonymous callers to insert unbounded rows through the Data API.

  Dropping the always-true policy leaves the validating policy binding. No data
  is modified and legitimate contact form submissions continue to work.
*/

DROP POLICY IF EXISTS "public_insert_contact_messages" ON public.contact_messages;
