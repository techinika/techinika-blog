-- =====================================================
-- EVENTS: ATTENDEES, REGISTRATION & IN-PLATFORM PAYMENTS
-- Run this migration in your Supabase SQL Editor.
-- Safe and idempotent to re-run.
-- =====================================================

-- 1. Dedicated attendee directory (avoids creating auth.users or authors rows)
CREATE TABLE IF NOT EXISTS event_attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text NOT NULL,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_event_attendees_email_lower
  ON event_attendees (lower(email));

ALTER TABLE event_attendees ENABLE ROW LEVEL SECURITY;

-- Service role has full access; public anon clients cannot list attendee PII.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'event_attendees'
      AND policyname = 'Service role full access on event_attendees'
  ) THEN
    CREATE POLICY "Service role full access on event_attendees"
      ON event_attendees
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- 2. Extend event_registrations to store attendee & ticket snapshots cleanly
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'event_registrations'
      AND column_name = 'user_id'
      AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE event_registrations ALTER COLUMN user_id DROP NOT NULL;
  END IF;
END $$;

ALTER TABLE event_registrations
  ADD COLUMN IF NOT EXISTS attendee_id uuid REFERENCES event_attendees(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS attendee_email text,
  ADD COLUMN IF NOT EXISTS attendee_name text,
  ADD COLUMN IF NOT EXISTS ticket_name text,
  ADD COLUMN IF NOT EXISTS unit_price numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS currency text DEFAULT 'RWF',
  ADD COLUMN IF NOT EXISTS confirmation_email_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS checked_in_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_event_registrations_attendee_id
  ON event_registrations (event_id, attendee_id);

CREATE INDEX IF NOT EXISTS idx_event_registrations_email_lower
  ON event_registrations (event_id, lower(attendee_email));

CREATE INDEX IF NOT EXISTS idx_event_registrations_ticket_status
  ON event_registrations (ticket_id, status);

-- 3. Extend event_invoices for in-platform payments & admin verification
ALTER TABLE event_invoices
  ADD COLUMN IF NOT EXISTS event_id uuid REFERENCES events(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS attendee_id uuid REFERENCES event_attendees(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS payment_method text,
  ADD COLUMN IF NOT EXISTS provider text,
  ADD COLUMN IF NOT EXISTS provider_tx_ref text,
  ADD COLUMN IF NOT EXISTS provider_tx_id text,
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS payer_phone text,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS idx_event_invoices_provider_tx_ref
  ON event_invoices (provider_tx_ref)
  WHERE provider_tx_ref IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_event_invoices_registration_id
  ON event_invoices (registration_id);

CREATE INDEX IF NOT EXISTS idx_event_invoices_event_id
  ON event_invoices (event_id);
