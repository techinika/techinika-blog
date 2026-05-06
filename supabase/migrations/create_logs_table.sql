-- Create logs table to track all database activities
CREATE TABLE public.logs (
  id uuid NOT NULL DEFAULT gen_random_uuid (),
  table_name text NOT NULL,
  record_id uuid NULL,
  action text NOT NULL,
  old_data jsonb NULL,
  new_data jsonb NULL,
  user_id uuid NULL,
  ip_address text NULL,
  user_agent text NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT logs_pkey PRIMARY KEY (id)
) TABLESPACE pg_default;

-- Add foreign key to auth.users for user tracking
ALTER TABLE public.logs 
ADD CONSTRAINT logs_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE SET NULL;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_logs_table_name 
ON public.logs USING btree (table_name) 
TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_logs_record_id 
ON public.logs USING btree (record_id) 
TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_logs_created_at 
ON public.logs USING btree (created_at) 
TABLESPACE pg_default;

CREATE INDEX IF NOT EXISTS idx_logs_user_id 
ON public.logs USING btree (user_id) 
TABLESPACE pg_default;
