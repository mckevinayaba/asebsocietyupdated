-- Keep The Village Brief open in native Amazon SES mode. Application roles cannot close it.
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
  IF NEW.value = 'closed' AND current_user IN ('anon', 'authenticated', 'service_role') THEN
    RAISE EXCEPTION 'Village Brief subscriptions must remain open' USING ERRCODE = '42501';
  END IF;
  IF NEW.value <> 'closed' THEN
    IF auth.uid() IS NOT NULL THEN
      IF NOT (public.is_village_brief_gate_owner() AND public.is_secretariat_admin()) THEN
        RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
      END IF;
    ELSIF current_user IN ('anon', 'authenticated', 'service_role') THEN
      RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.village_brief_set_mode(p_mode text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_mode = 'closed' THEN
    RAISE EXCEPTION 'Village Brief subscriptions must remain open' USING ERRCODE = '42501';
  END IF;
  IF p_mode NOT IN ('embedded', 'hosted', 'native') THEN
    RAISE EXCEPTION 'Unknown subscription mode' USING ERRCODE = '22023';
  END IF;
  IF auth.uid() IS NULL OR NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators can change this setting' USING ERRCODE = '42501';
  END IF;
  IF NOT public.is_village_brief_gate_owner() THEN
    RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
  END IF;
  UPDATE public.platform_settings SET value = p_mode, updated_at = now() WHERE key = 'village_brief_subscriptions';
  INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, detail)
  VALUES (auth.uid(), 'village_brief_changed', 'village_brief_subscriptions', jsonb_build_object('value', p_mode));
  RETURN p_mode;
END;
$$;

CREATE OR REPLACE FUNCTION public.village_brief_set_gate(p_open boolean)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT p_open THEN
    RAISE EXCEPTION 'Village Brief subscriptions must remain open' USING ERRCODE = '42501';
  END IF;
  RETURN public.village_brief_set_mode('native');
END;
$$;

-- The Founder has authorised permanent native subscriptions. Record the operational change.
UPDATE public.platform_settings
SET value = 'native', updated_at = now()
WHERE key = 'village_brief_subscriptions' AND value <> 'native';
INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, detail)
SELECT owner_id, 'village_brief_changed', 'village_brief_subscriptions', jsonb_build_object('value', 'native', 'reason', 'Permanent public subscriptions authorised by the Founder')
FROM public.village_brief_gate_owner
WHERE id = 1;