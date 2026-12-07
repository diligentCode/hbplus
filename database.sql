-- Run this complete file in the Supabase SQL Editor.
-- For our known chapter schema: existing accounts and admin roles are preserved.
-- This replaces the earlier policies on profiles/services; it is not a universal migration.
BEGIN;

-- 1. Profiles belong to Auth accounts. Deleting an account removes its profile.
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'user',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  email text
);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
UPDATE public.profiles SET role = 'user' WHERE role IS NULL;
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'user';
ALTER TABLE public.profiles ALTER COLUMN role SET NOT NULL;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('user', 'admin'));
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Backfill earlier accounts. Never copy a role from editable user metadata.
INSERT INTO public.profiles AS existing (id, full_name, role, avatar_url, created_at, email)
SELECT id,
  COALESCE(NULLIF(btrim(raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(btrim(raw_user_meta_data ->> 'name'), ''), 'HB+ Member'),
  'user',
  COALESCE(raw_user_meta_data ->> 'avatar_url', raw_user_meta_data ->> 'picture'),
  COALESCE(created_at, now()), lower(btrim(email))
FROM auth.users
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = COALESCE(NULLIF(btrim(existing.full_name), ''), EXCLUDED.full_name);
ALTER TABLE public.profiles ALTER COLUMN full_name SET NOT NULL;

-- 2. New accounts start as users. Confirm email ownership in Supabase Auth settings.
-- The email-update branch synchronizes only email; it never changes the role.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE account_email text := lower(btrim(COALESCE(NEW.email, '')));
BEGIN
  IF account_email !~ '^[^@[:space:]]+@hbplus[.]fit$' THEN
    RAISE EXCEPTION 'Please use your @hbplus.fit email address.' USING ERRCODE = '22023';
  END IF;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.profiles (id, full_name, role, avatar_url, email)
    VALUES (NEW.id,
      COALESCE(NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
        NULLIF(btrim(NEW.raw_user_meta_data ->> 'name'), ''), 'HB+ Member'),
      'user',
      COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture'),
      account_email);
  ELSE
    UPDATE public.profiles SET email = account_email WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated AFTER UPDATE OF email ON auth.users
  FOR EACH ROW WHEN (OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.handle_new_user();

-- 3. The same three services from the original screens.
CREATE TABLE IF NOT EXISTS public.services (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  icon text NOT NULL,
  color text NOT NULL
);
INSERT INTO public.services (id, title, description, category, icon, color) VALUES
  ('s1', '1:1 Physical Fitness', 'Personalised online workouts guided by expert coaches.',
    'Body', 'barbell-outline', '#E9EFE9'),
  ('s2', 'Nutrition Consultation', 'Expert nutritional guidance tailored to your lifestyle.',
    'Gut', 'nutrition-outline', '#F1F3DF'),
  ('s3', '1:1 Therapy & Coaching', 'Professional support for emotional wellbeing and personal growth.',
    'Mind', 'heart-outline', '#F1EAF3')
ON CONFLICT (id) DO NOTHING;

-- 4. This helper checks the caller's database role without recursive RLS queries.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
-- Remove old permissive chapter policies before installing these read-only policies.
DO $$
DECLARE old_policy record;
BEGIN
  FOR old_policy IN SELECT tablename, policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('profiles', 'services')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', old_policy.policyname, old_policy.tablename);
  END LOOP;
END;
$$;
REVOKE ALL ON public.profiles, public.services FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON public.profiles, public.services TO authenticated;

CREATE POLICY "Read own profile or all profiles as admin"
ON public.profiles FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR (SELECT public.is_admin()));

CREATE POLICY "Existing members read services"
ON public.services FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid())));

-- 5. A user can delete only their own account. Admins remain read-only.
-- There is deliberately no target-ID parameter. The signed-in caller supplies identity.
CREATE OR REPLACE FUNCTION public.delete_own_account()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE caller uuid := auth.uid();
BEGIN
  IF caller IS NULL THEN
    RAISE EXCEPTION 'Sign in before deleting your account.' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = caller AND role = 'admin') THEN
    RAISE EXCEPTION 'Admin accounts are read-only in this app.' USING ERRCODE = '42501';
  END IF;
  DELETE FROM auth.users WHERE id = caller;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_own_account() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_own_account() TO authenticated;

COMMIT;
