-- =====================================================
-- COMPANY OPERATING STATUS (ACTIVE / DISCONTINUED),
-- ARTICLE CUSTOM NOTICE, AND ARTICLE DATE INDEXING
-- Run in the Supabase SQL Editor (idempotent).
-- =====================================================

-- 1. featured_startups: track whether a company is active or discontinued
--    (keeps discontinued companies visible instead of deleting them)
ALTER TABLE public.featured_startups
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_featured_startups_is_active
  ON public.featured_startups (is_active)
  WHERE status = 'published';

-- 2. articles: support an optional custom editorial notice banner
--    (e.g., to inform readers that a company covered no longer exists)
ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS notice text,
  ADD COLUMN IF NOT EXISTS notice_title text;

-- 3. articles: ensure published_at exists and index (published_at, created_at)
--    for chronological ordering without using updated_at
ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS published_at timestamp with time zone;

CREATE INDEX IF NOT EXISTS idx_articles_published_or_created
  ON public.articles (published_at DESC NULLS LAST, created_at DESC)
  WHERE status = 'published';
