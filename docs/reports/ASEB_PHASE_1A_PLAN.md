# Phase 1a plan: the Lexicon inside the Playbook, and a truthful Funders page

Status: **proposal for approval. Nothing here is built.** Prepared on 30 November 2026 from `main` at `bff2991`, after the verification in `ASEB_INSTITUTIONAL_OPERATING_MODEL_AUDIT.md`. The brief was not available to Claude Code, so where it would decide a detail, the choice is listed under "Decisions needed".

## Principles

- **Reuse what exists.** The Lexicon reuses the Playbook's chapter and version pattern and `content_items` for suggestions. The Funders page reuses `partnership_enquiries` and the shared `investmentAreas` content. No new enquiry mechanism and no new paid service.
- **Leave the moderation engine untouched.** Migration 0013 does not alter:
    - `enforce_content_lifecycle`, `is_community_kind`, `moderation_record_decision`, `moderation_snapshot`
    - the `checking` and `restricted` states
    - anything in `src/lib/moderation/`
  Lexicon suggestions are never a community kind, so the engine can never publish them. Tests assert all of this.
- **No new personal data goes live before the privacy gate.**
    - The public Lexicon is read-only and collects nothing.
    - The suggestion form is built but stays closed behind a database setting until the Privacy Notice is approved and an Information Officer is appointed.
    - The Funders enquiry keeps exactly the fields it collects today.
- **Working references, not standards.** A Lexicon term can never be marked as a standard, an approved definition or anything accredited.

## Part A: the Lexicon

### What people see

- **`/playbook/lexicon`.** An A to Z of terms with search and a letter index. Each term shows its status and its next review date, and the page explains that these are working references the field is refining.
- **`/playbook/lexicon/$slug`.** One term:
    - the current definition, a usage note and sources
    - related Playbook chapters and "see also" terms
    - the version history, with what changed
    - the people credited for suggestions that shaped it, through `content_authors()`
    - a "Suggest a change" action, shown only while suggestions are open
- **Playbook links.** A Lexicon entry point on `/playbook`, and from each chapter to the terms linked to it.
- **Suggesting.** `/contribute?kind=lexicon_suggestion` covers a new term, or a change to an existing one (`?term=slug`). It goes to editors, never to automated publishing.
- **Editors.** A Lexicon view in `/editorial` to create and retire terms, publish versions, set review dates, link chapters and credit the suggestions a version drew on.

### Migration `0013_playbook_lexicon.sql` (additive)

```sql
-- Terms. Status is never 'standard' or 'approved'.
CREATE TABLE public.lexicon_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 80),
  term text NOT NULL CHECK (char_length(term) BETWEEN 2 AND 120),
  language text NOT NULL DEFAULT 'en' CHECK (language ~ '^[a-z]{2}$'),   -- prepares section 16, no translation screens
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'working_reference', 'under_review', 'retired')),
  see_also text[] NOT NULL DEFAULT '{}' CHECK (cardinality(see_also) <= 12),
  current_version int NOT NULL DEFAULT 0,
  last_reviewed_on date,
  next_review_on date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (next_review_on IS NULL OR last_reviewed_on IS NULL OR next_review_on >= last_reviewed_on)
);

-- Versions. The text of a version never changes once written. Only its published flag can.
CREATE TABLE public.lexicon_term_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term_id uuid NOT NULL REFERENCES public.lexicon_terms(id) ON DELETE RESTRICT,
  version int NOT NULL CHECK (version >= 1),
  definition text NOT NULL CHECK (char_length(definition) BETWEEN 20 AND 4000),
  usage_note text NOT NULL DEFAULT '' CHECK (char_length(usage_note) <= 4000),
  sources jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sources) = 'array' AND jsonb_array_length(sources) <= 20),
  change_note text NOT NULL DEFAULT '' CHECK (char_length(change_note) <= 1000),
  based_on uuid[] NOT NULL DEFAULT '{}',          -- content_items ids of suggestions credited
  editor_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (term_id, version)
);

-- Links to Playbook chapters.
CREATE TABLE public.lexicon_term_chapters (
  term_id uuid NOT NULL REFERENCES public.lexicon_terms(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES public.playbook_chapters(id) ON DELETE CASCADE,
  PRIMARY KEY (term_id, chapter_id)
);

-- 'lexicon' is reserved so a chapter slug can never collide with /playbook/lexicon.
ALTER TABLE public.playbook_chapters ADD CONSTRAINT playbook_chapters_slug_not_reserved CHECK (slug <> 'lexicon');

-- Suggestions reuse content_items: consent, attribution, revisions and editorial review come free.
-- The new kind is NOT added to is_community_kind(), so the moderation engine cannot touch it.
ALTER TABLE public.content_items DROP CONSTRAINT content_items_kind_check;
ALTER TABLE public.content_items ADD CONSTRAINT content_items_kind_check CHECK (kind IN
  ('post','article','voice','playbook_contribution','question','answer','research','opportunity','lexicon_suggestion'));

-- The privacy gate: suggestions stay closed until an administrator opens them.
-- Widen the platform_settings key check, then seed the new key:
--   INSERT ('lexicon_suggestions', 'closed'). Values: 'closed' or 'open'.
-- Extend the 0010 read policy so visitors can read this key too. Only administrators can change it.
-- A BEFORE INSERT OR UPDATE trigger on content_items refuses kind 'lexicon_suggestion'
-- with status 'submitted' while the setting is 'closed'. Drafts are allowed.

-- Audit: add 'lexicon_changed' to the secretariat_audit_log action check (repeating every value
-- 0011 allows). AFTER INSERT OR UPDATE triggers on terms and versions write an audit row.

-- Seed: eight terms as 'working_reference', each with a published version 1 taken word for word
-- from copy already approved and published on the platform (below). No new definitions are invented.
```

