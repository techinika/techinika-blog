-- =====================================================
-- LINK AUTHORS TO SUPABASE AUTH USERS (IDEMPOTENT)
-- Run in the Supabase SQL Editor.
--
-- IMPORTANT BEFORE RUNNING PROVISIONING:
--   The authors table does not have an email column yet.
--   Step 1 of this script adds authors.email and authors.auth_user_id.
--   Populate each author's email first:
--     UPDATE public.authors SET email = 'author@domain.com' WHERE username = '...';
--   Then re-run this script to link existing auth.users or create
--   confirmed auth.users accounts (passwordless until they reset/magic-link).
-- =====================================================

-- 1. Add email and auth_user_id link column to authors
ALTER TABLE public.authors
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS auth_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_authors_email_lower
  ON public.authors (lower(email))
  WHERE email IS NOT NULL AND trim(email) <> '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_authors_auth_user_id
  ON public.authors (auth_user_id)
  WHERE auth_user_id IS NOT NULL;

-- 2. Keep RLS working whether matched by authors.id OR authors.auth_user_id
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on authors" ON public.authors;
CREATE POLICY "Allow public read on authors"
  ON public.authors FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow authenticated read on own profile" ON public.authors;
CREATE POLICY "Allow authenticated read on own profile"
  ON public.authors FOR SELECT
  USING (auth.uid() = id OR auth.uid() = auth_user_id);

DROP POLICY IF EXISTS "Allow authenticated update on own profile" ON public.authors;
CREATE POLICY "Allow authenticated update on own profile"
  ON public.authors FOR UPDATE
  USING (auth.uid() = id OR auth.uid() = auth_user_id)
  WITH CHECK (auth.uid() = id OR auth.uid() = auth_user_id);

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

-- 3. Link existing auth.users by email & create missing auth.users accounts
--    (Only runs for authors that have a non-empty email set.)
DO $$
DECLARE
  a RECORD;
  v_email text;
  v_instance_id uuid;
  v_existing_uid uuid;
BEGIN
  SELECT id INTO v_instance_id FROM auth.instances LIMIT 1;
  IF v_instance_id IS NULL THEN
    v_instance_id := '00000000-0000-0000-0000-000000000000'::uuid;
  END IF;

  FOR a IN
    SELECT id, name, username, email, auth_user_id
    FROM public.authors
    WHERE email IS NOT NULL AND trim(email) <> ''
  LOOP
    v_email := lower(trim(a.email));

    -- Check if an auth.users account already exists for this email
    SELECT id INTO v_existing_uid
    FROM auth.users
    WHERE lower(email) = v_email
    LIMIT 1;

    IF v_existing_uid IS NOT NULL THEN
      -- Link existing auth user to author row
      UPDATE public.authors
      SET auth_user_id = v_existing_uid
      WHERE id = a.id AND auth_user_id IS DISTINCT FROM v_existing_uid;
    ELSE
      -- Create auth.users row reusing authors.id so authors.id = auth.uid()
      v_existing_uid := a.id;

      INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        confirmation_token,
        recovery_token,
        email_change_token_new,
        email_change,
        raw_app_meta_data,
        raw_user_meta_data,
        is_sso_user,
        created_at,
        updated_at
      )
      VALUES (
        v_instance_id,
        v_existing_uid,
        'authenticated',
        'authenticated',
        v_email,
        '',
        now(),
        '',
        '',
        '',
        '',
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('name', a.name, 'username', a.username),
        false,
        now(),
        now()
      )
      ON CONFLICT (id) DO NOTHING;

      -- Create matching email identity row (omit generated email column)
      INSERT INTO auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
      )
      VALUES (
        gen_random_uuid(),
        v_existing_uid,
        jsonb_build_object(
          'sub', v_existing_uid::text,
          'email', v_email,
          'email_verified', true,
          'phone_verified', false
        ),
        'email',
        v_existing_uid::text,
        NULL,
        now(),
        now()
      )
      ON CONFLICT (provider_id, provider) DO NOTHING;

      UPDATE public.authors
      SET auth_user_id = v_existing_uid
      WHERE id = a.id AND auth_user_id IS DISTINCT FROM v_existing_uid;
    END IF;
  END LOOP;
END $$;
