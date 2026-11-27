-- =====================================================
-- OPPORTUNITY APPLICATIONS ATTACHMENTS COLUMNS
-- Run this migration in your Supabase SQL Editor.
-- Safe and idempotent to re-run.
-- =====================================================

DO $$
BEGIN
  IF to_regclass('public.applications') IS NOT NULL THEN
    ALTER TABLE public.applications
      ADD COLUMN IF NOT EXISTS resume_url text,
      ADD COLUMN IF NOT EXISTS proposal_url text,
      ADD COLUMN IF NOT EXISTS supporting_docs jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;
