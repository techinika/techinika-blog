-- Forum/Solutions Forum Tables for Techinika
-- Creates tables, slug support, RLS policies, indexes, and auto-slug trigger

-- 1. Create the "forum_topics" table
CREATE TABLE IF NOT EXISTS forum_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('problem', 'solution')),
    author_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create the "forum_topic_comments" table
CREATE TABLE IF NOT EXISTS forum_topic_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_id UUID NOT NULL REFERENCES forum_topics(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    author_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Backfill slugs for existing rows
UPDATE forum_topics
SET slug = TRIM(BOTH '-' FROM REGEXP_REPLACE(
  LOWER(REGEXP_REPLACE(
    COALESCE(
      NULLIF(title, ''),
      (SELECT string_agg(word, ' ') FROM (
        SELECT unnest(string_to_array(description, ' ')) AS word
        LIMIT 5
      ) AS words)
    ),
    '[^a-z0-9\s-]', '', 'g'
  )),
  '\s+', '-', 'g'
))
WHERE slug IS NULL;

-- Fix any existing slugs that have spaces instead of hyphens
UPDATE forum_topics
SET slug = TRIM(BOTH '-' FROM REGEXP_REPLACE(
  LOWER(REGEXP_REPLACE(slug, '[^a-z0-9\s-]', '', 'g')),
  '\s+', '-', 'g'
))
WHERE slug IS NOT NULL AND slug ~ '\s';

-- Ensure slugs are unique by appending a UUID suffix to duplicates
UPDATE forum_topics
SET slug = slug || '-' || SUBSTRING(id::text, 1, 8)
WHERE slug IN (
  SELECT slug FROM forum_topics GROUP BY slug HAVING COUNT(*) > 1
);

-- Make slug NOT NULL and UNIQUE
ALTER TABLE forum_topics ALTER COLUMN slug SET NOT NULL;
ALTER TABLE forum_topics DROP CONSTRAINT IF EXISTS forum_topics_slug_unique;
ALTER TABLE forum_topics ADD CONSTRAINT forum_topics_slug_unique UNIQUE (slug);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_forum_topics_slug ON forum_topics(slug);
CREATE INDEX IF NOT EXISTS idx_forum_topics_type ON forum_topics(type);
CREATE INDEX IF NOT EXISTS idx_forum_topics_created_at ON forum_topics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_forum_topic_comments_topic_id ON forum_topic_comments(topic_id);
CREATE INDEX IF NOT EXISTS idx_forum_topic_comments_created_at ON forum_topic_comments(created_at DESC);

-- Enable Row Level Security
ALTER TABLE forum_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_topic_comments ENABLE ROW LEVEL SECURITY;

-- RLS policies (drop before create to allow re-runs)
DROP POLICY IF EXISTS "Public can view forum topics" ON forum_topics;
CREATE POLICY "Public can view forum topics" ON forum_topics
    FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can view forum comments" ON forum_topic_comments;
CREATE POLICY "Public can view forum comments" ON forum_topic_comments
    FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can create forum topics" ON forum_topics;
CREATE POLICY "Public can create forum topics" ON forum_topics
    FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public can create forum comments" ON forum_topic_comments;
CREATE POLICY "Public can create forum comments" ON forum_topic_comments
    FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Function to auto-generate a unique hyphenated slug
CREATE OR REPLACE FUNCTION generate_forum_topic_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INT := 0;
BEGIN
  base_slug := LOWER(REGEXP_REPLACE(
    COALESCE(
      NULLIF(TRIM(NEW.title), ''),
      (SELECT string_agg(word, ' ') FROM (
        SELECT unnest(string_to_array(NEW.description, ' ')) AS word
        LIMIT 5
      ) AS words)
    ),
    '[^a-z0-9\s-]', '', 'g'
  ));
  base_slug := TRIM(REGEXP_REPLACE(base_slug, '\s+', '-', 'g'));
  base_slug := TRIM(BOTH '-' FROM base_slug);

  IF base_slug = '' THEN
    base_slug := 'idea';
  END IF;

  final_slug := base_slug;
  WHILE EXISTS (SELECT 1 FROM forum_topics WHERE slug = final_slug AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000')) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;

  NEW.slug := final_slug;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate slug before insert
DROP TRIGGER IF EXISTS trigger_forum_topics_slug ON forum_topics;
CREATE TRIGGER trigger_forum_topics_slug
  BEFORE INSERT ON forum_topics
  FOR EACH ROW
  EXECUTE FUNCTION generate_forum_topic_slug();

-- Grant permissions
GRANT SELECT, INSERT ON forum_topics TO anon, authenticated;
GRANT SELECT, INSERT ON forum_topic_comments TO anon, authenticated;
