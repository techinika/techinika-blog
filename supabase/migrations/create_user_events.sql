-- Create user_events table to track event registrations/attendance
create table public.user_events (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null,
  event_id uuid not null,
  registration_id uuid null,
  status text not null default 'registered'::text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint user_events_pkey primary key (id),
  constraint user_events_user_id_fkey foreign KEY (user_id) references authors (id) on delete CASCADE,
  constraint user_events_event_id_fkey foreign KEY (event_id) references events (id) on delete CASCADE,
  constraint user_events_registration_id_fkey foreign KEY (registration_id) references event_registrations (id) on delete SET NULL,
  constraint user_events_user_event_unique unique (user_id, event_id)
) TABLESPACE pg_default;

create index IF not exists idx_user_events_user_id on public.user_events using btree (user_id) TABLESPACE pg_default;
create index IF not exists idx_user_events_event_id on public.user_events using btree (event_id) TABLESPACE pg_default;

-- Trigger to update updated_at
create trigger trg_user_events_updated BEFORE
update on user_events for EACH row
execute FUNCTION set_updated_at ();
