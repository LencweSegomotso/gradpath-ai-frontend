/*
# Create contact_messages table

1. New Tables
- `contact_messages`: messages sent through the public Contact page.
  - `id` (uuid, primary key)
  - `full_name` (text, 2 to 100 characters)
  - `email` (text, 5 to 254 characters)
  - `subject` (text, 3 to 150 characters)
  - `message` (text, 10 to 2000 characters)
  - `created_at` (timestamptz, defaults to now)

2. Security
- Row level security is enabled.
- The public (anon) role may only INSERT, so visitors can send a message but cannot read, change or delete any message.
- Length checks in the table and the insert policy reject empty or oversized submissions.

3. Notes
- Only the project owner can read submitted messages, through the Supabase dashboard.
- No SELECT policy is granted to anon or authenticated on purpose.
*/

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 150),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON contact_messages TO anon, authenticated;

DROP POLICY IF EXISTS "anon_insert_contact_messages" ON contact_messages;
CREATE POLICY "anon_insert_contact_messages" ON contact_messages FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(full_name) BETWEEN 2 AND 100
  AND char_length(email) BETWEEN 5 AND 254
  AND char_length(subject) BETWEEN 3 AND 150
  AND char_length(message) BETWEEN 10 AND 2000
);
