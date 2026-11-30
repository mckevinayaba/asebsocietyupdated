-- ASEB Society: tell general investment enquiries (/invest) apart from institutional funder
-- enquiries (/funders). Reuses partnership_enquiries. No new table, workflow or personal data.
-- Status: prepared in the repository, applied to Lovable Cloud by the project owner after backup.
--
-- Before this migration both pages stored source_page '/funders', so the origin of existing
-- '/funders' rows cannot be established. They are not reassigned. They are marked
-- origin_recorded = false (added as the column default for existing rows, without an UPDATE of
-- any enquiry data), and every row written from now on records its origin.

ALTER TABLE public.partnership_enquiries ADD COLUMN origin_recorded boolean NOT NULL DEFAULT false;
ALTER TABLE public.partnership_enquiries ALTER COLUMN origin_recorded SET DEFAULT true;

ALTER TABLE public.partnership_enquiries DROP CONSTRAINT partnership_enquiries_source_page_check;
ALTER TABLE public.partnership_enquiries ADD CONSTRAINT partnership_enquiries_source_page_check
  CHECK (source_page IN ('/country-partners', '/ambassadors', '/collaborate', '/funders', '/invest', '/work-with-us'));

-- The 0002 validation, unchanged except for the '/invest' case and origin_recorded handling.
CREATE OR REPLACE FUNCTION public.validate_partnership_enquiry() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE required_fields text[]; field_name text;
BEGIN
 IF TG_OP = 'INSERT' THEN
  NEW.origin_recorded := true;
 ELSE
  NEW.origin_recorded := OLD.origin_recorded;
 END IF;
 IF jsonb_typeof(NEW.payload) <> 'object' OR octet_length(NEW.payload::text) > 40000 THEN RAISE EXCEPTION 'Invalid enquiry details'; END IF;
 IF NEW.contact_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(NEW.contact_email) > 255 OR NEW.contact_email IS DISTINCT FROM NEW.payload->>'email' THEN RAISE EXCEPTION 'Invalid contact email'; END IF;
 CASE NEW.source_page
 WHEN '/country-partners' THEN
  IF NEW.inquiry_type <> 'country_partner_eoi' THEN RAISE EXCEPTION 'Invalid enquiry category'; END IF;
  required_fields := ARRAY['applicantType','name','email','country','city','organisation','years','referees','motivation','plan'];
 WHEN '/ambassadors' THEN
  IF NEW.inquiry_type <> 'ambassador_eoi' THEN RAISE EXCEPTION 'Invalid enquiry category'; END IF;
  required_fields := ARRAY['type','name','email','country','city','reach','plan'];
 WHEN '/collaborate' THEN
  IF NEW.inquiry_type <> 'collaboration_eoi' THEN RAISE EXCEPTION 'Invalid enquiry category'; END IF;
  required_fields := ARRAY['programme','leadOrg','contact','email','type','countries','model','summary'];
 WHEN '/funders' THEN
  IF NEW.inquiry_type <> 'partner_enquiries' THEN RAISE EXCEPTION 'Invalid enquiry category'; END IF;
  required_fields := ARRAY['partnerType','organisation','contact','email','interest','message'];
 WHEN '/invest' THEN
  IF NEW.inquiry_type <> 'partner_enquiries' THEN RAISE EXCEPTION 'Invalid enquiry category'; END IF;
  required_fields := ARRAY['partnerType','organisation','contact','email','interest','message'];
 WHEN '/work-with-us' THEN
  IF NEW.inquiry_type <> 'partner_enquiries' THEN RAISE EXCEPTION 'Invalid enquiry category'; END IF;
  required_fields := ARRAY['requestType','organisation','contact','email','message'];
 ELSE RAISE EXCEPTION 'Invalid enquiry source';
 END CASE;
 FOREACH field_name IN ARRAY required_fields LOOP
  IF NOT (NEW.payload ? field_name) OR jsonb_typeof(NEW.payload->field_name) <> 'string' OR length(btrim(NEW.payload->>field_name)) = 0 THEN RAISE EXCEPTION 'Required enquiry field missing'; END IF;
 END LOOP;
 FOR field_name IN SELECT jsonb_object_keys(NEW.payload) LOOP
  IF jsonb_typeof(NEW.payload->field_name) <> 'string' OR length(NEW.payload->>field_name) > 6000 THEN RAISE EXCEPTION 'Invalid enquiry field'; END IF;
  IF field_name IN ('website','linkedin') AND btrim(NEW.payload->>field_name) <> '' AND NEW.payload->>field_name !~* '^https?://[^[:space:]]+\.[^[:space:]]+' THEN RAISE EXCEPTION 'Invalid website address'; END IF;
 END LOOP;
 RETURN NEW;
END;
$$;

-- Rollback (keeps every enquiry): point the /invest form back to '/funders' in code, then restore
-- the 0002 function body and source check. origin_recorded can stay. It is harmless. Drop it only
-- after a backup, and only if no '/invest' rows exist or they are first re-labelled with approval.
