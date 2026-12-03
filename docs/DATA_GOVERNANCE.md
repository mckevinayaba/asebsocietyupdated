# Data governance

## Production records that must be preserved

`public.membership_applications`, `public.profiles`, `public.circle_memberships`, `public.partnership_enquiries`, `public.programme_interests`, `public.insight_pitches`, `public.registry_submissions`, `auth.users` and storage assets. Never delete, truncate, reseed or overwrite them, and never replace real records with demonstration data. Demonstration data exists only in `src/dev/` and is removed from production builds.

## Access model (migration 0006, prepared, not applied)

| Who | Can | Cannot |
| --- | --- | --- |
| Visitor | Submit intake forms | Read any intake row |
| Signed-in member | Read and edit own profile and Circles, read own applications by verified email | Read anyone else's data, call Secretariat functions |
| `secretariat_reviewer` | Read all intake, reconcile accounts, change review stage, add notes, export | Change approval status, contact details, delete rows, read the audit log, grant roles |
| `secretariat_admin` | Everything a reviewer can, plus read the audit log | Change approval status, grant roles through the API |

Enforcement is in the database. `is_secretariat()` and `is_secretariat_admin()` take no parameters, so nobody can probe another account. A role held by an account with an unverified email is ignored. The `/secretariat` route guard and server role check only shape the interface.

Approval and decline decisions are deliberately absent. They need an approved authorisation model first.

## Applying migration 0006

1. Take and verify a backup of the Lovable Cloud database.
2. Apply `drizzle/migrations/0006_secretariat_access_and_security_hardening.sql` through Lovable's migration flow or SQL editor.
3. Confirm with `npm test` locally that the security suite still passes against the same SQL.
4. Provision the first administrator in the SQL editor, as the database owner. Replace the email with the Founder's verified account email:

```sql
insert into public.secretariat_roles (user_id, role, granted_note)
select id, 'secretariat_admin', 'Initial provisioning: Founder and CEO'
from auth.users
where lower(email) = lower('founder-email@example.org') and email_confirmed_at is not null;
```

5. Sign in and open `/secretariat`. It should list real names. If it says "not switched on", the migration is not applied. If it says the account holds no role, the provisioning query matched no verified account.

## Rollback for 0006

The migration is additive. To roll back without touching intake data:

```sql
drop trigger if exists audit_review_stage on public.membership_applications;
drop trigger if exists audit_secretariat_note on public.secretariat_notes;
drop function if exists public.audit_review_stage();
drop function if exists public.audit_secretariat_note();
drop policy if exists "Secretariat updates review stage" on public.membership_applications;
drop policy if exists "Secretariat reads applications" on public.membership_applications;
drop policy if exists "Secretariat reads profiles" on public.profiles;
drop policy if exists "Secretariat reads circle selections" on public.circle_memberships;
drop policy if exists "Secretariat reads programme interest" on public.programme_interests;
drop policy if exists "Secretariat reads partnership enquiries" on public.partnership_enquiries;
drop policy if exists "Secretariat reads editorial pitches" on public.insight_pitches;
drop policy if exists "Secretariat reads registry submissions" on public.registry_submissions;
revoke select on public.partnership_enquiries, public.insight_pitches, public.registry_submissions from authenticated;
revoke update (review_stage) on public.membership_applications from authenticated;
drop function if exists public.secretariat_list_accounts();
drop table if exists public.secretariat_audit_log;
drop table if exists public.secretariat_notes;
drop function if exists public.is_secretariat_admin();
drop function if exists public.is_secretariat();
drop table if exists public.secretariat_roles;
drop type if exists public.secretariat_role;
-- Keeping review_stage is harmless. Drop it only if required:
-- alter table public.membership_applications drop column review_stage;
```

Dropping the notes and audit tables deletes their rows, so export them first if they hold anything.

## Security findings

