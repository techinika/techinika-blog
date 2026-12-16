-- ============================================================================
-- Schema Audit Fixes Migration (Startups, Events, Registrations & Invoices)
-- Safely idempotent: fixes structural flaws found in schema review.
-- ============================================================================

-- 1. CRITICAL: featured_startups.image_ref used ON DELETE CASCADE, which would
--    delete the entire company (and all its events) if an asset image was deleted.
ALTER TABLE public.featured_startups
  DROP CONSTRAINT IF EXISTS featured_startups_image_ref_fkey;

ALTER TABLE public.featured_startups
  ADD CONSTRAINT featured_startups_image_ref_fkey
  FOREIGN KEY (image_ref) REFERENCES public.assets(id)
  ON UPDATE CASCADE ON DELETE SET NULL;

-- 2. Fix avg_rating precision on featured_startups (smallint rounds 4.5 -> 5)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'featured_startups'
      AND column_name = 'avg_rating'
      AND data_type = 'smallint'
  ) THEN
    ALTER TABLE public.featured_startups
      ALTER COLUMN avg_rating TYPE numeric(3, 2) USING avg_rating::numeric(3, 2);
  END IF;
END $$;

-- 3. events.views was NOT NULL with no DEFAULT, breaking event creation if omitted
UPDATE public.events SET views = 0 WHERE views IS NULL;
ALTER TABLE public.events
  ALTER COLUMN views SET DEFAULT 0;

-- 4. event_registrations.answers was NOT NULL with no DEFAULT
ALTER TABLE public.event_registrations
  ALTER COLUMN answers SET DEFAULT '{}'::jsonb;

-- 5. Backfill event_invoices.event_id from event_registrations if null
UPDATE public.event_invoices ei
SET event_id = er.event_id
FROM public.event_registrations er
WHERE ei.registration_id = er.id
  AND ei.event_id IS NULL;

-- 6. Sync duplicate sales window columns on event_tickets (sales_start vs sales_start_at)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'event_tickets' AND column_name = 'sales_start_at'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'event_tickets' AND column_name = 'sales_start'
  ) THEN
    UPDATE public.event_tickets
    SET
      sales_start = COALESCE(sales_start, sales_start_at),
      sales_start_at = COALESCE(sales_start_at, sales_start),
      sales_end = COALESCE(sales_end, sales_end_at),
      sales_end_at = COALESCE(sales_end_at, sales_end)
    WHERE sales_start IS DISTINCT FROM sales_start_at
       OR sales_end IS DISTINCT FROM sales_end_at;
  END IF;
END $$;
