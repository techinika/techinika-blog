-- Banner Ads Table for Techinika
-- This table stores banner advertisements that can be displayed on various pages

CREATE TABLE IF NOT EXISTS banner_ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    link_url TEXT NOT NULL,
    description TEXT,
    
    -- Location: 'sidebar' for sidebars, 'article_inline' for inside articles
    location TEXT NOT NULL DEFAULT 'sidebar' CHECK (location IN ('sidebar', 'article_inline')),
    
    -- Banner type: 'square' (300x300), 'vertical' (300x600), 'horizontal' (728x90 or 320x100)
    banner_type TEXT NOT NULL DEFAULT 'square' CHECK (banner_type IN ('square', 'vertical', 'horizontal')),
    
    -- Targeting: comma-separated page paths or categories where ad can appear
    -- e.g., '/events,/opportunities' or 'startups,people' 
    target_pages TEXT,
    target_categories TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    
    -- Scheduling
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    
    -- Limits
    max_views INTEGER DEFAULT 0,  -- 0 means unlimited
    current_views INTEGER DEFAULT 0,
    current_clicks INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable pg_trgm extension (required for gin_trgm_ops)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Index for efficient queries
CREATE INDEX IF NOT EXISTS idx_banner_ads_location_active ON banner_ads(location, is_active);

DO $$
DECLARE
    trgm_schema TEXT;
BEGIN
    SELECT n.nspname INTO trgm_schema
    FROM pg_opclass c
    JOIN pg_namespace n ON n.oid = c.opcnamespace
    WHERE c.opcname = 'gin_trgm_ops'
    LIMIT 1;

    IF trgm_schema IS NOT NULL THEN
        EXECUTE format(
            'CREATE INDEX IF NOT EXISTS idx_banner_ads_target_pages ON banner_ads USING gin(target_pages %I.gin_trgm_ops)',
            trgm_schema
        );
        EXECUTE format(
            'CREATE INDEX IF NOT EXISTS idx_banner_ads_target_categories ON banner_ads USING gin(target_categories %I.gin_trgm_ops)',
            trgm_schema
        );
    ELSE
        CREATE INDEX IF NOT EXISTS idx_banner_ads_target_pages ON banner_ads(target_pages);
        CREATE INDEX IF NOT EXISTS idx_banner_ads_target_categories ON banner_ads(target_categories);
    END IF;
END $$;

-- Enable Row Level Security
ALTER TABLE banner_ads ENABLE ROW LEVEL SECURITY;

-- Policy for public read access to active ads
DROP POLICY IF EXISTS "Public can view active banner ads" ON banner_ads;
CREATE POLICY "Public can view active banner ads" ON banner_ads
    FOR SELECT
    USING (is_active = true);

-- Function to get shuffled active banners for a specific location
-- Returns up to 5 random active banners
CREATE OR REPLACE FUNCTION get_banner_ads(
    p_location TEXT,
    p_limit INTEGER DEFAULT 5,
    p_page TEXT DEFAULT NULL,
    p_category TEXT DEFAULT NULL
)
RETURNS SETOF banner_ads AS $$
BEGIN
    RETURN QUERY
    SELECT * FROM banner_ads
    WHERE 
        is_active = true
        AND location = p_location
        -- Check date constraints
        AND (start_date IS NULL OR start_date <= NOW())
        AND (end_date IS NULL OR end_date >= NOW())
        -- Check view limits (0 = unlimited)
        AND (max_views = 0 OR current_views < max_views)
        -- Check page targeting (if specified)
        AND (target_pages IS NULL OR target_pages = '' OR p_page IS NULL OR target_pages LIKE '%' || p_page || '%')
        -- Check category targeting (if specified)
        AND (target_categories IS NULL OR target_categories = '' OR p_category IS NULL OR target_categories LIKE '%' || p_category || '%')
    ORDER BY display_order ASC, RANDOM()
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Function to increment view count when ad is displayed
CREATE OR REPLACE FUNCTION increment_banner_views(p_ad_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE banner_ads
    SET current_views = current_views + 1,
        updated_at = NOW()
    WHERE id = p_ad_id;
END;
$$ LANGUAGE plpgsql;

-- Function to increment click count when ad is clicked
CREATE OR REPLACE FUNCTION increment_banner_clicks(p_ad_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE banner_ads
    SET current_clicks = current_clicks + 1,
        updated_at = NOW()
    WHERE id = p_ad_id;
END;
$$ LANGUAGE plpgsql;

-- Add sample data (optional - for testing)
-- INSERT INTO banner_ads (title, image_url, link_url, location, banner_type, description) VALUES
-- ('Tech Conference 2025', 'https://example.com/banner1.jpg', 'https://example.com/events', 'sidebar', 'square', 'Join the biggest tech event'),
-- ('Startup Funding Guide', 'https://example.com/banner2.jpg', 'https://techinika.com/opportunities', 'sidebar', 'vertical', 'Discover funding opportunities');

-- Grant necessary permissions
GRANT SELECT ON banner_ads TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_banner_ads TO anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_banner_views TO anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_banner_clicks TO anon, authenticated;