| Item | Finding | Action |
| --- | --- | --- |
| `create_member_profile()` | SECURITY DEFINER trigger function with default EXECUTE for PUBLIC | Revoked. Triggers do not check EXECUTE, so sign up still creates profiles (tested) |
| `is_verified_application_owner(text)` | SECURITY DEFINER, needed by the applicant read policy, only compares against the caller's own verified email | Kept for authenticated, revoked from anon |
| Supabase default privileges | New tables may grant full rights to API roles | Every new table revokes first, then grants the minimum. Applications get column-only UPDATE |
| Member app applications | Would show all applications to Secretariat users once read access exists | Scoped to the caller's own email |
| `.env` in git | Holds only publishable keys and URLs, no service secrets | No change. Never commit service keys |

## Privacy

Applicant names, emails, phone numbers and professional details are never exposed through public endpoints. Exports are recorded in the audit log before the file is produced. Consider South Africa's POPIA obligations and other regimes as the Society expands. Technical controls alone do not make the Society legally compliant, and nothing on the platform claims they do.

## Notifications

There is no email delivery today. Forms show an honest on-screen confirmation with the time, and say that no email receipt is sent. A future notification table must record intent separately from confirmed delivery.

## The Living Village (migrations 0007 and 0008, prepared, not applied)

Apply in order, after 0006 and after a verified backup: `0007_living_village_shared_content.sql`, then `0008_community_media_storage.sql`. Then run `npm test`. The community security suite applies the same SQL and checks 29 rules.

### What changes for existing data

- `profiles` gains public-facing fields. Every existing profile starts **private**, so nobody becomes visible until they choose to.
- `is_secretariat()` is narrowed to administrators and reviewers, so the new editor and moderator roles never see membership records.
- The audit log accepts four new actions. No existing row is changed or removed.

### Editorial roles

| Role | Can | Cannot |
| --- | --- | --- |
| `moderator` | Publish, decline and hide posts, questions and answers. Resolve reports. Add notes | Make editorial decisions on stories, Playbook contributions, research or opportunities. See membership records |
| `editor` | Everything a moderator can, plus publish, schedule, feature and decline all kinds. Manage chapters, versions and Voices categories | See membership records. Change community mode |
| `secretariat_admin` | Everything above, plus open or close community publishing | Grant roles through the API |

Provision roles in the SQL editor, as the database owner, for verified accounts only:

```sql
insert into public.secretariat_roles (user_id, role, granted_note)
select id, 'editor', 'ASEB Voices and Playbook editor'
from auth.users
where lower(email) = lower('editor-email@example.org') and email_confirmed_at is not null;
```

### Enquiry origin (migration 0013, prepared, not applied)

Adds `/invest` as a source for `partnership_enquiries` and an `origin_recorded` flag. Rows that existed before 0013 keep their data and read `origin_recorded = false`, because /invest and /funders both stored '/funders' until then. Their origin is never reassigned. New rows always record their origin. No new personal data is collected. Rollback is in the migration file and never deletes enquiries.

### The Village Brief (migration 0015, prepared, not applied)

Additive only. It adds the editorial content kind `brief_issue`, the `village_brief_subscriptions` gate (closed) with a private `village_brief_gate_owner` table, the consent record `newsletter_consents`, the `village_brief_checks` record of monthly withdrawal checks, and the `village_brief_changed` audit action.

The consent record holds only the email address, the consent wording version, the time, the page it came from, beehiiv's answer and any withdrawal. It has no link to accounts, profiles, applications, nominations or the Field Registry. Nothing writes to it except `village_brief_record_consent()`, which only the server's subscribe function can call and which refuses while the gate is closed. Only Secretariat administrators can read it, and nobody can edit or delete it through the API. Only the designated gate owner, the Founder, can open the gate. The email address is sent to beehiiv, a processor in the United States, only after consent is recorded.

Rollback disables rather than deletes: close the gate and return issues to draft. Dropping the consent record needs a backup, an export, a restore test and separate approval. See `docs/operations/VILLAGE_BRIEF_OPERATIONS.md`.

