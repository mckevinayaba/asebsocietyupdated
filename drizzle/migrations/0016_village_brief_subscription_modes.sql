-- ASEB Society: The Village Brief subscription modes (prepared, not applied).
--
-- The Founder-controlled gate from migration 0015 now chooses HOW readers subscribe, not only
-- whether they can:
--   closed    nobody can subscribe, and no external script is loaded (the default)
--   embedded  beehiiv's official embedded form on /newsletter. beehiiv holds the subscriber and
--             the consent evidence. The Society stores nothing and needs no API key.
--   hosted    a link to beehiiv's hosted subscribe page. beehiiv holds everything.
--   native    the Society's own form through beehiiv's API (migration 0015). Only this mode
--             writes to newsletter_consents.
-- beehiiv stays the authoritative subscriber list in every mode, so moving between modes never
-- asks existing readers to subscribe again.
--
-- Only the designated gate owner (the Founder) can choose any mode other than closed. Any
-- Secretariat administrator, or the server, can close it. The gate is closed when this migration
-- runs and it stays closed.
--
-- Rollback (disable, never delete): UPDATE public.platform_settings SET value = 'closed'
-- WHERE key = 'village_brief_subscriptions';

-- 1. Values. 'open' from 0015 meant the native form, so it becomes 'native'.
ALTER TABLE public.platform_settings DROP CONSTRAINT platform_settings_village_brief_check;
UPDATE public.platform_settings SET value = 'native' WHERE key = 'village_brief_subscriptions' AND value = 'open';
ALTER TABLE public.platform_settings ADD CONSTRAINT platform_settings_village_brief_check
  CHECK (key <> 'village_brief_subscriptions' OR value IN ('closed', 'embedded', 'hosted', 'native'));

-- 2. The same protection for every mode that lets readers subscribe.
CREATE OR REPLACE FUNCTION public.protect_village_brief_gate() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.key = 'village_brief_subscriptions' AND current_user IN ('anon', 'authenticated', 'service_role') THEN
      RAISE EXCEPTION 'The Village Brief gate cannot be removed' USING ERRCODE = '42501';
    END IF;
    RETURN OLD;
  END IF;
  IF NEW.key <> 'village_brief_subscriptions' OR (TG_OP = 'UPDATE' AND NEW.value IS NOT DISTINCT FROM OLD.value) THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' AND current_user IN ('anon', 'authenticated', 'service_role') THEN
    RAISE EXCEPTION 'The Village Brief gate cannot be recreated' USING ERRCODE = '42501';
  END IF;
  IF NEW.value <> 'closed' THEN
    IF auth.uid() IS NOT NULL THEN
      IF NOT (public.is_village_brief_gate_owner() AND public.is_secretariat_admin()) THEN
        RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
      END IF;
    ELSIF current_user IN ('anon', 'authenticated', 'service_role') THEN
      RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
    END IF;
  ELSIF auth.uid() IS NOT NULL AND NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators can close Village Brief subscriptions' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

-- 3. Reading the mode. Public, because the site must know what to show. Anything unexpected
-- reads as closed.
CREATE FUNCTION public.village_brief_mode() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((SELECT value FROM public.platform_settings WHERE key = 'village_brief_subscriptions' AND value IN ('embedded', 'hosted', 'native')), 'closed');
$$;
REVOKE ALL ON FUNCTION public.village_brief_mode() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.village_brief_mode() TO anon, authenticated, service_role;

-- Open means readers can subscribe in some mode.
CREATE OR REPLACE FUNCTION public.village_brief_open() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.village_brief_mode() <> 'closed';
$$;

-- 4. The Society records consent only in native mode. Embedded and hosted subscriptions are
-- recorded by beehiiv, never here.
CREATE OR REPLACE FUNCTION public.village_brief_record_consent(p_email text, p_consent_version text, p_source text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  address text := lower(btrim(coalesce(p_email, '')));
  created uuid;
BEGIN
  IF public.village_brief_mode() <> 'native' THEN
    RAISE EXCEPTION 'Village Brief subscriptions are not open through this form' USING ERRCODE = '42501';
  END IF;
  IF (SELECT count(*) FROM public.newsletter_consents WHERE email = address AND consented_at > now() - interval '1 day') >= 3 THEN
    RAISE EXCEPTION 'Too many attempts for this address today' USING ERRCODE = '54000';
  END IF;
  IF (SELECT count(*) FROM public.newsletter_consents WHERE consented_at > now() - interval '1 hour') >= 500 THEN
    RAISE EXCEPTION 'Subscriptions are paused briefly. Please try again later.' USING ERRCODE = '54000';
  END IF;
  INSERT INTO public.newsletter_consents (email, consent_version, source_page)
  VALUES (address, p_consent_version, coalesce(p_source, '/newsletter'))
  RETURNING id INTO created;
  RETURN created;
END;
$$;

-- 5. Choosing the mode from the editorial workspace. The trigger makes the same check on every
-- other route.
CREATE FUNCTION public.village_brief_set_mode(p_mode text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_mode NOT IN ('closed', 'embedded', 'hosted', 'native') THEN
    RAISE EXCEPTION 'Unknown subscription mode' USING ERRCODE = '22023';
  END IF;
  IF auth.uid() IS NULL OR NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators can change this setting' USING ERRCODE = '42501';
  END IF;
  IF p_mode <> 'closed' AND NOT public.is_village_brief_gate_owner() THEN
    RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
  END IF;
  UPDATE public.platform_settings SET value = p_mode, updated_at = now() WHERE key = 'village_brief_subscriptions';
  INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, detail)
  VALUES (auth.uid(), 'village_brief_changed', 'village_brief_subscriptions', jsonb_build_object('value', p_mode));
  RETURN p_mode;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_set_mode(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.village_brief_set_mode(text) TO authenticated;

-- The 0015 switch keeps working: true chooses the native form, false closes.
CREATE OR REPLACE FUNCTION public.village_brief_set_gate(p_open boolean)
RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.village_brief_set_mode(CASE WHEN p_open THEN 'native' ELSE 'closed' END);
$$;
