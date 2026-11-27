-- =====================================================
-- RLS HARDENING FOR SENSITIVE TABLES — SAFE & IDEMPOTENT
-- Run this in the Supabase SQL Editor.
-- Safe to re-run repeatedly; missing optional tables
-- (e.g., user_events, campaign_articles, campaign_recipients)
-- are skipped automatically instead of aborting with 42P01.
-- =====================================================

-- ── user_company ───────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.user_company') IS NOT NULL THEN
    ALTER TABLE public.user_company ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "user_company_select_own" ON public.user_company;
    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'user_company' AND column_name = 'user_id'
    ) THEN
      CREATE POLICY "user_company_select_own" ON public.user_company
        FOR SELECT USING (auth.uid() = user_id);
    END IF;

    REVOKE ALL ON public.user_company FROM anon, authenticated;
  END IF;
END $$;

-- ── applications ───────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.applications') IS NOT NULL THEN
    ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "applications_insert_anon" ON public.applications;
    CREATE POLICY "applications_insert_anon" ON public.applications
      FOR INSERT WITH CHECK (true);

    DROP POLICY IF EXISTS "applications_select_anon" ON public.applications;
    CREATE POLICY "applications_select_anon" ON public.applications
      FOR SELECT USING (true);

    GRANT INSERT, SELECT ON public.applications TO anon, authenticated;
    REVOKE UPDATE, DELETE, TRUNCATE ON public.applications FROM anon, authenticated;
  END IF;
END $$;

-- ── applications_feedback ──────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.applications_feedback') IS NOT NULL THEN
    ALTER TABLE public.applications_feedback ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.applications_feedback FROM anon, authenticated;
  END IF;
END $$;

-- ── event_registrations ────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.event_registrations') IS NOT NULL THEN
    ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "event_registrations_select_own" ON public.event_registrations;
    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'event_registrations' AND column_name = 'user_id'
    ) THEN
      CREATE POLICY "event_registrations_select_own" ON public.event_registrations
        FOR SELECT USING (auth.uid() = user_id);
    END IF;

    REVOKE ALL ON public.event_registrations FROM anon, authenticated;
    GRANT SELECT ON public.event_registrations TO authenticated;
  END IF;
END $$;

-- ── event_invoices ─────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.event_invoices') IS NOT NULL THEN
    ALTER TABLE public.event_invoices ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.event_invoices FROM anon, authenticated;
  END IF;
END $$;

-- ── user_events ────────────────────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.user_events') IS NOT NULL THEN
    ALTER TABLE public.user_events ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.user_events FROM anon, authenticated;
  END IF;
END $$;

-- ── email campaign internals ──────────────────────────────
DO $$
BEGIN
  IF to_regclass('public.campaigns') IS NOT NULL THEN
    ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.campaigns FROM anon, authenticated;
  END IF;

  IF to_regclass('public.campaign_articles') IS NOT NULL THEN
    ALTER TABLE public.campaign_articles ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.campaign_articles FROM anon, authenticated;
  END IF;

  IF to_regclass('public.campaign_recipients') IS NOT NULL THEN
    ALTER TABLE public.campaign_recipients ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.campaign_recipients FROM anon, authenticated;
  END IF;
END $$;