### Village Brief subscription modes (migration 0016, prepared, not applied)

Additive. The gate now holds a mode: closed, embedded, hosted or native. Only the Founder can choose any mode but closed. In embedded and hosted modes beehiiv collects the address and the consent directly, beehiiv's script is loaded only on `/newsletter` and only while the mode is embedded, and the Society stores no subscriber data. `village_brief_record_consent()` now refuses unless the mode is native. beehiiv's advanced attribution script is off. Rollback: set the mode to closed.

### The Village Brief sent by the Society (migration 0019, prepared, not applied)

Additive. In native mode the Society keeps its own subscriber list on the platform and sends the confirmation email and every issue through its own Amazon SES account in the Africa (Cape Town) region. Only the recipient's address and the email itself go to Amazon, never account, profile or membership data. Nothing is tracked: no open pixels and no click redirects.

Each consent record gains `confirmed_at`, `suppressed_at` and `suppressed_reason`. A reader confirms through a signed link that works for seven days. Unsubscribing withdraws every record for that address, works whether the gate is open or closed, and deletes nothing. Every issue carries a one-click unsubscribe link and the List-Unsubscribe headers. Amazon reports permanent bounces and complaints to `/api/brief/ses-events`, which suppresses the address, and a complaint also counts as unsubscribing. Confirming, unsubscribing, suppressing and delivering are server only.

`village_brief_sends` records each issue sent, once ever, and `village_brief_deliveries` records each delivery so an interrupted send resumes where it stopped. Only Secretariat administrators start a send, only for a published issue, and see counts, never addresses. Deliveries are readable by the service role alone.

The Society's own form stays closed until the Founder approves Privacy Notice version 1.1, which describes Amazon SES, and `briefChannels.nativeNoticeApproved` is set in a reviewed pull request. Issues cannot be sent until the Society's postal address is set in `briefSender`. Rollback: set the mode to closed. Setup steps are in `docs/operations/ASEB_VILLAGE_BRIEF_SES_SETUP.md`.

### The Lexicon (migration 0014, prepared, not applied)

Additive only. It creates `lexicon_concepts`, `lexicon_terms`, `lexicon_term_versions` and `lexicon_term_chapters`, adds the `lexicon_suggestion` content kind, the `lexicon_suggestions` setting (closed) and the `lexicon_changed` audit action, and seeds 14 draft terms. Visitors and members have no direct access to the tables. Editors read them under row level security and change them only through `lexicon_*` functions that check `can_edit_content()`. The public reads published versions through `lexicon_public_terms()`, `lexicon_public_history()` and `lexicon_public_credits()`, which never return editor identifiers, editorial notes, private suggestion references or drafts.

No personal data is collected while the suggestion gate is closed. Opening it collects contribution text and the contributor's attribution choice under the existing contribution model, and requires the approved Privacy Notice and an appointed Information Officer first.

Rollback disables rather than deletes: close the gate, return published terms to draft, and revert the application change. Dropping the tables requires a backup, an export, a restore test and separate approval.

### Community moderation (migration 0011, prepared, not applied)

Apply after a verified backup, then run `npm test`. It converts an 'open' community mode to 'pre_moderated', adds the 'checking' and 'restricted' states, and adds `moderation_assessments` (append only), `moderation_appeals` and `account_restrictions`. It does not publish, delete or rewrite any contribution. Items already waiting as 'submitted' stay with moderators.

Automated assessments send only a contribution's own text and photographs to the OpenAI Moderation API, from the server. The `OPENAI_API_KEY` server secret must be added in Lovable Cloud and must never appear in client code. Suggested retention for assessment records: 24 months, subject to approval.

### Community publishing

It starts pre-moderated. Open it from `/editorial` (Community settings) only after the Society approves community guidelines, contributor terms, a withdrawal procedure and a privacy notice. Those documents are not drafted as approved policy in this repository. `/community-guidelines` is a working summary and says so.

