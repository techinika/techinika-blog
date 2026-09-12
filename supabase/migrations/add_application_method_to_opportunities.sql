-- Opportunity application delivery: creator chooses where applications go.
--   'dashboard' (default) -> applications stored in the `applications` table
--   'email'               -> applications emailed to the opportunity's contact
--                            email (fallback: company profile email)
alter table public.opportunities
  add column if not exists application_method text not null default 'dashboard'
  check (application_method in ('dashboard', 'email'));