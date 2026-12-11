-- =====================================================
-- COMPANY MANAGEMENT PORTAL, CLAIMING & FULL CRUD SUPPORT
-- Run this migration in your Supabase SQL Editor.
-- Safe and idempotent to re-run.
-- =====================================================

-- 1. featured_startups: ensure claiming, status, MoMo & organizer columns exist
ALTER TABLE public.featured_startups
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS momo_pay_code text,
  ADD COLUMN IF NOT EXISTS momo_pay_name text,
  ADD COLUMN IF NOT EXISTS organizer_emails text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS claimed_by_user_id uuid,
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz,
  ADD COLUMN IF NOT EXISTS verification_method text,
  ADD COLUMN IF NOT EXISTS verified_domain text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_featured_startups_claimed_by_user_id
  ON public.featured_startups (claimed_by_user_id)
  WHERE claimed_by_user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_featured_startups_organizer_emails
  ON public.featured_startups USING GIN (organizer_emails);

-- 2. user_company: map authenticated users to their claimed/authorized company
CREATE TABLE IF NOT EXISTS public.user_company (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  company_id uuid NOT NULL REFERENCES public.featured_startups(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'owner',
  user_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_company
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'owner',
  ADD COLUMN IF NOT EXISTS user_email text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'user_company'
      AND indexname = 'idx_user_company_user_company_unique'
  ) THEN
    CREATE UNIQUE INDEX idx_user_company_user_company_unique
      ON public.user_company (user_id, company_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_user_company_company_id
  ON public.user_company (company_id);

ALTER TABLE public.user_company ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_company'
      AND policyname = 'Service role full access on user_company'
  ) THEN
    CREATE POLICY "Service role full access on user_company"
      ON public.user_company
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- 3. company_claim_verifications: store temporary OTP codes & website tokens
CREATE TABLE IF NOT EXISTS public.company_claim_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.featured_startups(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  user_email text NOT NULL,
  method text NOT NULL CHECK (method IN ('company_email_otp', 'website_meta', 'website_dns')),
  target_value text NOT NULL,
  code_hash text,
  verification_token text,
  attempts integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_claim_verifications_lookup
  ON public.company_claim_verifications (company_id, user_id, method, created_at DESC);

ALTER TABLE public.company_claim_verifications ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'company_claim_verifications'
      AND policyname = 'Service role full access on company_claim_verifications'
  ) THEN
    CREATE POLICY "Service role full access on company_claim_verifications"
      ON public.company_claim_verifications
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

REVOKE ALL ON public.company_claim_verifications FROM anon, authenticated;

-- 4. Ensure events & related sub-tables have required management columns
DO $$
BEGIN
  IF to_regclass('public.events') IS NOT NULL THEN
    ALTER TABLE public.events
      ADD COLUMN IF NOT EXISTS organizer_emails text[] NOT NULL DEFAULT '{}'::text[],
      ADD COLUMN IF NOT EXISTS faqs jsonb DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS external_link text,
      ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
  END IF;

  IF to_regclass('public.event_tickets') IS NOT NULL THEN
    ALTER TABLE public.event_tickets
      ADD COLUMN IF NOT EXISTS description text,
      ADD COLUMN IF NOT EXISTS currency text DEFAULT 'RWF',
      ADD COLUMN IF NOT EXISTS quantity integer,
      ADD COLUMN IF NOT EXISTS sales_start timestamptz,
      ADD COLUMN IF NOT EXISTS sales_end timestamptz,
      ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS is_sold_out boolean NOT NULL DEFAULT false;
  END IF;

  IF to_regclass('public.event_meta_details') IS NOT NULL THEN
    ALTER TABLE public.event_meta_details
      ADD COLUMN IF NOT EXISTS is_free boolean NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS registration_open boolean NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS requires_approval boolean NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS capacity integer;
  END IF;

  IF to_regclass('public.event_form_fields') IS NOT NULL THEN
    ALTER TABLE public.event_form_fields
      ADD COLUMN IF NOT EXISTS placeholder text,
      ADD COLUMN IF NOT EXISTS options jsonb DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS is_required boolean NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;
  END IF;

  IF to_regclass('public.opportunities') IS NOT NULL THEN
    ALTER TABLE public.opportunities
      ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES public.featured_startups(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS organization text,
      ADD COLUMN IF NOT EXISTS salary text,
      ADD COLUMN IF NOT EXISTS application_link text DEFAULT 'apply',
      ADD COLUMN IF NOT EXISTS application_method text DEFAULT 'dashboard',
      ADD COLUMN IF NOT EXISTS contact_email text,
      ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}'::text[],
      ADD COLUMN IF NOT EXISTS requirements text,
      ADD COLUMN IF NOT EXISTS benefits text,
      ADD COLUMN IF NOT EXISTS seo_description text,
      ADD COLUMN IF NOT EXISTS hints jsonb DEFAULT '{"bestCandidate": "", "winningTips": []}'::jsonb,
      ADD COLUMN IF NOT EXISTS expires_at timestamptz,
      ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

    CREATE INDEX IF NOT EXISTS idx_opportunities_company_id
      ON public.opportunities (company_id);
  END IF;
END $$;