### Intellectual property and consent

Contributors keep ownership of their work. Each submission records permission to publish and, separately, permission for light edits. Withdrawal archives the item, which takes it off the platform. Approved contributor terms are still required, and nothing here claims legal compliance.

### Rollback for 0008 and 0007 (tested)

Export community content first, because these statements delete it. The bucket is removed only if it is empty. Delete its objects through the storage interface first if needed.

```sql
-- Rollback for 0008 then 0007. Export community content first: these statements delete it.
DROP POLICY IF EXISTS "Read community media" ON storage.objects;
DROP POLICY IF EXISTS "Remove own community media" ON storage.objects;
DROP POLICY IF EXISTS "Upload own community media" ON storage.objects;
DROP FUNCTION IF EXISTS public.media_is_public(text);
DELETE FROM storage.buckets WHERE id = 'community-media' AND NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'community-media');

DROP POLICY IF EXISTS "Staff write own audit entries" ON public.secretariat_audit_log;
CREATE POLICY "Secretariat writes own audit entries" ON public.secretariat_audit_log FOR INSERT TO authenticated WITH CHECK (public.is_secretariat() AND actor_id = auth.uid());
DELETE FROM public.secretariat_audit_log WHERE action IN ('editorial_decision', 'report_resolved', 'setting_changed', 'chapter_changed');
ALTER TABLE public.secretariat_audit_log DROP CONSTRAINT secretariat_audit_log_action_check;
ALTER TABLE public.secretariat_audit_log ADD CONSTRAINT secretariat_audit_log_action_check CHECK (action IN ('note_added', 'review_stage_changed', 'records_exported'));

DROP TABLE IF EXISTS public.notifications, public.blocks, public.content_reports, public.follows, public.bookmarks, public.reactions, public.editorial_reviews, public.content_revisions CASCADE;
DROP TABLE IF EXISTS public.content_items CASCADE;
DROP TABLE IF EXISTS public.playbook_chapter_versions, public.playbook_chapters, public.voices_categories, public.platform_settings CASCADE;
DROP FUNCTION IF EXISTS public.enforce_content_lifecycle(), public.record_content_revision(), public.notify_on_content(), public.notify_on_review(), public.notify_on_follow(), public.audit_editorial_review() CASCADE;
DROP FUNCTION IF EXISTS public.content_authors(uuid[]), public.content_engagement(uuid[]), public.content_submitters(uuid[]), public.my_content(), public.profile_content(uuid, int), public.is_live_content(uuid), public.is_content_author(uuid), public.my_editorial_messages(), public.follower_count(uuid), public.public_profiles(uuid[], text, int), public.community_mode() CASCADE;
DROP FUNCTION IF EXISTS public.can_edit_content(), public.can_moderate(), public.is_verified_user(), public.has_staff_role(text[]) CASCADE;
ALTER TABLE public.profiles DROP COLUMN IF EXISTS headline, DROP COLUMN IF EXISTS countries_of_operation, DROP COLUMN IF EXISTS expertise, DROP COLUMN IF EXISTS participation_paths, DROP COLUMN IF EXISTS links, DROP COLUMN IF EXISTS visibility, DROP COLUMN IF EXISTS home_preference, DROP COLUMN IF EXISTS guidelines_accepted_at, DROP COLUMN IF EXISTS onboarded_at;
-- Remove editor and moderator role rows. The enum values themselves stay: PostgreSQL cannot drop
-- enum values, and unused values are harmless.
DELETE FROM public.secretariat_roles WHERE role::text IN ('editor', 'moderator');
CREATE OR REPLACE FUNCTION public.is_secretariat() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.secretariat_roles r JOIN auth.users u ON u.id = r.user_id WHERE r.user_id = auth.uid() AND u.email_confirmed_at IS NOT NULL);
$$;
```
