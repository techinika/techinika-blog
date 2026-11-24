-- =====================================================
-- COMPANY PROFILE SETTINGS & MULTI-ORGANIZER ACCESS
-- Run this migration in your Supabase SQL Editor.
-- Safe and idempotent to re-run.
-- =====================================================

-- 1. Add MoMo Pay details & organizer email list to companies (featured_startups)
ALTER TABLE featured_startups
  ADD COLUMN IF NOT EXISTS momo_pay_code text,
  ADD COLUMN IF NOT EXISTS momo_pay_name text,
  ADD COLUMN IF NOT EXISTS organizer_emails text[] NOT NULL DEFAULT '{}'::text[];

-- 2. Add per-event organizer emails to events (companies can override or use company emails)
ALTER TABLE events
  ADD COLUMN IF NOT EXISTS organizer_emails text[] NOT NULL DEFAULT '{}'::text[];

CREATE INDEX IF NOT EXISTS idx_featured_startups_organizer_emails
  ON featured_startups USING GIN (organizer_emails);

CREATE INDEX IF NOT EXISTS idx_events_organizer_emails
  ON events USING GIN (organizer_emails);