### Row level security

All three tables: enable RLS, `REVOKE ALL` from `anon` and `authenticated`, then grant the minimum. `service_role` gets SELECT only. There is no DELETE for anyone: terms are retired, never deleted.

| Table | Visitors and members | Editors (`can_edit_content()`) | Moderators, reviewers, admins without editor role |
| --- | --- | --- | --- |
| `lexicon_terms` | SELECT where `status <> 'draft'` | SELECT all, INSERT, UPDATE | Read like visitors |
| `lexicon_term_versions` | SELECT where `published` and the term is not draft (through a SECURITY DEFINER `lexicon_term_is_public(uuid)`) | SELECT all, INSERT with `editor_id = auth.uid()`, UPDATE of `published` only (column grant) | Read like visitors |
| `lexicon_term_chapters` | SELECT where the term is public | INSERT, DELETE | Read like visitors |
| `content_items` (kind `lexicon_suggestion`) | The existing policies: authors create and edit their own drafts and submissions, and staff read submitted work. Publication decisions need an editor, which the existing trigger already enforces for non-community kinds | | Cannot decide (existing rule) |

`author_id` stays unreadable. Credits on a version resolve through `content_authors(based_on)`, which honours each contributor's attribution choice.

### Seed terms (working references from existing approved copy)

| Term | Source of the wording |
| --- | --- |
| Ecosystem building | `statements.definition` in `src/content/site.ts` |
| Ecosystem builder | `statements.whoBuilds` in `src/content/site.ts` |
| Entrepreneurship development | `levels` in `src/content/proposition.ts` |
| Ecosystem development | `levels` in `src/content/proposition.ts` |
| Professional field development | `levels` in `src/content/proposition.ts` |
| Practice | `practiceProfession` in `src/content/framework.ts` |
| Profession | `practiceProfession` in `src/content/framework.ts` |
| Additionality | `additionality` in `src/content/proposition.ts`, with its framing sentence on Why We Exist |

A static mirror, `src/content/lexicon.ts`, lists the seed slugs for the sitemap and page metadata, as `playbookChapters` already does. A test checks it matches the migration seed.

### Files to change (Part A)

- **New:**
    - `drizzle/migrations/0013_playbook_lexicon.sql`, plus a journal entry
    - `src/content/lexicon.ts`
    - `src/pages/village/Lexicon.tsx` (index and term page)
    - `src/routes/_site.playbook.lexicon.index.tsx`
    - `src/routes/_site.playbook.lexicon.$slug.tsx`
    - `src/components/village/LexiconEditor.tsx` (editorial view)
    - `src/test/lexicon-security.test.ts`
    - `src/test/lexicon-content.test.ts`
- **Changed:**
    - `src/lib/community.ts`: the `lexicon_suggestion` kind, its label and `kindProduct` set to Playbook. `communityKinds` is unchanged.
    - `src/lib/community-data.ts`: public reads `listLexicon` and `getLexiconTerm`.
    - `src/lib/community.functions.ts`: editor writes `saveLexiconTerm`, `publishLexiconVersion` and `setLexiconSuggestions`, plus suggestion fields in `contributionSchema`.
    - `src/components/village/ContributionEditor.tsx`: the suggestion fields and a closed-state notice.
    - `src/pages/village/Playbook.tsx`: the Lexicon entry point and chapter term links.
    - `src/pages/Editorial.tsx`: a Lexicon view and the suggestions setting.
    - `src/content/progress.ts`: a Lexicon row.
    - `scripts/generate-sitemap.mjs`, then run `npm run sitemap`.
    - `docs/LIVING_VILLAGE.md`, `CLAUDE.md` and `AGENTS.md`: the rule that the Lexicon is editorial only and never a standard.
    - `src/integrations/supabase/types.ts`: regenerated by Lovable after the migration.

### Tests (Part A)

`lexicon-security.test.ts` (PGlite, every role, real migrations):

