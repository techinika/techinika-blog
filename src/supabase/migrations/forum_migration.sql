-- Forum/Solutions Forum Tables for Techinika
-- Supports the solutions-forum page where users can post problems and solutions

-- 1. Create the "forum_topics" table
CREATE TABLE IF NOT EXISTS forum_topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Enable Row Level Security
ALTER TABLE forum_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_topic_comments ENABLE ROW LEVEL SECURITY;

-- Policy for public read access on forum topics
DROP POLICY IF EXISTS "Public can view forum topics" ON forum_topics;
CREATE POLICY "Public can view forum topics" ON forum_topics
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Policy for public read access on forum comments
DROP POLICY IF EXISTS "Public can view forum comments" ON forum_topic_comments;
CREATE POLICY "Public can view forum comments" ON forum_topic_comments
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Policy for public insert access on forum topics
DROP POLICY IF EXISTS "Public can create forum topics" ON forum_topics;
CREATE POLICY "Public can create forum topics" ON forum_topics
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Policy for public insert access on forum comments
DROP POLICY IF EXISTS "Public can create forum comments" ON forum_topic_comments;
CREATE POLICY "Public can create forum comments" ON forum_topic_comments
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_forum_topics_type ON forum_topics(type);
CREATE INDEX IF NOT EXISTS idx_forum_topics_created_at ON forum_topics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_forum_topic_comments_topic_id ON forum_topic_comments(topic_id);
CREATE INDEX IF NOT EXISTS idx_forum_topic_comments_created_at ON forum_topic_comments(created_at DESC);

-- Grant necessary permissions
GRANT SELECT, INSERT ON forum_topics TO anon, authenticated;
GRANT SELECT, INSERT ON forum_topic_comments TO anon, authenticated;
