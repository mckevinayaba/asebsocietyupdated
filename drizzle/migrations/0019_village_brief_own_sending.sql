-- ASEB Society: The Village Brief sent by the Society itself (prepared, not applied).
--
-- In native mode the Society now keeps its own subscriber list and sends through its own Amazon
-- SES account (Africa, Cape Town). This migration is additive. It adds:
--   1. confirmation, suppression and the confirmation email's result on each consent record
--   2. confirming and unsubscribing, from the server only, after it has checked the signed link
--   3. bounce and complaint handling, from the server only
--   4. a record of every issue sent and of each delivery, so no issue is sent twice and an
--      interrupted send can resume
--   5. counts for Secretariat administrators, never a list of addresses
--
-- Nothing here opens subscriptions. The gate from 0015 and 0016 still decides, and only the
-- Founder can open it. Nobody is emailed an issue unless they confirmed by email, have not
-- unsubscribed, and their address has not bounced or complained.
--
-- Rollback (disable, never delete): close the gate with
--   UPDATE public.platform_settings SET value = 'closed' WHERE key = 'village_brief_subscriptions';
-- No issue can be sent to anyone who has not confirmed, whatever the gate says.

-- 1. Consent records gain confirmation and suppression.
ALTER TABLE public.newsletter_consents
  ADD COLUMN confirmed_at timestamptz,
  ADD COLUMN suppressed_at timestamptz,
  ADD COLUMN suppressed_reason text CHECK (suppressed_reason IS NULL OR suppressed_reason IN ('bounce', 'complaint'));
CREATE INDEX newsletter_consents_active_idx ON public.newsletter_consents (email) WHERE confirmed_at IS NOT NULL AND withdrawn_at IS NULL AND suppressed_at IS NULL;

