-- ASEB Society: The Village Brief (prepared, not applied).
-- Approved plan: docs/reports/ASEB_VILLAGE_BRIEF_PLAN.md (Founder & Chief Executive Officer,
-- 1 December 2026).
--
-- Additive only. It adds:
--   1. an editorial content kind, 'brief_issue', for the public archive of past issues
--   2. a subscription gate, closed by default, that only the designated gate owner can open
--   3. a consent record for subscribers, deliberately unlinked from accounts and members
--   4. a Secretariat-only monthly withdrawal check
--
-- While the gate is closed, no email address can be stored by any route. Nothing here subscribes
-- anyone: the only way into the consent record is village_brief_record_consent(), which only the
-- server's subscribe function can call, and only for a person who filled in the form.
--
-- After applying, the project owner designates the gate owner from the database console:
--   INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '<Founder account id>')
--   ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, designated_at = now();
-- No application role can read or change that table.
--
-- Rollback (disable, never delete): close the gate with
--   UPDATE public.platform_settings SET value = 'closed' WHERE key = 'village_brief_subscriptions';
-- and return issues to draft through the editorial workspace. Dropping the consent record needs a
-- backup, an export, a restore test and separate approval.

-- 1. The archive: an editorial kind. Only editors write or decide it. It is never a community kind,
-- so the moderation engine never publishes it, and it never carries attachments.
ALTER TABLE public.content_items DROP CONSTRAINT content_items_kind_check;
ALTER TABLE public.content_items ADD CONSTRAINT content_items_kind_check
  CHECK (kind IN ('post', 'article', 'voice', 'playbook_contribution', 'question', 'answer', 'research', 'opportunity', 'lexicon_suggestion', 'brief_issue'));

CREATE FUNCTION public.brief_issue_rules() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.kind <> 'brief_issue' THEN RETURN NEW; END IF;
  IF NOT public.can_edit_content() THEN
    RAISE EXCEPTION 'Only editors write Village Brief issues' USING ERRCODE = '42501';
  END IF;
  IF NEW.media <> '[]'::jsonb THEN RAISE EXCEPTION 'Village Brief issues do not carry attachments' USING ERRCODE = '42501'; END IF;
  IF NEW.status = 'checking' THEN RAISE EXCEPTION 'Village Brief issues are reviewed by editors' USING ERRCODE = '42501'; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER brief_issue_rules BEFORE INSERT OR UPDATE ON public.content_items FOR EACH ROW EXECUTE FUNCTION public.brief_issue_rules();

-- 2. The gate. Its state is public (the site needs to know whether to show the form). Who owns it
-- is not: the owner lives in a table no application role can read or write.
ALTER TABLE public.platform_settings DROP CONSTRAINT platform_settings_key_check;
ALTER TABLE public.platform_settings ADD CONSTRAINT platform_settings_key_check
  CHECK (key IN ('community_mode', 'lexicon_suggestions', 'village_brief_subscriptions'));
ALTER TABLE public.platform_settings ADD CONSTRAINT platform_settings_village_brief_check
  CHECK (key <> 'village_brief_subscriptions' OR value IN ('closed', 'open'));
INSERT INTO public.platform_settings (key, value) VALUES ('village_brief_subscriptions', 'closed');

CREATE TABLE public.village_brief_gate_owner (
  id smallint PRIMARY KEY CHECK (id = 1),
  owner_id uuid NOT NULL,
  designated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.village_brief_gate_owner ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.village_brief_gate_owner FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.village_brief_open() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((SELECT value = 'open' FROM public.platform_settings WHERE key = 'village_brief_subscriptions'), false);
$$;
REVOKE ALL ON FUNCTION public.village_brief_open() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.village_brief_open() TO anon, authenticated, service_role;

CREATE FUNCTION public.is_village_brief_gate_owner() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM public.village_brief_gate_owner WHERE owner_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.is_village_brief_gate_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_village_brief_gate_owner() TO authenticated;

-- Holds for every route, including a direct update of platform_settings. Opening needs the gate
-- owner signed in with a confirmed Secretariat administrator account. The service role can never
-- open it. Any Secretariat administrator, or the server, may close it, because closing is the
-- safe direction. The database console (the project owner) is not restricted.
CREATE FUNCTION public.protect_village_brief_gate() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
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
  IF NEW.value = 'open' THEN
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
CREATE TRIGGER protect_village_brief_gate BEFORE INSERT OR UPDATE OR DELETE ON public.platform_settings
  FOR EACH ROW EXECUTE FUNCTION public.protect_village_brief_gate();

-- 3. The consent record. No user_id, no link to accounts, profiles, applications, nominations or
-- the Field Registry, and no name, organisation, country or IP address. A subscriber and a member
-- with the same email address remain two unrelated records.
CREATE TABLE public.newsletter_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (email = lower(email) AND char_length(email) <= 254 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  consent_version text NOT NULL CHECK (consent_version ~ '^[a-z0-9.-]{1,40}$'),
  consented_at timestamptz NOT NULL DEFAULT now(),
  source_page text NOT NULL CHECK (char_length(source_page) <= 200 AND source_page ~ '^/[A-Za-z0-9/_-]*$'),
  provider_status text NOT NULL DEFAULT 'pending' CHECK (provider_status IN ('pending', 'sent', 'failed')),
  provider_reference text CHECK (provider_reference IS NULL OR char_length(provider_reference) <= 120),
  withdrawn_at timestamptz
);
CREATE INDEX newsletter_consents_email_idx ON public.newsletter_consents (email);
CREATE INDEX newsletter_consents_consented_idx ON public.newsletter_consents (consented_at DESC);
ALTER TABLE public.newsletter_consents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.newsletter_consents FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.newsletter_consents TO authenticated;
CREATE POLICY "Secretariat administrators read consent records" ON public.newsletter_consents
  FOR SELECT TO authenticated USING (public.is_secretariat_admin());

-- The record of each monthly withdrawal check, so a missed month is visible.
CREATE TABLE public.village_brief_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checked_at timestamptz NOT NULL DEFAULT now(),
  checked_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  addresses_compared integer NOT NULL CHECK (addresses_compared >= 0),
  withdrawals_recorded integer NOT NULL CHECK (withdrawals_recorded >= 0)
);
ALTER TABLE public.village_brief_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.village_brief_checks FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.village_brief_checks TO authenticated;
CREATE POLICY "Secretariat administrators read withdrawal checks" ON public.village_brief_checks
  FOR SELECT TO authenticated USING (public.is_secretariat_admin());

