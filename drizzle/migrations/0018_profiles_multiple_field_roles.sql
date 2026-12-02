-- 0018: professional profiles can hold several roles in the field.
--
-- People in an entrepreneurial ecosystem rarely hold one role. The same person can be an ecosystem
-- builder, a mentor and an angel investor at once. Profiles kept a single primary_role. They now
-- keep an ordered list, field_roles, of up to five role slugs from src/content/field.ts. The first
-- role is the primary role.
--
-- primary_role stays, because the Secretariat views and older clients read it. A trigger keeps the
-- two in step whichever one a client writes. participation_paths is unchanged and stays private.
--
-- Rollback (after a verified backup):
--   DROP TRIGGER IF EXISTS profiles_sync_field_roles ON public.profiles;
--   DROP FUNCTION IF EXISTS public.profiles_sync_field_roles();
--   DROP FUNCTION IF EXISTS public.public_profiles(uuid[], text, int, text);
--   then recreate public_profiles(uuid[], text, int) exactly as in 0007, with its grants,
--   and finally: ALTER TABLE public.profiles DROP COLUMN IF EXISTS field_roles;

ALTER TABLE public.profiles
  ADD COLUMN field_roles text[] NOT NULL DEFAULT '{}'
  CHECK (
    cardinality(field_roles) <= 5
    AND array_position(field_roles, NULL) IS NULL
    AND (cardinality(field_roles) = 0 OR array_to_string(field_roles, ',') ~ '^[a-z0-9-]{2,60}(,[a-z0-9-]{2,60}){0,4}$')
  );

-- Existing primary roles become the first entry of the list.
UPDATE public.profiles SET field_roles = ARRAY[primary_role] WHERE primary_role <> '' AND primary_role ~ '^[a-z0-9-]{2,60}$';

-- Keep primary_role and field_roles in step. Writing the list sets the primary role to its first
-- entry. Writing only the primary role (older clients) moves it to the front of the list and keeps
-- the other roles. Duplicates are removed, and the list never exceeds five.
CREATE FUNCTION public.profiles_sync_field_roles() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  roles_changed boolean := TG_OP = 'INSERT' OR NEW.field_roles IS DISTINCT FROM OLD.field_roles;
  primary_changed boolean := TG_OP = 'INSERT' OR NEW.primary_role IS DISTINCT FROM OLD.primary_role;
  cleaned text[];
BEGIN
  IF roles_changed AND cardinality(NEW.field_roles) > 0 THEN
    SELECT coalesce(array_agg(r ORDER BY first_seen), '{}') INTO cleaned
    FROM (SELECT r, min(ord) AS first_seen FROM unnest(NEW.field_roles) WITH ORDINALITY AS t(r, ord) GROUP BY r) d;
    NEW.field_roles := cleaned[1:5];
    NEW.primary_role := NEW.field_roles[1];
  ELSIF roles_changed THEN
    NEW.primary_role := '';
  ELSIF primary_changed THEN
    IF NEW.primary_role = '' THEN
      NEW.field_roles := '{}';
    ELSE
      NEW.field_roles := (array_prepend(NEW.primary_role, array_remove(NEW.field_roles, NEW.primary_role)))[1:5];
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_sync_field_roles
  BEFORE INSERT OR UPDATE OF field_roles, primary_role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_sync_field_roles();

-- The public projection now returns the roles, and can filter the directory by one role. The return
-- type changes, so the function is dropped and recreated with the same visibility rules and grants.
DROP FUNCTION public.public_profiles(uuid[], text, int);
CREATE FUNCTION public.public_profiles(ids uuid[] DEFAULT NULL, search text DEFAULT NULL, max_rows int DEFAULT 40, field_role text DEFAULT NULL)
RETURNS TABLE (id uuid, name text, headline text, primary_role text, field_roles text[], organisation text, country text, countries_of_operation text[], expertise text[], bio text, links text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT p.id, p.name, p.headline, p.primary_role, p.field_roles, p.organisation, p.country, p.countries_of_operation, p.expertise, p.bio, p.links
  FROM public.profiles p
  WHERE (p.visibility = 'public' OR (p.visibility = 'community' AND auth.uid() IS NOT NULL) OR p.id = auth.uid())
    AND (ids IS NULL OR p.id = ANY (ids))
    AND (search IS NULL OR (p.name || ' ' || p.headline || ' ' || p.organisation || ' ' || p.country) ILIKE '%' || replace(replace(search, '%', ''), '_', '') || '%')
    AND (field_role IS NULL OR field_role = ANY (p.field_roles))
    AND char_length(p.name) > 0
  ORDER BY p.name
  LIMIT least(greatest(max_rows, 1), 100);
$$;
REVOKE ALL ON FUNCTION public.public_profiles(uuid[], text, int, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_profiles(uuid[], text, int, text) TO anon, authenticated;