1. Visitors read working-reference terms and published versions, but never draft terms or unpublished versions.
2. Visitors and members cannot insert, update or delete terms, versions or chapter links.
3. Editors can create a term and a version and publish it. Moderators and reviewers cannot.
4. A version's definition cannot be changed after insert. Only `published` can.
5. No role can delete a term or version.
6. A status of `standard` or `approved` is rejected.
7. A chapter slug of `lexicon` is rejected.
8. While suggestions are `closed`, a submitted suggestion is refused and a draft is allowed. After an administrator sets `open`, submission works. A non-administrator cannot change the setting.
9. A suggestion can never enter `checking`, even in automated mode. A moderator cannot publish it ("need an editor"). `is_community_kind('lexicon_suggestion')` is false.
10. `author_id` stays unreadable, and credits come through `content_authors`.
11. Every term or version change writes a `lexicon_changed` audit row.
12. The seed is eight terms, all `working_reference`, each with a published version 1.
13. **Regression:**
    - the moderation security suite and the engine suite still pass unchanged
    - `is_community_kind` returns the same results as before for every existing kind

`lexicon-content.test.ts`: the static mirror matches the seed, every seed definition appears word for word in its cited source file, the new routes resolve in the link-integrity check, and no page labels a term as a standard.

### Rollback (Part A)

- **Instant:** set `lexicon_suggestions` to `closed` in `/editorial`, and revert the pull request in GitHub. Lovable syncs the revert, and the public pages disappear.
- **Database** (after a backup, and only after exporting any `lexicon_suggestion` rows):
    1. Drop the triggers and functions added by 0013.
    2. Drop `lexicon_term_chapters`, `lexicon_term_versions` and `lexicon_terms`.
    3. Convert or archive any `lexicon_suggestion` content items, then restore the 0007 kind check.
    4. Restore the 0011 audit action check and the 0010 settings policy.
    5. Delete the `lexicon_suggestions` setting and drop the reserved slug check.

  Nothing else in the database is touched.

## Part B: the Funders page

### What changes

`/funders` becomes the page for foundations, DFIs and institutional funders. `/invest` stays the general "Invest in Our Mission" page. Both read the same `investmentAreas` (from `src/content/case.ts`) so they cannot drift apart.

1. **Remove the unsupported claims.** Replace "What a results framework needs, the field already has" and `funderNeeds` with "What exists today, and what is being developed". Each funder need gets an honest status (Operational, In development, Planned, Subject to funding), drawn from `progress.ts`. The Common Reporting Framework, Ecosystem Stage Diagnostic, Programme Register, condition briefs and Regional Representatives are removed unless they exist.
2. **Funding propositions, not routes.** The six investment areas, each with its purpose, intended outcome and the statement "Investment requirements are being developed. No costs or targets are published until the Board approves them."
3. **Institutional funding is not Summit sponsorship.** It points to asebs.com for Summit partnership, as `/invest` already does. "Summit and Awards" leaves the funding options.
4. **The enquiry stays exactly as it is:** `EoiForm` with source `/funders`, type `partner_enquiries`, and the same required fields (`partnerType`, `organisation`, `contact`, `email`, `interest`, `message`). Only the options in the `interest` list change, to the six propositions plus commissioned work. No new personal data is collected, and no migration is needed.
5. The "proof" figures remain, with their existing sources.

### Files to change (Part B)

- `src/pages/institution/Funders.tsx`
- `src/content/institution.ts`: retire `funderNeeds` and `waysToFund`, and add a truthful `funderStatus` list
- `src/test/institutional-narrative.test.ts`: fail if "Common Reporting Framework", "Ecosystem Stage Diagnostic", "Programme Register" or "Regional Representative" appear in public copy without an operational record
- `src/test/link-integrity.test.ts`: if anchors change

### Tests (Part B)

- The existing `database-security` test for a `/funders` enquiry passes unchanged, which proves the table, trigger and insert-only policy still work.
- A unit test that every `interest` option is a non-empty string, which the existing database trigger requires.
- The narrative test above.
- axe and the ten-width overflow check on `/funders`.

### Rollback (Part B)

Code only. Revert the pull request. The enquiry table and its data are never touched.

### Optional, not included unless approved

Let the Secretariat tell `/invest` enquiries from `/funders` enquiries by adding `/invest` to the allowed sources in `partnership_enquiries`. That needs a small change to the 0002 validation trigger, and it would join 0013 as a separate, separately tested statement.

## Effort, order and gates

1. **Before anything is applied:**
    - record the community publishing decision (see the audit)
    - close B5 (a confirmed backup) and B9 (a tested Secretariat account)
2. **Part B first.** Code only, small. Merge, sync, check on production.
3. **Part A.** Write migration 0013 with its tests and pages. The owner applies 0013 after a backup. Ship with suggestions `closed`.
4. **Open suggestions** only after the Privacy Notice is approved and an Information Officer is appointed.

Estimated size: Part B is small (about half a day of work and review). Part A is medium (about two to three days, mostly tests and the editor view).

## Decisions needed before building

1. **The community publishing mode.** The instruction still reads "[CHOOSE ONE]".
2. **The seed list.** Are the eight terms above right? The brief may name different ones.
3. **Seed visibility.** Should seed terms be public as working references from day one, or start as drafts until an editor publishes each one?
4. **The optional `/invest` source change.**
5. **Who edits the Lexicon.** Editors only, as proposed, or a separate Lexicon role? A new role would widen the role model before the Board resolution (B13), so it is not recommended now.