-- Records one consent, from the server's subscribe function only (service role). Refuses while
-- the gate is closed, so no address is stored before the Privacy Notice is approved.
CREATE FUNCTION public.village_brief_record_consent(p_email text, p_consent_version text, p_source text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  address text := lower(btrim(coalesce(p_email, '')));
  created uuid;
BEGIN
  IF NOT public.village_brief_open() THEN
    RAISE EXCEPTION 'Village Brief subscriptions are not open' USING ERRCODE = '42501';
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
REVOKE ALL ON FUNCTION public.village_brief_record_consent(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_record_consent(text, text, text) TO service_role;

-- Records what beehiiv answered, once, from the server only.
CREATE FUNCTION public.village_brief_record_result(p_id uuid, p_status text, p_reference text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_status NOT IN ('sent', 'failed') THEN RAISE EXCEPTION 'Invalid result' USING ERRCODE = '22023'; END IF;
  UPDATE public.newsletter_consents SET provider_status = p_status, provider_reference = nullif(left(coalesce(p_reference, ''), 120), '')
  WHERE id = p_id AND provider_status = 'pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'No pending consent record' USING ERRCODE = 'P0002'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_record_result(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_record_result(uuid, text, text) TO service_role;

-- 4. The monthly withdrawal check. A Secretariat administrator pastes the addresses beehiiv lists
-- as unsubscribed. Matching consent records get withdrawn_at. Nothing is deleted. Works whether
-- the gate is open or closed, because honouring a withdrawal must never wait.
CREATE FUNCTION public.village_brief_record_withdrawals(p_emails text[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  addresses text[];
  matched integer;
BEGIN
  IF NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators record withdrawals' USING ERRCODE = '42501';
  END IF;
  IF coalesce(array_length(p_emails, 1), 0) > 20000 THEN
    RAISE EXCEPTION 'Record withdrawals in batches of 20,000 or fewer' USING ERRCODE = '22023';
  END IF;
  SELECT coalesce(array_agg(DISTINCT lower(btrim(e))), '{}') INTO addresses FROM unnest(coalesce(p_emails, '{}')) AS e WHERE btrim(e) <> '';
  UPDATE public.newsletter_consents SET withdrawn_at = now() WHERE withdrawn_at IS NULL AND email = ANY (addresses);
  GET DIAGNOSTICS matched = ROW_COUNT;
  INSERT INTO public.village_brief_checks (checked_by, addresses_compared, withdrawals_recorded)
  VALUES (auth.uid(), coalesce(array_length(addresses, 1), 0), matched);
  INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, detail)
  VALUES (auth.uid(), 'village_brief_changed', 'withdrawal_check', jsonb_build_object('addresses_compared', coalesce(array_length(addresses, 1), 0), 'withdrawals_recorded', matched));
  RETURN matched;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_record_withdrawals(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.village_brief_record_withdrawals(text[]) TO authenticated;

-- Opening or closing the gate from the editorial workspace. The trigger above makes the same
-- check for any other route.
CREATE FUNCTION public.village_brief_set_gate(p_open boolean)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE wanted text := CASE WHEN p_open THEN 'open' ELSE 'closed' END;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators can change this setting' USING ERRCODE = '42501';
  END IF;
  IF p_open AND NOT public.is_village_brief_gate_owner() THEN
    RAISE EXCEPTION 'Only the Founder can open Village Brief subscriptions' USING ERRCODE = '42501';
  END IF;
  UPDATE public.platform_settings SET value = wanted, updated_at = now() WHERE key = 'village_brief_subscriptions';
  INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, detail)
  VALUES (auth.uid(), 'village_brief_changed', 'village_brief_subscriptions', jsonb_build_object('value', wanted));
  RETURN wanted;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_set_gate(boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.village_brief_set_gate(boolean) TO authenticated;

ALTER TABLE public.secretariat_audit_log DROP CONSTRAINT secretariat_audit_log_action_check;
ALTER TABLE public.secretariat_audit_log ADD CONSTRAINT secretariat_audit_log_action_check
  CHECK (action IN ('note_added', 'review_stage_changed', 'records_exported', 'editorial_decision', 'report_resolved', 'setting_changed', 'chapter_changed', 'account_restricted', 'restriction_lifted', 'appeal_resolved', 'lexicon_changed', 'village_brief_changed'));
