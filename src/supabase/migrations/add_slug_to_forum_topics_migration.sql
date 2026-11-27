-- Add slug column to forum_topics for clean URLs
-- Slug is auto-generated from title (or first 5 words of description)

ALTER TABLE forum_topics ADD COLUMN IF NOT EXISTS slug TEXT;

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

-- Ensure slugs are unique by appending a suffix to duplicates
UPDATE forum_topics
SET slug = slug || '-' || SUBSTRING(id::text, 1, 8)
WHERE slug IN (
  SELECT slug FROM forum_topics GROUP BY slug HAVING COUNT(*) > 1
);

-- Now make slug NOT NULL and UNIQUE
ALTER TABLE forum_topics ALTER COLUMN slug SET NOT NULL;
ALTER TABLE forum_topics DROP CONSTRAINT IF EXISTS forum_topics_slug_unique;
ALTER TABLE forum_topics ADD CONSTRAINT forum_topics_slug_unique UNIQUE (slug);

-- Index for fast slug lookup
CREATE INDEX IF NOT EXISTS idx_forum_topics_slug ON forum_topics(slug);

-- Function to generate a unique slug for new topics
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
