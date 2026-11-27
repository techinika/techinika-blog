-- =====================================================
-- ADD OPTIONAL NAME & SUBSCRIBED FLAG TO SUBSCRIBERS
-- Safe and idempotent to re-run.
-- =====================================================

ALTER TABLE public.subscribers
  ADD COLUMN IF NOT EXISTS name TEXT,
  ADD COLUMN IF NOT EXISTS subscribed BOOLEAN NOT NULL DEFAULT true;

DO $$
BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS idx_subscribers_email_lower
    ON public.subscribers (lower(email));
EXCEPTION
  WHEN unique_violation THEN
    CREATE INDEX IF NOT EXISTS idx_subscribers_email_lower
      ON public.subscribers (lower(email));
END $$;
