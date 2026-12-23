/*
# Create GABOAI shared creator statistics and message storage

1. New Tables
- `gaboai_users`: Stores the names entered on the welcome screen, first visit time, most recent visit time, and each user's message count.
- `gaboai_messages`: Stores lightweight chat activity so the creator dashboard can show the total number of messages sent.

2. Columns
- `gaboai_users.id`: Unique identifier for a visitor.
- `gaboai_users.name`: Visitor-provided display name, unique and limited to a practical length.
- `gaboai_users.created_at`: First registration timestamp.
- `gaboai_users.last_seen_at`: Most recent app visit timestamp.
- `gaboai_users.message_count`: Number of messages sent by this visitor.
- `gaboai_messages.id`: Unique identifier for a chat event.
- `gaboai_messages.user_name`: Display name attached to the chat event.
- `gaboai_messages.role`: Whether the event came from the visitor or GABOAI.
- `gaboai_messages.content`: Chat text for local-style history and creator reporting.
- `gaboai_messages.created_at`: Chat event timestamp.

3. Security
- Row Level Security is enabled on both tables.
- This app intentionally has no sign-in screen, so anon and authenticated clients can use the public shared statistics tables.
- Separate SELECT, INSERT, UPDATE, and DELETE policies are defined for each table. Delete privileges are not granted to the browser because the product does not need deletion.
- Grants are limited to the operations used by the browser.

4. Important notes
- These tables support a shared creator dashboard rather than private accounts.
- User names are unique so revisits update an existing visitor instead of inflating the user total.
- The frontend still keeps the full chat experience locally for fast, private access on the device.
*/

CREATE TABLE IF NOT EXISTS public.gaboai_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 1 AND 80),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  message_count integer NOT NULL DEFAULT 0 CHECK (message_count >= 0)
);

CREATE TABLE IF NOT EXISTS public.gaboai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_name text NOT NULL CHECK (char_length(user_name) BETWEEN 1 AND 80),
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 12000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.gaboai_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaboai_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.gaboai_users TO anon, authenticated;
GRANT SELECT, INSERT ON public.gaboai_messages TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read GABOAI users" ON public.gaboai_users;
CREATE POLICY "Public can read GABOAI users"
ON public.gaboai_users FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can register GABOAI users" ON public.gaboai_users;
CREATE POLICY "Public can register GABOAI users"
ON public.gaboai_users FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update GABOAI users" ON public.gaboai_users;
CREATE POLICY "Public can update GABOAI users"
ON public.gaboai_users FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete GABOAI users" ON public.gaboai_users;
CREATE POLICY "Public can delete GABOAI users"
ON public.gaboai_users FOR DELETE
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can read GABOAI messages" ON public.gaboai_messages;
CREATE POLICY "Public can read GABOAI messages"
ON public.gaboai_messages FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can add GABOAI messages" ON public.gaboai_messages;
CREATE POLICY "Public can add GABOAI messages"
ON public.gaboai_messages FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update GABOAI messages" ON public.gaboai_messages;
CREATE POLICY "Public can update GABOAI messages"
ON public.gaboai_messages FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete GABOAI messages" ON public.gaboai_messages;
CREATE POLICY "Public can delete GABOAI messages"
ON public.gaboai_messages FOR DELETE
TO anon, authenticated
USING (true);
