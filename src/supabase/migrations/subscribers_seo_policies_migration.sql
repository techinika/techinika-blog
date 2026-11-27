-- Create the new 'subscribers' table
-- This table will store the emails of your newsletter subscribers.
CREATE TABLE IF NOT EXISTS subscribers (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name TEXT,
    subscribed BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE subscribers
ADD COLUMN IF NOT EXISTS name TEXT,
ADD COLUMN IF NOT EXISTS subscribed BOOLEAN NOT NULL DEFAULT true;

-- Add new columns to the existing 'articles' table
-- This adds the 'tags' and 'summary' columns for improved SEO.
ALTER TABLE articles
ADD COLUMN IF NOT EXISTS tags TEXT,
ADD COLUMN IF NOT EXISTS summary TEXT;

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
-- Assuming you have a 'authors' table for user-specific data.
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create a new subscriber (insert)
DROP POLICY IF EXISTS "Allow anon insert on subscribers" ON subscribers;
CREATE POLICY "Allow anon insert on subscribers"
ON subscribers FOR INSERT WITH CHECK (true);

-- Allow authenticated users to read subscriber data
DROP POLICY IF EXISTS "Allow authenticated select on subscribers" ON subscribers;
CREATE POLICY "Allow authenticated select on subscribers"
ON subscribers FOR SELECT TO authenticated USING (true);

-- Allow anyone to read articles
DROP POLICY IF EXISTS "Allow all read on articles" ON articles;
CREATE POLICY "Allow all read on articles"
ON articles FOR SELECT USING (true);

-- Allow authenticated users to create, update, and delete articles
DROP POLICY IF EXISTS "Allow authenticated write on articles" ON articles;
CREATE POLICY "Allow authenticated write on articles"
ON articles FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Allow anyone to read public author profiles (needed for article author joins)
DROP POLICY IF EXISTS "Allow public read on authors" ON authors;
CREATE POLICY "Allow public read on authors"
ON authors FOR SELECT TO anon, authenticated USING (true);

-- Allow authenticated users to read their own profile
DROP POLICY IF EXISTS "Allow authenticated read on own profile" ON authors;
CREATE POLICY "Allow authenticated read on own profile"
ON authors FOR SELECT USING (auth.uid() = id);

-- Allow authenticated users to update their own profile
DROP POLICY IF EXISTS "Allow authenticated update on own profile" ON authors;
CREATE POLICY "Allow authenticated update on own profile"
ON authors FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

