-- Add invoice_id to user_events table
ALTER TABLE public.user_events 
ADD COLUMN invoice_id uuid NULL;

-- Add foreign key constraint
ALTER TABLE public.user_events 
ADD CONSTRAINT user_events_invoice_id_fkey 
FOREIGN KEY (invoice_id) REFERENCES event_invoices (id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_user_events_invoice_id 
ON public.user_events USING btree (invoice_id) 
TABLESPACE pg_default;
