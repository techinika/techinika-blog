-- Top Banner Table for announcements and advertising
-- This table stores banner content that appears at the top of the website

CREATE TABLE IF NOT EXISTS top_banner (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    link_url TEXT,
    link_text TEXT,
    background_color TEXT DEFAULT '#E11D48',
    text_color TEXT DEFAULT '#FFFFFF',
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE top_banner ENABLE ROW LEVEL SECURITY;

-- Policy for public read access to active banners
DROP POLICY IF EXISTS "Public can view active top banners" ON top_banner;
CREATE POLICY "Public can view active top banners" ON top_banner
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Index for efficient date queries
CREATE INDEX IF NOT EXISTS idx_top_banner_dates ON top_banner(start_date, end_date);

-- Function to get active banners
CREATE OR REPLACE FUNCTION get_active_top_banners()
RETURNS SETOF top_banner AS $$
    SELECT * FROM top_banner
    WHERE is_active = true
    AND start_date <= NOW()
    AND end_date >= NOW()
    ORDER BY display_order ASC;
$$ LANGUAGE sql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_active_top_banners TO anon, authenticated;
