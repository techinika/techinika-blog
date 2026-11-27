-- =====================================================
-- FIX PUBLIC READ ACCESS ON AUTHORS (IDEMPOTENT)
-- Run in the Supabase SQL Editor.
--
-- Why this is needed:
--   subscribers_seo_policies_migration.sql and authors_auth_link_migration.sql
--   enabled RLS on public.authors with ONLY a self-read policy:
--     USING (auth.uid() = id OR auth.uid() = auth_user_id)
--   Because the blog queries articles with the anon key (auth.uid() IS NULL)
--   or as signed-in readers, PostgREST's join `author:authors!author_id(...)`
--   returned NULL for every article, causing every article to fall back to
--   "Techinika Team".
--
-- Security:
--   Grants public SELECT on public.authors to anon and authenticated, while
--   revoking anon SELECT on private columns (email, auth_user_id).
-- =====================================================

-- 1. Ensure existing authors default to active = true if NULL
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'authors' AND column_name = 'active'
  ) THEN
    UPDATE public.authors SET active = true WHERE active IS NULL;
  END IF;
END $$;

-- 2. Allow public read of author profiles for article & author pages
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on authors" ON public.authors;
CREATE POLICY "Allow public read on authors"
  ON public.authors FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Restrict anon column privileges so private auth fields are never readable
DO $$
DECLARE
  public_cols text;
BEGIN
  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
  INTO public_cols
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'authors'
    AND column_name NOT IN ('email', 'auth_user_id');

  REVOKE SELECT ON public.authors FROM anon;
  IF public_cols IS NOT NULL THEN
    EXECUTE format('GRANT SELECT (%s) ON public.authors TO anon', public_cols);
  END IF;
END $$;

-- 4. Also allow public read on article_contributors if the table exists
DO $$
BEGIN
  IF to_regclass('public.article_contributors') IS NOT NULL THEN
    ALTER TABLE public.article_contributors ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "Allow public read on article_contributors" ON public.article_contributors;
    CREATE POLICY "Allow public read on article_contributors"
      ON public.article_contributors FOR SELECT
      TO anon, authenticated
      USING (true);

    REVOKE ALL ON public.article_contributors FROM anon, authenticated;
    GRANT SELECT ON public.article_contributors TO anon, authenticated;
  END IF;
END $$;
