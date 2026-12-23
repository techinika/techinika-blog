# Database Migrations Guide

All existing migrations are idempotent SQL scripts intended to be executed against the Techinika Supabase PostgreSQL database in order.

## Recommended Apply Order

### 1. Core Setup & Authors
1. `db_setup_migration.sql`
2. `author_active_migration.sql`
3. `author_image_ref_migration.sql`
4. `authors_auth_link_migration.sql`
5. `authors_public_read_migration.sql`

### 2. Ads, Banners & Subscribers
6. `banner_ads_migration.sql`
7. `top_banner_migration.sql`
8. `subscribers_name_migration.sql`
9. `subscribers_seo_policies_migration.sql`

### 3. Community Forum
10. `forum_migration.sql`
11. `add_slug_to_forum_topics_migration.sql`
12. `forum_solutions_migration.sql`

### 4. Events, Opportunities & Company Management Portal
13. `events_registration_payments_migration.sql`
14. `company_organizer_settings_migration.sql`
15. `company_status_and_article_notice_migration.sql`
16. `company_management_portal_migration.sql`
17. `company_management_v2_migration.sql`
18. `applications_attachments_migration.sql`

### 5. Security Hardening & Schema Audit Fixes
19. `rls_hardening_safe_subset_migration.sql`
20. `schema_audit_fixes_migration.sql`

## Naming Convention for Future Migrations

To keep execution order unambiguous without renaming previously run scripts, prefix all **new** migration files with a UTC timestamp (`YYYYMMDDHHMMSS`):

```text
20261223120000_add_event_reminders_sent_at.sql
```

Keep migrations idempotent (`IF NOT EXISTS`, `DROP CONSTRAINT IF EXISTS`, `DO $$ ... END $$;`) so re-running them in staging or production is safe.
