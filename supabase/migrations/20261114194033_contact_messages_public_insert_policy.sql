/*
# Allow public contact form submissions

1. Modified Tables
- `contact_messages`: the public contact form can now save new messages.

2. Security
- Row level security remains enabled.
- Anonymous and signed-in visitors may only INSERT. They cannot read, change, delete or truncate stored messages.
- All previously granted table privileges for these roles are removed before the insert privilege is granted, so the grant set is exact.
- Messages can be read by administrators through the service role only.

3. Notes
- The insert policy accepts any row. Field length and format limits are enforced by the table's check constraints.
*/

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON contact_messages FROM anon, authenticated;
GRANT INSERT ON contact_messages TO anon, authenticated;

DROP POLICY IF EXISTS "public_insert_contact_messages" ON contact_messages;
CREATE POLICY "public_insert_contact_messages" ON contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
