-- Create the new 'subscribers' table
-- This table will store the emails of your newsletter subscribers.
CREATE TABLE subscribers (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add new columns to the existing 'articles' table
-- This adds the 'tags' and 'summary' columns for improved SEO.
ALTER TABLE articles
ADD COLUMN tags TEXT,
ADD COLUMN summary TEXT;

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
-- Assuming you have a 'authors' table for user-specific data.
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;

-- Allow anyone to create a new subscriber (insert)
CREATE POLICY "Allow anon insert on subscribers"
ON subscribers FOR INSERT WITH CHECK (true);

-- Allow authenticated users to read subscriber data
CREATE POLICY "Allow authenticated select on subscribers"
ON subscribers FOR SELECT TO authenticated USING (true);

-- Allow anyone to read articles
CREATE POLICY "Allow all read on articles"
ON articles FOR SELECT USING (true);

-- Allow authenticated users to create, update, and delete articles
CREATE POLICY "Allow authenticated write on articles"
ON articles FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Allow authenticated users to read their own profile
CREATE POLICY "Allow authenticated read on own profile"
ON authors FOR SELECT USING (auth.uid() = id);

-- Allow authenticated users to update their own profile
CREATE POLICY "Allow authenticated update on own profile"
ON authors FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