-- ── Public content tables: keep reads, block anonymous writes ──
DO $$
BEGIN
  IF to_regclass('public.featured_startups') IS NOT NULL THEN
    ALTER TABLE public.featured_startups ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "featured_startups_select_public" ON public.featured_startups;
    CREATE POLICY "featured_startups_select_public" ON public.featured_startups
      FOR SELECT USING (true);
    REVOKE ALL ON public.featured_startups FROM anon, authenticated;
    GRANT SELECT ON public.featured_startups TO anon, authenticated;
  END IF;

  IF to_regclass('public.events') IS NOT NULL THEN
    ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "events_select_public" ON public.events;
    CREATE POLICY "events_select_public" ON public.events
      FOR SELECT USING (true);

    DROP POLICY IF EXISTS "events_update_counters" ON public.events;
    CREATE POLICY "events_update_counters" ON public.events
      FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

    REVOKE ALL ON public.events FROM anon, authenticated;
    GRANT SELECT ON public.events TO anon, authenticated;
    GRANT UPDATE (views, external_link_clicks) ON public.events TO anon, authenticated;
  END IF;

  IF to_regclass('public.opportunities') IS NOT NULL THEN
    ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "opportunities_select_public" ON public.opportunities;
    CREATE POLICY "opportunities_select_public" ON public.opportunities
      FOR SELECT USING (true);

    DROP POLICY IF EXISTS "opportunities_update_counters" ON public.opportunities;
    CREATE POLICY "opportunities_update_counters" ON public.opportunities
      FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

    REVOKE ALL ON public.opportunities FROM anon, authenticated;
    GRANT SELECT ON public.opportunities TO anon, authenticated;
    GRANT UPDATE (views, external_link_clicks) ON public.opportunities TO anon, authenticated;
  END IF;

  IF to_regclass('public.event_schedule') IS NOT NULL THEN
    ALTER TABLE public.event_schedule ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "event_schedule_select_public" ON public.event_schedule;
    CREATE POLICY "event_schedule_select_public" ON public.event_schedule
      FOR SELECT USING (true);
    REVOKE ALL ON public.event_schedule FROM anon, authenticated;
    GRANT SELECT ON public.event_schedule TO anon, authenticated;
  END IF;

  IF to_regclass('public.event_tickets') IS NOT NULL THEN
    ALTER TABLE public.event_tickets ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "event_tickets_select_public" ON public.event_tickets;
    CREATE POLICY "event_tickets_select_public" ON public.event_tickets
      FOR SELECT USING (true);
    REVOKE ALL ON public.event_tickets FROM anon, authenticated;
    GRANT SELECT ON public.event_tickets TO anon, authenticated;
  END IF;

  IF to_regclass('public.event_meta_details') IS NOT NULL THEN
    ALTER TABLE public.event_meta_details ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "event_meta_details_select_public" ON public.event_meta_details;
    CREATE POLICY "event_meta_details_select_public" ON public.event_meta_details
      FOR SELECT USING (true);
    REVOKE ALL ON public.event_meta_details FROM anon, authenticated;
    GRANT SELECT ON public.event_meta_details TO anon, authenticated;
  END IF;

  IF to_regclass('public.speakers') IS NOT NULL THEN
    ALTER TABLE public.speakers ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "speakers_select_public" ON public.speakers;
    CREATE POLICY "speakers_select_public" ON public.speakers
      FOR SELECT USING (true);
    REVOKE ALL ON public.speakers FROM anon, authenticated;
    GRANT SELECT ON public.speakers TO anon, authenticated;
  END IF;

  IF to_regclass('public.event_speakers') IS NOT NULL THEN
    ALTER TABLE public.event_speakers ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "event_speakers_select_public" ON public.event_speakers;
    CREATE POLICY "event_speakers_select_public" ON public.event_speakers
      FOR SELECT USING (true);
    REVOKE ALL ON public.event_speakers FROM anon, authenticated;
    GRANT SELECT ON public.event_speakers TO anon, authenticated;
  END IF;

  IF to_regclass('public.event_companies') IS NOT NULL THEN
    ALTER TABLE public.event_companies ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "event_companies_select_public" ON public.event_companies;
    CREATE POLICY "event_companies_select_public" ON public.event_companies
      FOR SELECT USING (true);
    REVOKE ALL ON public.event_companies FROM anon, authenticated;
    GRANT SELECT ON public.event_companies TO anon, authenticated;
  END IF;

  IF to_regclass('public.company_industries') IS NOT NULL THEN
    ALTER TABLE public.company_industries ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "company_industries_select_public" ON public.company_industries;
    CREATE POLICY "company_industries_select_public" ON public.company_industries
      FOR SELECT USING (true);
    REVOKE ALL ON public.company_industries FROM anon, authenticated;
    GRANT SELECT ON public.company_industries TO anon, authenticated;
  END IF;

  IF to_regclass('public.industries') IS NOT NULL THEN
    ALTER TABLE public.industries ENABLE ROW LEVEL SECURITY;
    DROP POLICY IF EXISTS "industries_select_public" ON public.industries;
    CREATE POLICY "industries_select_public" ON public.industries
      FOR SELECT USING (true);
    REVOKE ALL ON public.industries FROM anon, authenticated;
    GRANT SELECT ON public.industries TO anon, authenticated;
  END IF;
END $$;
