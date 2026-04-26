-- =====================================================
-- SUPABASE EGRESS OPTIMIZATION - DATABASE INDEXES
-- =====================================================

-- Articles: Most common query patterns
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_articles_status_published ON articles(status, published_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_articles_category_published ON articles(category_id, published_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_articles_slug_lang ON articles(slug, lang);

-- Articles: For full-text search if needed
CREATE INDEX IF NOT EXISTS idx_articles_title_search ON articles USING gin(to_tsvector('english', title));

-- Categories: frequently joined
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);

-- Opportunities: Common queries
CREATE INDEX IF NOT EXISTS idx_opportunities_status_expires ON opportunities(status, expires_at) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_opportunities_type ON opportunities(type);
CREATE INDEX IF NOT EXISTS idx_opportunities_slug ON opportunities(slug);
CREATE INDEX IF NOT EXISTS idx_opportunities_featured ON opportunities(featured, created_at DESC) WHERE featured = true;

-- Companies: Common queries
CREATE INDEX IF NOT EXISTS idx_companies_status ON companies(status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_companies_slug ON companies(slug);
CREATE INDEX IF NOT EXISTS idx_companies_featured ON companies(featured, created_at DESC) WHERE featured = true;

-- Technologies: Common queries
CREATE INDEX IF NOT EXISTS idx_technologies_status ON technologies(status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_technologies_slug ON technologies(slug);

-- Events: Common queries
CREATE INDEX IF NOT EXISTS idx_events_status_date ON events(status, start_date) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_events_upcoming ON events(start_date) WHERE start_date > now();

-- Users: For authentication lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username) WHERE username IS NOT NULL;

-- Comments: Article comments
CREATE INDEX IF NOT EXISTS idx_comments_article ON comments(article_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_user ON comments(user_id);

-- Subscribers: Newsletter
CREATE INDEX IF NOT EXISTS idx_subscribers_email ON subscribers(email) WHERE subscribed = true;

-- =====================================================
-- QUERY OPTIMIZATIONS
-- =====================================================

-- Analyze tables to update query planner stats
ANALYZE articles;
ANALYZE categories;
ANALYZE opportunities;
ANALYZE companies;
ANALYZE technologies;
ANALYZE events;
ANALYZE users;
ANALYZE comments;
ANALYZE subscribers;