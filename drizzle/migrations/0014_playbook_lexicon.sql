-- ASEB Society: the Lexicon inside the African Ecosystem Building Playbook. Depends on 0007 to 0013.
-- Status: prepared in the repository, applied to Lovable Cloud by the project owner after backup.
--
-- Shared professional language as evolving working references, never standards. Additive only.
-- Security model:
-- - No API role reads the Lexicon tables directly except editors. The public reads published
--   content through SECURITY DEFINER projections that never return editor or contributor
--   identifiers, private notes, suggestion references or unpublished text.
-- - A term is public only when its status is not 'draft' AND it points at a published version.
--   A status change alone can never expose an unfinished definition.
-- - Versions are numbered and published inside locked functions. Publishing checks the version the
--   editor expected to replace, so two editors cannot overwrite each other. The previous version
--   stays public until the new one is published, then becomes history.
-- - Member suggestions reuse content_items with kind 'lexicon_suggestion', always editorial, never
--   a community kind, never published as items, and refused entirely while the privacy gate is
--   closed (the default).

-- 1. Concepts group the same professional idea across languages. Each language has its own term,
--    review dates and version history.
CREATE TABLE public.lexicon_concepts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE CHECK (key ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(key) <= 80),
  theme text NOT NULL CHECK (theme IN ('professional_identity', 'levels_of_intervention', 'collective_learning', 'measurement_and_accountability', 'institutional_effectiveness')),
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.lexicon_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id uuid NOT NULL REFERENCES public.lexicon_concepts(id) ON DELETE RESTRICT,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'fr', 'pt')),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 80),
  term text NOT NULL CHECK (char_length(term) BETWEEN 2 AND 120),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'working_reference', 'under_review', 'retired')),
  published_version int,
  last_reviewed_on date,
  next_review_on date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (concept_id, language),
  CHECK (next_review_on IS NULL OR last_reviewed_on IS NULL OR next_review_on >= last_reviewed_on)
);

CREATE TABLE public.lexicon_term_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term_id uuid NOT NULL REFERENCES public.lexicon_terms(id) ON DELETE RESTRICT,
  version int NOT NULL CHECK (version >= 1),
  state text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'ready', 'published', 'superseded', 'withdrawn')),
  definition text NOT NULL CHECK (char_length(definition) BETWEEN 10 AND 2000),
  explanation text NOT NULL DEFAULT '' CHECK (char_length(explanation) <= 3000),
  example text NOT NULL DEFAULT '' CHECK (char_length(example) <= 3000),
  why_it_matters text NOT NULL DEFAULT '' CHECK (char_length(why_it_matters) <= 3000),
  usage_note text NOT NULL DEFAULT '' CHECK (char_length(usage_note) <= 4000),
  references_list jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(references_list) = 'array' AND jsonb_array_length(references_list) <= 20),
  related_concepts text[] NOT NULL DEFAULT '{}' CHECK (cardinality(related_concepts) <= 12),
  change_note text NOT NULL DEFAULT '' CHECK (char_length(change_note) <= 1000),
  -- Private to editors: never returned by public projections.
  editorial_note text NOT NULL DEFAULT '' CHECK (char_length(editorial_note) <= 4000),
  based_on uuid[] NOT NULL DEFAULT '{}' CHECK (cardinality(based_on) <= 50),
  editor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  UNIQUE (term_id, version)
);
CREATE UNIQUE INDEX lexicon_one_published_version ON public.lexicon_term_versions (term_id) WHERE state = 'published';

