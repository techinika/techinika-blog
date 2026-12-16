-- =====================================================
-- COMPANY MANAGEMENT V2: RBAC, MEDIA, PIPELINE & AUDIT
-- Run this migration in your Supabase SQL Editor.
-- Safe and idempotent to re-run.
-- =====================================================

-- 1. Events: support cover images via assets.image_ref + fallback URL
DO $$
BEGIN
  IF to_regclass('public.events') IS NOT NULL THEN
    ALTER TABLE public.events
      ADD COLUMN IF NOT EXISTS image_ref uuid REFERENCES public.assets(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS cover_image_url text;

    CREATE INDEX IF NOT EXISTS idx_events_image_ref
      ON public.events (image_ref)
      WHERE image_ref IS NOT NULL;
  END IF;
END $$;

-- 2. Event registrations & invoices: check-in / approval / MoMo confirmation audit columns
DO $$
BEGIN
  IF to_regclass('public.event_registrations') IS NOT NULL THEN
    ALTER TABLE public.event_registrations
      ADD COLUMN IF NOT EXISTS checked_in_by text,
      ADD COLUMN IF NOT EXISTS approved_by text;
  END IF;

  IF to_regclass('public.event_invoices') IS NOT NULL THEN
    ALTER TABLE public.event_invoices
      ADD COLUMN IF NOT EXISTS confirmed_by text;
  END IF;
END $$;

-- 3. Opportunity applications: hiring pipeline status & reviewer notes
DO $$
BEGIN
  IF to_regclass('public.applications') IS NOT NULL THEN
    ALTER TABLE public.applications
      ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new',
      ADD COLUMN IF NOT EXISTS reviewer_notes text,
      ADD COLUMN IF NOT EXISTS reviewed_by text,
      ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
      ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

    CREATE INDEX IF NOT EXISTS idx_applications_opportunity_status
      ON public.applications (opportunity_id, status, created_at DESC);
  END IF;
END $$;

-- 4. User-company lookup index for fast email revocation sync
DO $$
BEGIN
  IF to_regclass('public.user_company') IS NOT NULL THEN
    CREATE INDEX IF NOT EXISTS idx_user_company_email_lower
      ON public.user_company (company_id, lower(user_email))
      WHERE user_email IS NOT NULL;
  END IF;
END $$;

-- 5. Company management audit log (check-in, MoMo confirm, role changes, broadcasts)
CREATE TABLE IF NOT EXISTS public.company_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.featured_startups(id) ON DELETE CASCADE,
  actor_user_id uuid,
  actor_email text NOT NULL,
  action text NOT NULL,
  target_type text,
  target_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_company_audit_logs_company_created
  ON public.company_audit_logs (company_id, created_at DESC);

ALTER TABLE public.company_audit_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'company_audit_logs'
      AND policyname = 'Service role full access on company_audit_logs'
  ) THEN
    CREATE POLICY "Service role full access on company_audit_logs"
      ON public.company_audit_logs
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

REVOKE ALL ON public.company_audit_logs FROM anon, authenticated;