-- 2. Confirming. The server checks the signed link, then calls this. A link works for seven days,
-- once, and never for an address that has since unsubscribed or bounced.
CREATE FUNCTION public.village_brief_confirm(p_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  address text;
BEGIN
  SELECT email INTO address FROM public.newsletter_consents
  WHERE id = p_id AND withdrawn_at IS NULL AND suppressed_at IS NULL AND consented_at > now() - interval '7 days';
  IF address IS NULL THEN RETURN false; END IF;
  -- Already subscribed through another record: nothing more to do.
  IF EXISTS (SELECT 1 FROM public.newsletter_consents WHERE email = address AND confirmed_at IS NOT NULL AND withdrawn_at IS NULL AND suppressed_at IS NULL) THEN
    RETURN true;
  END IF;
  UPDATE public.newsletter_consents SET confirmed_at = now() WHERE id = p_id AND confirmed_at IS NULL;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_confirm(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_confirm(uuid) TO service_role;

-- Unsubscribing withdraws every consent for that address, works whether the gate is open or
-- closed, and deletes nothing.
CREATE FUNCTION public.village_brief_unsubscribe(p_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  address text;
BEGIN
  SELECT email INTO address FROM public.newsletter_consents WHERE id = p_id;
  IF address IS NULL THEN RETURN false; END IF;
  UPDATE public.newsletter_consents SET withdrawn_at = now() WHERE email = address AND withdrawn_at IS NULL;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_unsubscribe(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_unsubscribe(uuid) TO service_role;

-- 3. Bounces and complaints reported by Amazon SES. A complaint also counts as unsubscribing.
CREATE FUNCTION public.village_brief_suppress(p_email text, p_reason text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  address text := lower(btrim(coalesce(p_email, '')));
  matched integer;
BEGIN
  IF p_reason NOT IN ('bounce', 'complaint') THEN RAISE EXCEPTION 'Invalid reason' USING ERRCODE = '22023'; END IF;
  UPDATE public.newsletter_consents
  SET suppressed_at = coalesce(suppressed_at, now()),
      suppressed_reason = coalesce(suppressed_reason, p_reason),
      withdrawn_at = CASE WHEN p_reason = 'complaint' THEN coalesce(withdrawn_at, now()) ELSE withdrawn_at END
  WHERE email = address;
  GET DIAGNOSTICS matched = ROW_COUNT;
  RETURN matched;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_suppress(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_suppress(text, text) TO service_role;

-- 4. Sending an issue. One send per published issue, ever. Each confirmed, active address gets
-- one delivery row, so a send that is interrupted resumes where it stopped.
CREATE TABLE public.village_brief_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid NOT NULL UNIQUE REFERENCES public.content_items(id) ON DELETE RESTRICT,
  started_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  recipients integer NOT NULL CHECK (recipients >= 0)
);
ALTER TABLE public.village_brief_sends ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.village_brief_sends FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.village_brief_sends TO authenticated;
CREATE POLICY "Secretariat administrators read sends" ON public.village_brief_sends
  FOR SELECT TO authenticated USING (public.is_secretariat_admin());

CREATE TABLE public.village_brief_deliveries (
  send_id uuid NOT NULL REFERENCES public.village_brief_sends(id) ON DELETE RESTRICT,
  consent_id uuid NOT NULL REFERENCES public.newsletter_consents(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed', 'skipped')),
  message_id text CHECK (message_id IS NULL OR char_length(message_id) <= 200),
  attempted_at timestamptz,
  PRIMARY KEY (send_id, consent_id)
);
CREATE INDEX village_brief_deliveries_queued_idx ON public.village_brief_deliveries (send_id) WHERE status = 'queued';
ALTER TABLE public.village_brief_deliveries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.village_brief_deliveries FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.village_brief_deliveries TO service_role;

-- Starts the send of a published issue, as the signed-in Secretariat administrator. Refuses a
-- draft, anything that is not a Brief issue, and an issue already sent.
CREATE FUNCTION public.village_brief_start_send(p_issue uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  created uuid;
  total integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators send the Brief' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.content_items WHERE id = p_issue AND kind = 'brief_issue' AND status = 'published') THEN
    RAISE EXCEPTION 'Only a published Brief issue can be sent' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.village_brief_sends WHERE issue_id = p_issue) THEN
    RAISE EXCEPTION 'This issue has already been sent' USING ERRCODE = '23505';
  END IF;
  INSERT INTO public.village_brief_sends (issue_id, started_by, recipients) VALUES (p_issue, auth.uid(), 0) RETURNING id INTO created;
  -- One delivery per address: its most recent confirmed, active consent.
  INSERT INTO public.village_brief_deliveries (send_id, consent_id)
  SELECT created, c.id FROM (
    SELECT DISTINCT ON (email) id FROM public.newsletter_consents
    WHERE confirmed_at IS NOT NULL AND withdrawn_at IS NULL AND suppressed_at IS NULL
    ORDER BY email, confirmed_at DESC
  ) AS c;
  GET DIAGNOSTICS total = ROW_COUNT;
  UPDATE public.village_brief_sends SET recipients = total WHERE id = created;
  INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, subject_id, detail)
  VALUES (auth.uid(), 'village_brief_changed', 'issue_send', p_issue, jsonb_build_object('recipients', total));
  RETURN created;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_start_send(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.village_brief_start_send(uuid) TO authenticated;

-- The server takes the next batch to deliver. Anyone who unsubscribed or bounced since the send
-- started is skipped, never emailed.
CREATE FUNCTION public.village_brief_next_deliveries(p_send uuid, p_limit integer)
RETURNS TABLE (consent_id uuid, email text) LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.village_brief_deliveries d SET status = 'skipped', attempted_at = now()
  FROM public.newsletter_consents c
  WHERE d.send_id = p_send AND d.status = 'queued' AND c.id = d.consent_id AND (c.withdrawn_at IS NOT NULL OR c.suppressed_at IS NOT NULL);
  RETURN QUERY
  SELECT d.consent_id, c.email FROM public.village_brief_deliveries d
  JOIN public.newsletter_consents c ON c.id = d.consent_id
  WHERE d.send_id = p_send AND d.status = 'queued'
  ORDER BY d.consent_id
  LIMIT least(greatest(coalesce(p_limit, 0), 0), 100);
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_next_deliveries(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_next_deliveries(uuid, integer) TO service_role;

-- Records one delivery's result, once.
CREATE FUNCTION public.village_brief_record_delivery(p_send uuid, p_consent uuid, p_status text, p_message_id text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF p_status NOT IN ('sent', 'failed') THEN RAISE EXCEPTION 'Invalid result' USING ERRCODE = '22023'; END IF;
  UPDATE public.village_brief_deliveries
  SET status = p_status, message_id = nullif(left(coalesce(p_message_id, ''), 200), ''), attempted_at = now()
  WHERE send_id = p_send AND consent_id = p_consent AND status = 'queued';
  IF NOT FOUND THEN RAISE EXCEPTION 'No queued delivery' USING ERRCODE = 'P0002'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.village_brief_deliveries WHERE send_id = p_send AND status = 'queued') THEN
    UPDATE public.village_brief_sends SET completed_at = coalesce(completed_at, now()) WHERE id = p_send;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_record_delivery(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.village_brief_record_delivery(uuid, uuid, text, text) TO service_role;

-- 5. Counts for the editorial workspace. Never addresses.
CREATE FUNCTION public.village_brief_counts()
RETURNS TABLE (active integer, awaiting_confirmation integer, withdrawn integer, suppressed integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.is_secretariat_admin() THEN
    RAISE EXCEPTION 'Only Secretariat administrators read these counts' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT
    (SELECT count(DISTINCT email) FROM public.newsletter_consents WHERE confirmed_at IS NOT NULL AND withdrawn_at IS NULL AND suppressed_at IS NULL)::integer,
    (SELECT count(DISTINCT email) FROM public.newsletter_consents n WHERE confirmed_at IS NULL AND withdrawn_at IS NULL AND suppressed_at IS NULL AND consented_at > now() - interval '7 days'
       AND NOT EXISTS (SELECT 1 FROM public.newsletter_consents m WHERE m.email = n.email AND m.confirmed_at IS NOT NULL AND m.withdrawn_at IS NULL))::integer,
    (SELECT count(DISTINCT email) FROM public.newsletter_consents WHERE withdrawn_at IS NOT NULL)::integer,
    (SELECT count(DISTINCT email) FROM public.newsletter_consents WHERE suppressed_at IS NOT NULL)::integer;
END;
$$;
REVOKE ALL ON FUNCTION public.village_brief_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.village_brief_counts() TO authenticated;