CREATE TABLE public.lexicon_term_chapters (
  term_id uuid NOT NULL REFERENCES public.lexicon_terms(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES public.playbook_chapters(id) ON DELETE CASCADE,
  PRIMARY KEY (term_id, chapter_id)
);

-- 'lexicon' is reserved so a chapter slug can never collide with /playbook/lexicon.
ALTER TABLE public.playbook_chapters ADD CONSTRAINT playbook_chapters_slug_not_reserved CHECK (slug <> 'lexicon');

-- 2. Permissions. Editors (secretariat_admin or editor) read and manage through RLS and the
-- functions below. Nobody else reads the tables. No role can delete a term or a version.
ALTER TABLE public.lexicon_concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lexicon_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lexicon_term_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lexicon_term_chapters ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lexicon_concepts, public.lexicon_terms, public.lexicon_term_versions, public.lexicon_term_chapters FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.lexicon_concepts, public.lexicon_terms, public.lexicon_term_versions, public.lexicon_term_chapters TO authenticated, service_role;
GRANT INSERT, DELETE ON public.lexicon_term_chapters TO authenticated;
CREATE POLICY "Editors read concepts" ON public.lexicon_concepts FOR SELECT TO authenticated USING (public.can_edit_content());
CREATE POLICY "Editors read terms" ON public.lexicon_terms FOR SELECT TO authenticated USING (public.can_edit_content());
CREATE POLICY "Editors read versions" ON public.lexicon_term_versions FOR SELECT TO authenticated USING (public.can_edit_content());
CREATE POLICY "Editors read chapter links" ON public.lexicon_term_chapters FOR SELECT TO authenticated USING (public.can_edit_content());
CREATE POLICY "Editors link chapters" ON public.lexicon_term_chapters FOR INSERT TO authenticated WITH CHECK (public.can_edit_content());
CREATE POLICY "Editors unlink chapters" ON public.lexicon_term_chapters FOR DELETE TO authenticated USING (public.can_edit_content());
CREATE POLICY "Service reads concepts" ON public.lexicon_concepts FOR SELECT TO service_role USING (true);
CREATE POLICY "Service reads terms" ON public.lexicon_terms FOR SELECT TO service_role USING (true);
CREATE POLICY "Service reads versions" ON public.lexicon_term_versions FOR SELECT TO service_role USING (true);
CREATE POLICY "Service reads chapter links" ON public.lexicon_term_chapters FOR SELECT TO service_role USING (true);

-- Published and superseded versions are history and can never change. Drafts change only
-- through lexicon_save_draft().
CREATE FUNCTION public.lexicon_protect_versions() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Lexicon versions are never deleted' USING ERRCODE = '42501'; END IF;
  IF OLD.state IN ('published', 'superseded', 'withdrawn') AND (
       NEW.definition IS DISTINCT FROM OLD.definition OR NEW.explanation IS DISTINCT FROM OLD.explanation OR NEW.example IS DISTINCT FROM OLD.example
    OR NEW.why_it_matters IS DISTINCT FROM OLD.why_it_matters OR NEW.usage_note IS DISTINCT FROM OLD.usage_note OR NEW.references_list IS DISTINCT FROM OLD.references_list
    OR NEW.related_concepts IS DISTINCT FROM OLD.related_concepts OR NEW.based_on IS DISTINCT FROM OLD.based_on OR NEW.version <> OLD.version OR NEW.term_id <> OLD.term_id) THEN
    RAISE EXCEPTION 'A published Lexicon version cannot be changed. Create a new version instead.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER lexicon_protect_versions BEFORE UPDATE OR DELETE ON public.lexicon_term_versions FOR EACH ROW EXECUTE FUNCTION public.lexicon_protect_versions();

-- 3. Editor operations. Each checks can_edit_content() itself, so permissions hold for direct API
-- calls, not only in the interface.
CREATE FUNCTION public.lexicon_require_editor() RETURNS void LANGUAGE plpgsql STABLE SET search_path = '' AS $$
BEGIN
  IF NOT public.can_edit_content() THEN RAISE EXCEPTION 'Only editors can change the Lexicon' USING ERRCODE = '42501'; END IF;
END;
$$;

CREATE FUNCTION public.lexicon_create_term(p_concept_key text, p_theme text, p_language text, p_slug text, p_term text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE concept uuid; created uuid;
BEGIN
  PERFORM public.lexicon_require_editor();
  INSERT INTO public.lexicon_concepts (key, theme) VALUES (p_concept_key, p_theme) ON CONFLICT (key) DO NOTHING;
  SELECT id INTO concept FROM public.lexicon_concepts WHERE key = p_concept_key;
  INSERT INTO public.lexicon_terms (concept_id, language, slug, term) VALUES (concept, p_language, p_slug, p_term) RETURNING id INTO created;
  RETURN created;
END;
$$;

-- Creates the next draft version. The number is assigned under a lock on the term, so versions are
-- always consecutive and never collide.
CREATE FUNCTION public.lexicon_create_version(p_term uuid, p_fields jsonb) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE next_version int;
BEGIN
  PERFORM public.lexicon_require_editor();
  PERFORM 1 FROM public.lexicon_terms WHERE id = p_term FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Term not found' USING ERRCODE = 'P0002'; END IF;
  SELECT coalesce(max(version), 0) + 1 INTO next_version FROM public.lexicon_term_versions WHERE term_id = p_term;
  INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note, based_on, editor_id)
  VALUES (p_term, next_version, 'draft', p_fields->>'definition', coalesce(p_fields->>'explanation', ''), coalesce(p_fields->>'example', ''), coalesce(p_fields->>'why_it_matters', ''),
    coalesce(p_fields->>'usage_note', ''), coalesce(p_fields->'references_list', '[]'::jsonb),
    coalesce(ARRAY(SELECT jsonb_array_elements_text(p_fields->'related_concepts')), '{}'), coalesce(p_fields->>'change_note', ''), coalesce(p_fields->>'editorial_note', ''),
    coalesce(ARRAY(SELECT (jsonb_array_elements_text(p_fields->'based_on'))::uuid), '{}'), auth.uid());
  UPDATE public.lexicon_terms SET updated_at = now() WHERE id = p_term;
  RETURN next_version;
END;
$$;

-- Edits a draft or ready version. Published history cannot be edited (see the trigger).
CREATE FUNCTION public.lexicon_save_draft(p_term uuid, p_version int, p_fields jsonb, p_ready boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.lexicon_require_editor();
  UPDATE public.lexicon_term_versions SET
    definition = coalesce(p_fields->>'definition', definition), explanation = coalesce(p_fields->>'explanation', explanation), example = coalesce(p_fields->>'example', example),
    why_it_matters = coalesce(p_fields->>'why_it_matters', why_it_matters), usage_note = coalesce(p_fields->>'usage_note', usage_note),
    references_list = coalesce(p_fields->'references_list', references_list),
    related_concepts = coalesce(ARRAY(SELECT jsonb_array_elements_text(p_fields->'related_concepts')), related_concepts),
    change_note = coalesce(p_fields->>'change_note', change_note), editorial_note = coalesce(p_fields->>'editorial_note', editorial_note),
    based_on = CASE WHEN p_fields ? 'based_on' THEN ARRAY(SELECT (jsonb_array_elements_text(p_fields->'based_on'))::uuid) ELSE based_on END,
    state = CASE WHEN p_ready THEN 'ready' ELSE 'draft' END, editor_id = auth.uid()
  WHERE term_id = p_term AND version = p_version AND state IN ('draft', 'ready');
  IF NOT FOUND THEN RAISE EXCEPTION 'Only a draft version can be edited' USING ERRCODE = '42501'; END IF;
END;
$$;

-- Publishes one version atomically. p_expected is the version the editor saw as published (NULL
-- for none). If someone else published in between, nothing changes and the editor is told.
CREATE FUNCTION public.lexicon_publish_version(p_term uuid, p_version int, p_expected int) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE current int;
BEGIN
  PERFORM public.lexicon_require_editor();
  SELECT published_version INTO current FROM public.lexicon_terms WHERE id = p_term FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Term not found' USING ERRCODE = 'P0002'; END IF;
  IF current IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'Another version was published while you were working. Reload and check before publishing.' USING ERRCODE = '40001';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.lexicon_term_versions WHERE term_id = p_term AND version = p_version AND state IN ('draft', 'ready')) THEN
    RAISE EXCEPTION 'Only a draft or ready version can be published' USING ERRCODE = '42501';
  END IF;
  UPDATE public.lexicon_term_versions SET state = 'superseded' WHERE term_id = p_term AND state = 'published';
  UPDATE public.lexicon_term_versions SET state = 'published', published_at = now() WHERE term_id = p_term AND version = p_version;
  UPDATE public.lexicon_terms SET published_version = p_version, last_reviewed_on = current_date, updated_at = now() WHERE id = p_term;
END;
$$;

-- Status changes. A term cannot leave 'draft' without a published version, so a status change can
-- never expose an unfinished definition.
CREATE FUNCTION public.lexicon_set_status(p_term uuid, p_status text, p_next_review date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE pv int;
BEGIN
  PERFORM public.lexicon_require_editor();
  SELECT published_version INTO pv FROM public.lexicon_terms WHERE id = p_term FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Term not found' USING ERRCODE = 'P0002'; END IF;
  IF p_status <> 'draft' AND pv IS NULL THEN
    RAISE EXCEPTION 'Publish a version before making this term public' USING ERRCODE = '42501';
  END IF;
  UPDATE public.lexicon_terms SET status = p_status, next_review_on = p_next_review, updated_at = now() WHERE id = p_term;
END;
$$;

REVOKE ALL ON FUNCTION public.lexicon_require_editor(), public.lexicon_create_term(text, text, text, text, text), public.lexicon_create_version(uuid, jsonb),
  public.lexicon_save_draft(uuid, int, jsonb, boolean), public.lexicon_publish_version(uuid, int, int), public.lexicon_set_status(uuid, text, date) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.lexicon_require_editor(), public.lexicon_create_term(text, text, text, text, text), public.lexicon_create_version(uuid, jsonb),
  public.lexicon_save_draft(uuid, int, jsonb, boolean), public.lexicon_publish_version(uuid, int, int), public.lexicon_set_status(uuid, text, date) TO authenticated;

-- 4. Public projections. Published content only, no internal identifiers or notes.
CREATE FUNCTION public.lexicon_public_terms(p_language text DEFAULT 'en')
RETURNS TABLE (slug text, term text, concept text, theme text, language text, status text, version int, definition text, explanation text, example text,
  why_it_matters text, usage_note text, references_list jsonb, related_concepts text[], published_at timestamptz, last_reviewed_on date, next_review_on date, chapters text[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT t.slug, t.term, c.key, c.theme, t.language, t.status, v.version, v.definition, v.explanation, v.example, v.why_it_matters, v.usage_note,
    v.references_list, v.related_concepts, v.published_at, t.last_reviewed_on, t.next_review_on,
    coalesce((SELECT array_agg(ch.slug ORDER BY ch.position) FROM public.lexicon_term_chapters l JOIN public.playbook_chapters ch ON ch.id = l.chapter_id
              WHERE l.term_id = t.id AND ch.status <> 'archived'), '{}')
  FROM public.lexicon_terms t
  JOIN public.lexicon_concepts c ON c.id = t.concept_id
  JOIN public.lexicon_term_versions v ON v.term_id = t.id AND v.version = t.published_version AND v.state = 'published'
  WHERE t.status <> 'draft' AND t.language = p_language
  ORDER BY lower(t.term);
$$;

-- The published history of one public term: published and superseded versions only.
CREATE FUNCTION public.lexicon_public_history(p_slug text)
RETURNS TABLE (version int, definition text, change_note text, published_at timestamptz, current boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT v.version, v.definition, v.change_note, v.published_at, v.state = 'published'
  FROM public.lexicon_terms t JOIN public.lexicon_term_versions v ON v.term_id = t.id
  WHERE t.slug = p_slug AND t.status <> 'draft' AND t.published_version IS NOT NULL AND v.state IN ('published', 'superseded')
  ORDER BY v.version DESC;
$$;

-- Credits for a public term: the contributors whose suggestions shaped its published versions,
-- shown as each chose (name, initials or withheld). Never returns account or contribution ids.
CREATE FUNCTION public.lexicon_public_credits(p_slug text)
RETURNS TABLE (display_name text, profile_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT DISTINCT
    CASE ci.attribution
      WHEN 'anonymous' THEN 'Name withheld at the contributor''s request'
      WHEN 'initials' THEN coalesce(nullif(regexp_replace(initcap(p.name), '[^A-Z]', '', 'g'), ''), 'Contributor')
      ELSE coalesce(nullif(p.name, ''), 'ASEB Society contributor')
    END,
    CASE WHEN ci.attribution = 'name' AND p.visibility = 'public' THEN p.id END
  FROM public.lexicon_terms t
  JOIN public.lexicon_term_versions v ON v.term_id = t.id AND v.state IN ('published', 'superseded')
  JOIN public.content_items ci ON ci.id = ANY (v.based_on) AND ci.kind = 'lexicon_suggestion' AND ci.consent_publish
  JOIN public.profiles p ON p.id = ci.author_id
  WHERE t.slug = p_slug AND t.status <> 'draft' AND t.published_version IS NOT NULL;
$$;

REVOKE ALL ON FUNCTION public.lexicon_public_terms(text), public.lexicon_public_history(text), public.lexicon_public_credits(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lexicon_public_terms(text), public.lexicon_public_history(text), public.lexicon_public_credits(text) TO anon, authenticated, service_role;

-- 5. Suggestions through content_items, behind a privacy gate that is closed by default.
ALTER TABLE public.content_items DROP CONSTRAINT content_items_kind_check;
ALTER TABLE public.content_items ADD CONSTRAINT content_items_kind_check
  CHECK (kind IN ('post', 'article', 'voice', 'playbook_contribution', 'question', 'answer', 'research', 'opportunity', 'lexicon_suggestion'));

ALTER TABLE public.platform_settings DROP CONSTRAINT platform_settings_key_check;
ALTER TABLE public.platform_settings ADD CONSTRAINT platform_settings_key_check CHECK (key IN ('community_mode', 'lexicon_suggestions'));
ALTER TABLE public.platform_settings ADD CONSTRAINT platform_settings_lexicon_check CHECK (key <> 'lexicon_suggestions' OR value IN ('closed', 'open'));
INSERT INTO public.platform_settings (key, value) VALUES ('lexicon_suggestions', 'closed');
CREATE POLICY "Anyone reads the Lexicon suggestions setting" ON public.platform_settings FOR SELECT TO anon, authenticated USING (key = 'lexicon_suggestions');

CREATE FUNCTION public.lexicon_suggestions_open() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((SELECT value = 'open' FROM public.platform_settings WHERE key = 'lexicon_suggestions'), false);
$$;
REVOKE ALL ON FUNCTION public.lexicon_suggestions_open() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lexicon_suggestions_open() TO anon, authenticated, service_role;

-- While closed, nobody can create or edit a suggestion, not even as a draft, by any route.
-- Authors may still withdraw one, and editors may still decide existing ones.
-- Suggestions never carry media and are never published as items.
CREATE FUNCTION public.lexicon_suggestion_rules() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.kind <> 'lexicon_suggestion' THEN RETURN NEW; END IF;
  IF NEW.media <> '[]'::jsonb THEN RAISE EXCEPTION 'Lexicon suggestions cannot include attachments' USING ERRCODE = '42501'; END IF;
  IF NEW.status IN ('published', 'scheduled', 'checking') THEN
    RAISE EXCEPTION 'Lexicon suggestions are reviewed by editors and incorporated into versions, never published as items' USING ERRCODE = '42501';
  END IF;
  IF NOT public.lexicon_suggestions_open() THEN
    IF TG_OP = 'INSERT' THEN
      RAISE EXCEPTION 'Lexicon suggestions are not open yet' USING ERRCODE = '42501';
    END IF;
    IF NOT public.can_edit_content() AND NOT (NEW.status = 'archived' AND OLD.status <> 'archived'
        AND NEW.body IS NOT DISTINCT FROM OLD.body AND NEW.title IS NOT DISTINCT FROM OLD.title AND NEW.details IS NOT DISTINCT FROM OLD.details) THEN
      RAISE EXCEPTION 'Lexicon suggestions are not open yet' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER lexicon_suggestion_rules BEFORE INSERT OR UPDATE ON public.content_items FOR EACH ROW EXECUTE FUNCTION public.lexicon_suggestion_rules();

-- 6. Audit every Lexicon change.
ALTER TABLE public.secretariat_audit_log DROP CONSTRAINT secretariat_audit_log_action_check;
ALTER TABLE public.secretariat_audit_log ADD CONSTRAINT secretariat_audit_log_action_check
  CHECK (action IN ('note_added', 'review_stage_changed', 'records_exported', 'editorial_decision', 'report_resolved', 'setting_changed', 'chapter_changed', 'account_restricted', 'restriction_lifted', 'appeal_resolved', 'lexicon_changed'));
CREATE FUNCTION public.audit_lexicon() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r jsonb := to_jsonb(NEW);
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  INSERT INTO public.secretariat_audit_log (actor_id, action, subject_type, subject_id, detail)
  VALUES (auth.uid(), 'lexicon_changed', TG_TABLE_NAME, coalesce((r->>'term_id')::uuid, (r->>'id')::uuid),
    jsonb_strip_nulls(jsonb_build_object('status', r->>'status', 'published_version', r->'published_version', 'version', r->'version', 'state', r->>'state')));
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_lexicon() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER audit_lexicon_terms AFTER INSERT OR UPDATE ON public.lexicon_terms FOR EACH ROW EXECUTE FUNCTION public.audit_lexicon();
CREATE TRIGGER audit_lexicon_versions AFTER INSERT OR UPDATE ON public.lexicon_term_versions FOR EACH ROW EXECUTE FUNCTION public.audit_lexicon();

-- 7. Seed: the 14 foundational concepts and English terms approved by the Founder & Chief
-- Executive Officer on 30 November 2026, as DRAFT working references. Each has version 1 marked
-- 'ready' for review. Nothing is published: no term is public until an editor publishes its
-- version and changes its status. The full proposed text is in docs/lexicon/FOUNDATIONAL_TERMS.md.
-- @seed-start
-- Generated by scripts/lexicon-terms.mjs. Do not edit by hand.
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('ecosystem-building', 'professional_identity', 1);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'ecosystem-building', 'Ecosystem building', 'draft' FROM public.lexicon_concepts WHERE key = 'ecosystem-building';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'The deliberate and sustained work of improving the conditions and relationships through which entrepreneurs can start, survive and grow.', 'Ecosystem building works on the surroundings of entrepreneurs rather than on any single business: the people, institutions, resources, rules and connections they depend on. Hubs, funders, universities, governments, investors, mentors and many others do it, often without the title.', 'An illustrative example. A hub manager notices that founders in her city lose months finding legal help they can afford. She agrees a referral arrangement with two law firms and a university legal clinic, and checks a year later whether founders reach legal help faster. The workshop she ran is an activity. Lasting, faster access to legal help is the improvement in the ecosystem.', 'Naming the work helps practitioners recognise it as a professional practice with its own methods and evidence, rather than as a series of events and programmes.', 'Convening, research, finance, policy and institutional development can all contribute to ecosystem building. Their relevance lies in the changes they enable beyond the activity itself. Some practitioners use enterprise development or local economic development for closely related work, and those uses are legitimate in their own contexts.', '[{"label":"ASEB Society, Why We Exist","href":"/why-aseb"},{"label":"The ASEB Society Framework","href":"/framework"}]'::jsonb, ARRAY['ecosystem-builder', 'ecosystem-development', 'activity', 'outcome']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'ecosystem-building';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'ecosystem-building' AND c.slug = 'understanding-ecosystems';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('ecosystem-builder', 'professional_identity', 2);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'ecosystem-builder', 'Ecosystem builder', 'draft' FROM public.lexicon_concepts WHERE key = 'ecosystem-builder';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'A person whose professional work contributes to improving the conditions and relationships through which entrepreneurs can start, survive and grow.', 'Ecosystem builders include mentors, coaches and angel investors, the teams of hubs, incubators and accelerators, funders and investment networks, policymakers, researchers, universities and infrastructure builders. Some hold the title. Most do not.', 'A university technology transfer officer who helps researchers license their work to new companies, and a municipal official who simplifies business registration for informal traders, are both ecosystem builders, although neither may use the term.', 'ASEB Society''s professional constituency is defined by contribution, not by job title or employer, so practitioners keep their professional identity when they move between institutions.', 'Being an ecosystem builder is not a credential, a membership status or a form of recognition. No one needs ASEB Society''s permission to describe their work this way, and the Society does not decide who may use the term.', '[{"label":"ASEB Society, Why We Exist","href":"/why-aseb"}]'::jsonb, ARRAY['ecosystem-building', 'profession', 'practice']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'ecosystem-builder';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'ecosystem-builder' AND c.slug = 'who-are-ecosystem-builders';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('practice', 'professional_identity', 3);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'practice', 'Practice', 'draft' FROM public.lexicon_concepts WHERE key = 'practice';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'The work itself: the methods, knowledge, competencies, judgement, evidence and tools used to improve entrepreneurial ecosystem conditions.', 'The practice is what ecosystem builders do and how they do it. ASEB Society develops, curates and tests approaches with practitioners, respecting differences between African contexts.', 'Two hubs in different countries compare how they choose which founders to support. Writing down what each learned, and testing the method in a third city, develops the practice.', 'Shared, tested methods let practitioners build on each other''s experience instead of relearning what the field already knows.', 'Practice concerns the work. Profession concerns the people doing it. A shared practice does not mean a single method: good practice in a rural cooperative and in a capital city accelerator can look very different.', '[{"label":"The ASEB Society Framework","href":"/framework"},{"label":"Playbook chapter: Building a practice and advancing a profession","href":"/playbook/practice-and-profession"}]'::jsonb, ARRAY['profession', 'ecosystem-building', 'community-of-practice']::text[], 'First working reference.', 'Proposed for review. Source: ASEB Society Framework (src/content/framework.ts).' FROM public.lexicon_terms WHERE slug = 'practice';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'practice' AND c.slug = 'practice-and-profession';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'practice' AND c.slug = 'tools-and-methods';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('profession', 'professional_identity', 4);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'profession', 'Profession', 'draft' FROM public.lexicon_concepts WHERE key = 'profession';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'The people doing the work of ecosystem building, and their professional identity, recognition, development, ethical responsibilities, credibility, peer support and continuity.', 'Advancing the profession means an ecosystem builder should not have to start from zero in professional identity every time a programme ends or an employer changes.', 'A practitioner who moves from a hub to a development agency keeps a public professional profile, peer relationships and a record of contributions to the Playbook.', 'Without professional continuity, experience and relationships leave the field when people change jobs.', 'ASEB Society seeks to advance ecosystem building as a recognised profession. It offers no accreditation, certification or professional designation today, and any future pathway would need consultation and institutional approval. Recognition through the ASEB Summit & Awards is not professional accreditation.', '[{"label":"The ASEB Society Framework","href":"/framework"},{"label":"Forms of standing","href":"/what-we-build#pathway"}]'::jsonb, ARRAY['practice', 'ecosystem-builder']::text[], 'First working reference.', 'Proposed for review. Source: ASEB Society Framework (src/content/framework.ts).' FROM public.lexicon_terms WHERE slug = 'profession';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'profession' AND c.slug = 'practice-and-profession';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('entrepreneurship-development', 'levels_of_intervention', 5);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'entrepreneurship-development', 'Entrepreneurship development', 'draft' FROM public.lexicon_concepts WHERE key = 'entrepreneurship-development';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'Strengthening the capabilities, opportunities and sustainability of individual enterprises.', 'Work with founders and their businesses directly, such as training, mentoring, finance and access to markets for particular enterprises.', 'A six-month programme that helps twenty food processors improve their bookkeeping and reach new buyers.', 'It is the level most visible to funders and the public, and the one the other two levels ultimately serve.', 'One of three overlapping levels of intervention: entrepreneurship development, ecosystem development and professional field development. They reinforce one another, and none replaces the others.', '[{"label":"ASEB Society, Building the field behind the ecosystem","href":"/"}]'::jsonb, ARRAY['ecosystem-development', 'professional-field-development']::text[], 'First working reference.', 'Proposed for review. Source: Founding proposition (src/content/proposition.ts).' FROM public.lexicon_terms WHERE slug = 'entrepreneurship-development';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'entrepreneurship-development' AND c.slug = 'why-entrepreneurship-matters';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('ecosystem-development', 'levels_of_intervention', 6);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'ecosystem-development', 'Ecosystem development', 'draft' FROM public.lexicon_concepts WHERE key = 'ecosystem-development';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'Strengthening the relationships, institutions, resources and conditions that enable entrepreneurs to succeed.', 'Work on the system around founders: how support institutions coordinate, whether finance fits local enterprises, and whether rules and infrastructure help or hinder.', 'Several funders in one province agree a shared application process, so founders no longer complete five different forms for similar grants.', 'Improvements at this level can benefit successive cohorts of founders, not one venture.', 'One of three overlapping levels of intervention: entrepreneurship development, ecosystem development and professional field development. They reinforce one another, and none replaces the others.', '[{"label":"ASEB Society, Building the field behind the ecosystem","href":"/"}]'::jsonb, ARRAY['entrepreneurship-development', 'professional-field-development', 'ecosystem-building']::text[], 'First working reference.', 'Proposed for review. Source: Founding proposition (src/content/proposition.ts).' FROM public.lexicon_terms WHERE slug = 'ecosystem-development';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'ecosystem-development' AND c.slug = 'understanding-ecosystems';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'ecosystem-development' AND c.slug = 'trust-and-coordination';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('professional-field-development', 'levels_of_intervention', 7);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'professional-field-development', 'Professional field development', 'draft' FROM public.lexicon_concepts WHERE key = 'professional-field-development';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'Strengthening the professional knowledge, competencies, identity, continuity, ethical principles and collective infrastructure of the people responsible for ecosystem development.', 'Work on the field of ecosystem building itself, so that the people doing ecosystem development are better equipped, connected and sustained.', 'Practitioners from several countries document how they hand over relationships when a programme ends, and publish the method in the Playbook for others to use.', 'This is ASEB Society''s distinctive focus. When people leave or programmes end, a stronger professional field keeps the knowledge.', 'One of three overlapping levels of intervention: entrepreneurship development, ecosystem development and professional field development. They reinforce one another, and none replaces the others. ASEB Society does not claim to be the only institution working at this level.', '[{"label":"ASEB Society, Building the field behind the ecosystem","href":"/"}]'::jsonb, ARRAY['entrepreneurship-development', 'ecosystem-development', 'profession']::text[], 'First working reference.', 'Proposed for review. Source: Founding proposition (src/content/proposition.ts).' FROM public.lexicon_terms WHERE slug = 'professional-field-development';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'professional-field-development' AND c.slug = 'practice-and-profession';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'professional-field-development' AND c.slug = 'sustainability-and-wellbeing';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('community-of-practice', 'collective_learning', 8);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'community-of-practice', 'Community of practice', 'draft' FROM public.lexicon_concepts WHERE key = 'community-of-practice';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'People who share a professional concern and improve their methods through sustained learning and interaction.', 'A community of practice is defined by a shared concern and regular learning together, not by membership of an organisation.', 'Hub managers from Portuguese-speaking countries meet each month to work on a shared problem, such as keeping mentors engaged, and record what they try and what happens.', 'Many practical problems have already been solved somewhere on the continent. Communities of practice help that knowledge travel.', 'ASEB Circles are intended to be facilitated communities of practice, and facilitated Circles are in development. Saving a Circle preference on this platform is an expression of interest, not membership of a community of practice.', '[{"label":"ASEB Circles","href":"/communities"},{"label":"Etienne Wenger, Communities of Practice: Learning, Meaning, and Identity (Cambridge University Press, 1998)","note":"For comparison. The working definition here is ASEB Society''s own."}]'::jsonb, ARRAY['practice', 'profession']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'community-of-practice';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'community-of-practice' AND c.slug = 'it-takes-a-village';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'community-of-practice' AND c.slug = 'trust-and-coordination';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('activity', 'measurement_and_accountability', 9);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'activity', 'Activity', 'draft' FROM public.lexicon_concepts WHERE key = 'activity';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'Something an organisation or practitioner does.', 'Activities are the actions taken, such as running a workshop, organising a conference, publishing a report or signing a partnership.', 'Hosting a two-day investment readiness bootcamp for 30 founders.', 'Activities are easy to count, so they are often reported as if they were results. Naming them clearly keeps them separate from what they achieve.', 'The activity is not the outcome. An activity can be valuable, and its value lies in the changes it helps create. Activity, output, outcome, contribution and impact are kept distinct so that reports do not present delivery as change. Funders and evaluation frameworks use these words in slightly different ways, so a report should say which definition it uses.', '[{"label":"ASEB Society, Not every activity builds an ecosystem","href":"/why-aseb"},{"label":"OECD DAC, Glossary of Key Terms in Evaluation and Results Based Management (2002)","note":"For comparison. The working definition here is ASEB Society''s own."}]'::jsonb, ARRAY['output', 'outcome']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'activity';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'activity' AND c.slug = 'measuring-development';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('output', 'measurement_and_accountability', 10);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'output', 'Output', 'draft' FROM public.lexicon_concepts WHERE key = 'output';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'The immediate product of an activity.', 'Outputs are what an activity directly produces, such as people trained, reports published or introductions made.', 'From the bootcamp, 30 founders completed it and 25 produced an investor pitch.', 'Outputs show that work was delivered. They do not yet show that anything changed.', 'Outputs are usually within the direct control of whoever delivers the activity. Outcomes usually are not. Activity, output, outcome, contribution and impact are kept distinct so that reports do not present delivery as change. Funders and evaluation frameworks use these words in slightly different ways, so a report should say which definition it uses.', '[{"label":"OECD DAC, Glossary of Key Terms in Evaluation and Results Based Management (2002)","note":"For comparison. The working definition here is ASEB Society''s own."}]'::jsonb, ARRAY['activity', 'outcome']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'output';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'output' AND c.slug = 'measuring-development';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('outcome', 'measurement_and_accountability', 11);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'outcome', 'Outcome', 'draft' FROM public.lexicon_concepts WHERE key = 'outcome';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'A meaningful change resulting from an intervention.', 'Outcomes are changes in behaviour, capability, relationships or conditions that follow from the work.', 'Six months after the bootcamp, eight of the founders have held investor meetings they could not previously secure.', 'Outcomes are what founders, funders and practitioners usually care about, and they need evidence, not assumption.', 'An outcome usually has many causes. Claiming it as the result of one intervention needs care, which is why contribution is a separate term. Activity, output, outcome, contribution and impact are kept distinct so that reports do not present delivery as change. Funders and evaluation frameworks use these words in slightly different ways, so a report should say which definition it uses.', '[{"label":"OECD DAC, Glossary of Key Terms in Evaluation and Results Based Management (2002)","note":"For comparison. The working definition here is ASEB Society''s own."}]'::jsonb, ARRAY['output', 'contribution', 'impact']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'outcome';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'outcome' AND c.slug = 'measuring-development';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('contribution', 'measurement_and_accountability', 12);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'contribution', 'Contribution', 'draft' FROM public.lexicon_concepts WHERE key = 'contribution';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'The role an intervention played in producing a change.', 'Contribution asks how far, and in what way, a piece of work helped bring about an outcome alongside other factors.', 'The founders'' investor meetings followed the bootcamp, but also a regional investor fair and a new credit guarantee. A contribution statement explains the part the bootcamp plausibly played.', 'Entrepreneurship outcomes rarely have a single cause. Honest contribution claims protect the credibility of the practitioner and the field.', 'ASEB Society distinguishes contribution from attribution, the claim that one intervention alone caused a change. Activity, output, outcome, contribution and impact are kept distinct so that reports do not present delivery as change. Funders and evaluation frameworks use these words in slightly different ways, so a report should say which definition it uses.', '[{"label":"John Mayne, Contribution analysis: An approach to exploring cause and effect, ILAC Brief 16 (2008)","note":"For comparison. The working definition here is ASEB Society''s own."},{"label":"OECD DAC, Glossary of Key Terms in Evaluation and Results Based Management (2002)","note":"For comparison. The working definition here is ASEB Society''s own."}]'::jsonb, ARRAY['outcome', 'impact']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'contribution';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'contribution' AND c.slug = 'measuring-development';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('impact', 'measurement_and_accountability', 13);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'impact', 'Impact', 'draft' FROM public.lexicon_concepts WHERE key = 'impact';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'Broader and more enduring change supported by appropriate evidence.', 'Impact describes deeper and longer lasting change, for example in an ecosystem''s conditions or in livelihoods, that can be shown with evidence.', 'Over several years, the share of founders in a region who can reach early stage finance rises, and studies link part of that change to coordinated support.', 'Impact claims carry weight with funders and policymakers, so they must rest on evidence rather than activity counts or reach.', 'ASEB Society does not report measured impact until evidence exists. Impact is often confused with outcome or with how many people were reached. Activity, output, outcome, contribution and impact are kept distinct so that reports do not present delivery as change. Funders and evaluation frameworks use these words in slightly different ways, so a report should say which definition it uses.', '[{"label":"OECD DAC, Glossary of Key Terms in Evaluation and Results Based Management (2002)","note":"For comparison. The working definition here is ASEB Society''s own."}]'::jsonb, ARRAY['outcome', 'contribution']::text[], 'First working reference.', 'Proposed for review. Source: Founder & Chief Executive Officer, 30 November 2026.' FROM public.lexicon_terms WHERE slug = 'impact';
INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = 'impact' AND c.slug = 'measuring-development';
INSERT INTO public.lexicon_concepts (key, theme, position) VALUES ('additionality', 'institutional_effectiveness', 14);
INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', 'additionality', 'Additionality', 'draft' FROM public.lexicon_concepts WHERE key = 'additionality';
INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', 'The value an intervention adds beyond what would have happened without it, and beyond what others already provide.', 'Additionality asks whether a new programme or service fills a real gap or repeats existing work.', 'Before launching a mentoring scheme, a hub finds that a university already runs one for the same founders. It refers founders to that scheme and puts its own effort into a gap the university does not cover.', 'Resources for ecosystem building are scarce. Additionality keeps institutions, ASEB Society included, from expanding for their own sake.', 'Before starting a new programme or service, ASEB Society asks who is already doing this work, what important need remains unmet, whether it can contribute meaningful additional value, and whether collaboration, curation or referral would serve the field better. In public finance and evaluation, additionality also has more technical meanings, so say which sense is used.', '[{"label":"ASEB Society, Additionality before expansion","href":"/why-aseb"}]'::jsonb, ARRAY['contribution', 'outcome']::text[], 'First working reference.', 'Proposed for review. Source: Proposed working definition for editorial review, drawing on Why We Exist (src/content/proposition.ts).' FROM public.lexicon_terms WHERE slug = 'additionality';
-- @seed-end

-- Production rollback prioritises switching off, never deleting knowledge:
-- 1. Set lexicon_suggestions to 'closed' (one statement, or /editorial Settings).
-- 2. Unpublish without loss: SELECT lexicon_set_status(id, 'draft', NULL) for each term as an editor,
--    which hides the term while keeping every version, credit and history row.
-- 3. Revert the pull request so the pages disappear.
-- Structural removal (dropping tables) is never the default. It needs a verified backup, an export
-- of every Lexicon table and every lexicon_suggestion row, a tested restore and separate approval.
