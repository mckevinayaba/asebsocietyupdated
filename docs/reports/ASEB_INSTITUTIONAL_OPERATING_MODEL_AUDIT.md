# ASEB Society: Institutional Operating Model Audit (Step 0)

The audit was supplied as a PDF on 30 November 2026 and was not in the repository. Its text is reproduced below exactly as extracted from the PDF, followed by the Claude Code verification.

## Audit text (as supplied)

```text
ASEB Society: Institutional Operating Model Audit
(Step 0)
Status: audit only. No application code, migration or setting was changed.
Date: 30 November 2026.
Repository: mckevinayaba/asebsocietyupdated, branch main at commit bff2991 (27 November
2026).
Scope: the Institutional Operating Model and Professional Practice Infrastructure brief, Step 0.

One page summary
What works
    main is the authoritative branch and the one Lovable is connected to. All seven feature
    branches are fully merged into it (none is ahead of main).
    The foundations are strong. There is one shared content model for the five knowledge
    products, consent and attribution enforced in the database, author_id never exposed,
    append-only revision history, a Secretariat audit log, and an automated moderation engine
    that only the service role can publish through.
    The baseline is green. npx vitest run passes 239 tests in 17 files, including the in-memory
    PostgreSQL security tests for visitors, members and Secretariat roles.
What is broken or contradictory
    Automated community publishing was switched on in commit bff2991 (Lovable). The same
    commit removed the AGENTS.md rule that kept publishing pre-moderated until the
    Community Guidelines, Contributor Terms and Privacy Notice were approved. Blockers B3
    (Privacy Notice), B4 (Terms) and B10 (Moderation Policy) are still open. The public Progress
    register (src/content/progress.ts) still says each contribution is reviewed by a moderator
    before it appears. The platform is now telling the public something that is no longer true.
    Circle preferences and Circle membership are the same database row. Saving preferences
    on /communities writes straight into circle_memberships through the sync_circle_interest
    trigger. The brief requires these to be different things.
What is risky
    Community text is sent to the OpenAI Moderation API, an external processor outside South
    Africa, while no Privacy Notice is published and no Information Officer is appointed.
    Backups are not confirmed (B5) and no restore has ever been tested.
    No governance, finance or Board role exists. Only secretariat_admin,
    secretariat_reviewer, editor and moderator exist, so the brief's governance records area
    has no safe permission model yet.
Top five next steps
  1. Decide on community publishing mode. Either set community_mode back to pre_moderated
     until B3, B4 and B10 close, or record the decision in docs/DECISION_REGISTER.md and correct
     progress.ts. Either way, fix the public contradiction.
  2. Close B5 (record the newest backup time) and B9 (provision and test one Secretariat
     account on production) before any new migration is applied.
  3. Phase 1a: the Lexicon inside the Playbook, plus restructuring the existing Funders page.
     Both are low risk and reuse what exists.
  4. Phase 1b: separate Circle interest from Circle membership and model the two pilot Circles.
     Do this only once a facilitator and backup facilitator are named for each.
  5. Hold the governance records area until the Board formally adopts the unified structure
     (B13). The role model depends on that resolution.

1. Repository, branch and synchronisation
      Item                                                             Finding
  Authoritative
                   main, connected to Lovable (AGENTS.md, CLAUDE.md)
  branch

                   alignment/founding-profile, cleanup/institutional-invariants,
                   governance/unified-structure, moderation/intelligent-publishing,
  Feature
  branches         quality/launch-readiness, transform/institutional-platform,
                   village/living-village. All are 0 commits ahead of main and can be deleted at the owner's
                   discretion

  Pull requests    #1 to #7, all merged. Latest: #7, automated moderation, merged 27 November 2026

  Last commit      bff2991 by the Lovable bot: "Apply community moderation update and switch on automatic checking"

                   The repository and Lovable agree as far as the repository can show. Marker migrations 0009 and 0012 record
  Lovable sync     that Lovable applied 0006 to 0008 and 0011. The production database itself was not inspected, because this
                   audit has no access to it

                   TanStack Start and Router, React, Tailwind 4, Supabase client on Lovable Cloud, Vitest, hand-written SQL
  Stack
                   migrations in drizzle/migrations/

                   Claude Code or another agent, then GitHub, then Lovable. Feature branch and pull request. No force push.
  Workflow rule
                   Migrations are applied by the owner after a verified backup


2. Existing database structures
Thirteen migrations (0000 to 0012), 26 tables.

          Area                                                   Tables and functions

  Intake (insert    membership_applications, registry_submissions, partnership_enquiries,
  only, pending)    insight_pitches, programme_interests

                    profiles (visibility public, community or private), public_profiles(),
  Members
                    circle_memberships
       Area                                                 Tables and functions

                  secretariat_roles (enum: secretariat_admin, secretariat_reviewer, editor, moderator),
                  secretariat_notes (append only), secretariat_audit_log,
  Secretariat
                  secretariat_list_accounts(), is_secretariat(), is_secretariat_admin(),
                  can_edit_content(), can_moderate()

                  content_items (kinds: post, article, voice, playbook_contribution, question, answer, research,
  Knowledge
                  opportunity), content_revisions, editorial_reviews, playbook_chapters,
  products
                  playbook_chapter_versions, voices_categories

                  reactions (appreciate, useful), bookmarks, follows, content_reports, blocks,
  Engagement
                  notifications (in-app only)

                  moderation_assessments (append only), moderation_appeals,
  Moderation      account_restrictions, platform_settings (community_mode),
                  moderation_record_decision() (service role only)

  Storage         Private community-media bucket, owner folders, media_is_public()

Important points for the brief
     content_items already carries visibility (public or community), attribution (name,
     initials, anonymous), consent_publish, consent_edit, evidence_class
     (practitioner_experience, founder_perspective, documented_case, research_evidence,
     observation, editorial) and a details JSON field. Much of what the brief asks for can extend
     this model rather than add parallel tables.
     There is no language column anywhere. That matters for section 16.
     There is no Circle table. Circles exist only as fixed keys in a CHECK constraint (five regions,
     four languages, six professional groups, seven framework conditions).
     The Evidence Library is not in the database. It is eight curated entries in
     src/content/evidence.ts.

3. Component by component
Legend: Functional = live and working. Incomplete = built but missing what the brief needs.
Placeholder = information page or intake only.

African Ecosystem Building Playbook
     Functional: 14 seeded chapters (playbook_chapters), versioned bodies
     (playbook_chapter_versions), member contributions (content_items kind
     playbook_contribution, always editorial review), public routes /playbook and
     /playbook/$slug.
     Gap: no Lexicon, glossary, terms or definitions of any kind.
     Reuse: the chapter and version pattern is the right template for Lexicon terms and their
     history. Member suggestions can reuse content_items so consent, attribution, revisions
     and editorial review come free.
     Must not break: chapters show as proposed or open, never as standards.
ASEB Circles
   Placeholder or incomplete: /communities is an information page with a preferences form
   (programme_interests, circle_preferences). Progress register: "Facilitated Circles and
   discussion: In development".
   Critical gap: sync_circle_interest() deletes and rewrites circle_memberships every time
   preferences are saved. An expression of interest therefore creates a membership row. There
   is no approval, facilitator, workspace, action item, review date, output or confidentiality
   control.
   Reuse: programme_interests stays the interest record. content_items with a new private
   visibility value could hold Circle discussion. Moderation and reporting can be reused.
   Must not break: existing saved preferences, and the /app display of Circle selections.

The Field and Ask the Village
   Functional: posts, articles, opportunities, questions and answers on the shared model.
   Immediate publication through the automated moderation engine (now on). Reactions
   appreciate and useful, bookmarks, follows, reports, blocks, appeals.
   Gap: no accepted answer, no "how I applied this" report, no referral into a structured
   challenge.
   Risk: the useful reaction must never be presented as evidence of application. The brief's
   distinction between helpful reactions, accepted answers, reported reuse, documented
   application and verified improvement needs five separate records, not one counter.

ASEB Voices
   Functional: nine editorial categories including Founders' Voices and The Uncomfortable
   Truth. Editorial review, consent and attribution are enforced. evidence_class already
   separates lived experience from research.
   Gap: no links to challenges, Field Lab studies, Circles or Playbook entries. No consent flag
   specific to reuse in another context.

ASEB Field Lab
   Placeholder: /field-lab is an information page with a research enquiry form
   (programme_interests, research_enquiry). Progress: "Field Lab projects: Subject to
   funding".
   Partial reuse: content_items kind research exists and keeps editorial review.
   Gap: no study record with question, method, period, limitations, conflicts of interest or
   review status.
   Constraint already in CLAUDE.md: never name, compare with or cite the closure of another
   organisation. The draft question "Why do ecosystem building initiatives end, and what
   happens to the knowledge they leave behind?" fits that rule only if it stays unnamed.
State of the Field
    Incomplete: routes exist and evidence can be submitted with method and coverage for
    editorial review. Nothing is published yet. The first continental report is "Subject to
    funding".
    Gap: no measurement framework, indicator dictionary, levels, baselines or contribution
    notes.

Evidence Library
    Functional as static content: eight entries in src/content/evidence.ts, rendered at
    /evidence.
    Gap: approved Field Lab studies cannot be "published through the Evidence Library"
    without a bridge between static content and database records. The simplest option is for
    /evidence to show both, with a clear source label.


Field Registry
    Functional: 180 archive records in src/content/registry.json, search, and a submission
    form (registry_submissions). Registry recognition is kept distinct from membership by
    rule. Not in scope for change.

ASEB Academy
    Placeholder: /learning is an information page with a learning interest form. Courses and
    credentials are "Subject to funding". Not in scope beyond linking learning resources from
    the Practice Improvement Cycle later.

ASEB Summit & Awards
    Functional as static content (src/content/summit.ts, /summit). Not in scope.

Funding and institutional support
    Incomplete: /funders ("Fund the builders. Multiply the founders.") and /invest exist, with
    an enquiry form that already stores to partnership_enquiries (source /funders, type
    partner_enquiries), private and insert only.
    Gap: no costed propositions and no structure around core funding, Secretariat, technology,
    commissioned research and the other routes. There is also no email notification to the
    Secretariat: the Progress register says enquiry acknowledgement emails are "Planned".
    Reuse: do not build a new enquiry mechanism. Add a funding category to the existing table
    and validation.
Country Partners and Ambassadors
   Functional: applications go to partnership_enquiries. Representation shows only when
   confirmed in src/content/institution.ts (Angola is confirmed). Not in scope.

Professional profiles and member dashboard
   Functional: /app (You) shows contributions, drafts, saved items, follows, application status,
   Circle preferences, profile visibility and account standing. Profiles carry headline,
   expertise and countries of operation.
   Gap: members cannot see where their knowledge has been reused or incorporated. There
   are no outstanding responsibilities and no notification preferences (notifications are in-app
   only).

Secretariat workspace
   Functional: /secretariat shows applications, accounts, intake, append-only notes, review
   stage changes, an audited CSV export of people, and an admin-only audit log. Access is
   enforced by RLS and is_secretariat(), not by the route.
   Gap: no workstreams, owners, backup owners, deliverables, risks, decisions or action
   registers. No governance records area. No Board, executive or finance roles. Editors and
   moderators are correctly excluded from membership records.
   Note: approval and decline of membership are deliberately not built, because the approval
   authority is not established. This must stay true.

Community moderation and reporting
   Functional and to be preserved exactly: migration 0011, src/lib/moderation/ (rules, media
   checks, OpenAI omni-moderation-latest, pipeline), the private checking state,
   moderation_record_decision() (service role only), the /editorial exceptions and account
   standing views, and appeals. Stories, Playbook contributions and research always keep
   editorial review. Protected by moderation-security.test.ts and moderation-
   engine.test.ts.
   Rule to keep: criticism of ASEB Society, governments, investors or institutions is never a
   violation.

4. Dependency map

 Privacy Notice + Information Officer (B3) ──┬─> any new form collecting personal data
                                              ├─> Circle applications, "how I applied
                                              └─> automated moderation (already live,
 Backup confirmed (B5) ──────────────────────> every new migration
 Secretariat account tested (B9) ────────────> every new staff workflow
 Board adopts unified governance (B13) ──────> governance roles and records area

 Playbook (exists) ──> Lexicon ──> Measurement dictionary uses Lexicon terms
 Circle model (new) ─┬─> Circle workspace (private visibility on content_items)
                     └─> Practice Improvement Cycle (links Circles, Field, Ask, Field
  Field Lab studies (new) ──> Evidence Library bridge ──> State of the Field
  Accepted answers + application reports ──> pilot metric "documented applications"
  Visibility inheritance rule ──> every linked record in Phase 2
  Knowledge export ──> Knowledge Continuity Policy (approved first)


5. Proposed implementation sequence
The year-round team is two people. Each step should be small enough to review, test and
operate.

                                                                                             Depends
  Step       Work                   Reuses                    New structures    Complexity
                                                                                               on
         Resolve
         moderation
         mode              platform_settings,                                                Founder
  0                                                 None                        Small
         contradiction,    progress.ts                                                       decision
         close B5 and
         B9

         Lexicon inside
         the Playbook:
         public A to Z,
         search,                                    lexicon_terms,
         versions,
                           Playbook pattern,        lexicon_term_versions,
         review dates,
  1a                       content_items for        new content kind            Medium       Step 0
         member
                           suggestions              lexicon_suggestion
         suggestions, 8
         seed terms                                 (editorial review)
         marked as
         working
         references

         Funders page
         restructured
         into funding
         propositions
         with
         "investment
                           partnership_enquiries,
  1a     requirements                               One new enquiry category    Small        Step 0
                           Funders.tsx
         are being
         developed"
         wording.
         Enquiry kept
         on the existing
         table
                                                                                             Depends
Step        Work                      Reuses                New structures      Complexity
                                                                                               on
       Circles:
       separate
       interest from
       membership,
       model the two
                                                    circles,
       pilot Circles as                                                                      B3,
                                                    circle_applications,
1b     not yet            programme_interests                                   Large        named
                                                    change to
       operational,                                                                          facilitators
       applications                                 sync_circle_interest
       with "what I
       hope to learn
       and can
       contribute"

       Secretariat
       responsibility
       tracker:
       workstreams,
                                                    secretariat_workstreams,
1c     owners,            /secretariat, audit log                               Medium       B9
       backup                                       secretariat_actions
       owners, risks,
       decisions,
       actions

       Governance
       records area
       with distinct                                New roles,
1c     roles and          Role enum                 governance_records (links   Large        B13
       secure links to                              and versions only)
       an external
       repository

       Accepted
       answers and
2      optional "how      content_items, details    knowledge_applications      Medium       B3
       I applied this"
       reports

       Field Lab
       study records
2      and the first      kind research             field_lab_studies           Medium       1a
       open research
       question
                                                                                                    Depends
Step       Work                       Reuses                         New structures   Complexity
                                                                                                      on
       Measurement
       framework:
       four levels
       and a
       hypothetical
       worked
                                                                                      Small, then
2      example as a     State of the Field                indicators (later)                        1a
                                                                                      Medium
       published
       page first,
       indicator
       dictionary in
       the database
       later

       Practice
                        Field, Ask, Circles, Field Lab,   practice_challenges,                      1b, 2 Field
2      Improvement                                                                    Large
                        Playbook                          practice_challenge_links                  Lab
       Cycle

       Voices links
       and                                                                            Small to
2                       Existing                          Link rows only                            Cycle
       dashboard                                                                      Medium
       improvements

       Public
       knowledge
       export
       (Playbook,
       Lexicon,
       published
       content) in
                                                                                                    Policy
3      JSON, CSV        Audit log                         Export functions            Medium
                                                                                                    approval
       and
       Markdown,
       plus an
       audited
       confidential
       export for
       admins

       Pilot metrics
       dashboard
       with
       definitions,                                       pilot_metrics,
3                       progress.ts approach                                          Medium        1b, 2
       actual versus                                      pilot_metric_evidence
       target,
       missing
       baselines

       language
       column on
       content and
3      Lexicon          Existing                          Columns                     Small         None
       (prepare only,
       no translation
       screens)
                                                                                                                                 Depends
  Step           Work                        Reuses                             New structures                  Complexity
                                                                                                                                   on
             Draft
             Knowledge
             Continuity
  3          Policy and          docs/legal/ drafts                   Documents only                            Small            None
             Contribution
             Integrity
             Statement

Recommendation: approve Step 0 and Phase 1a together. Treat 1b and 1c as separate approvals.

6. External services and costs
No new paid service is needed for Phase 1a. Costs to check before later phases:

             Need                            Current state                                    Cost question

                                                                         Check OpenAI's current pricing and data terms. Needs
  Automated moderation            OpenAI Moderation API, server key
                                                                         Privacy Notice disclosure as cross-border processing

                                  None. In-app notifications only.       A transactional email service needs approval and may
  Secretariat email alerts for
                                  Auth emails are sent by Lovable        cost money. Until then, enquiries appear only in
  enquiries and applications
                                  Cloud                                  /secretariat
  Backups and restore                                                    Depends on the Lovable Cloud plan. A restore test may
                                  Not confirmed (B5)
  testing                                                                need a separate project or point-in-time recovery

                                  Private community-media
  Storage                                                                Circle documents would increase storage. Limits apply
                                  bucket, 5 MB images


7. Security considerations
      Visibility inheritance is the hardest problem. A public challenge record must never reveal
      the title, summary, author or existence of a private Circle discussion or a community-only
      post it links to. Enforce it in RLS and in SECURITY DEFINER functions, not in the interface.
      A new private visibility value (circle) on content_items must be excluded from
      content_is_live public reads, search, sitemap, Open Graph metadata, feeds, notifications
      to non-members and exports. Add tests for each.
      New roles must not widen is_secretariat(). Governance access must not be granted to
      editors or moderators. Use separate parameterless check functions like the existing ones.
      Lexicon and Field Lab publishing must keep editorial review. They must never be added to
      is_community_kind, so the moderation engine cannot publish them.
      author_id stays unreadable. Attribution on Lexicon contributions must go through
      content_authors().
      No ordinary admin may export everything. Confidential exports need a dedicated role and
      an audit entry written before the download starts, matching the existing people export.
      Every new public form must collect only what is needed and stay inactive until the Privacy
      Notice is published.
    Test direct API access with the anon and authenticated keys, not only the screens, using
    src/test/database-security.test.ts.

8. Migration approach
    Next migration number: 0013. Hand-written SQL in drizzle/migrations/, registered in
    meta/_journal.json.
    Additive only: no row updated, deleted or reseeded, except the deliberate
    sync_circle_interest change in 1b, which must keep existing rows and convert them to
    interest records, not memberships.
    Each migration ships with database security tests and a rollback note.
    The owner applies it to Lovable Cloud after a verified backup. A GitHub push is not a
    Lovable sync, and a preview is not a production release.

9. Existing functionality that must not break
The moderation pipeline and its tests. Immediate publication for ordinary community kinds
when automated. Editorial review for stories, Playbook and research. Insert-only intake tables.
Owner-only profile RLS and public_profiles() visibility. The audited people export. The
Secretariat route guard plus RLS. Registry search. Narrative, governance and photography tests
(institutional-narrative, governance, photography). The single navigation source in
src/content/navigation.ts. Copy style rules (British spelling, no em dashes or semicolons in
prose).

10. Gaps between the platform and the institutional proposition
 1. The platform can publish knowledge but cannot yet show whether anyone used it.
 2. Circles are a mailing preference, not a working group.
 3. There is no shared vocabulary on the platform, so the measurement framework has
    nothing to anchor to.
 4. The funding case is narrative, not costed, and enquiries do not reach anyone by email.
 5. Institutional continuity rests on one founder: there is no backup owner field anywhere, no
    tested backup and no knowledge export.
 6. The public Progress register is now out of date on moderation, which weakens the
    platform's own honesty principle.

Evidence
    git log, git rev-list and gh pr list on 30 November 2026.
    Migrations 0000 to 0012 read in full or by section.
    npx vitest run: 17 files, 239 tests passed.
    Files reviewed: CLAUDE.md, AGENTS.md, docs/reports/ASEB_LAUNCH_BLOCKERS_REGISTER.md,
    src/content/progress.ts, src/pages/ProgrammePage.tsx,
src/pages/institution/Funders.tsx, src/pages/Secretariat.tsx, src/pages/You.tsx,
src/pages/village/*, src/lib/moderation/provider.ts.
Not inspected: the production database, Lovable Cloud settings, secrets, and the live
deployment configuration.
```

## Claude Code verification

Checked on 30 November 2026 against `origin/main` at `bff2991`, on branch `plan/phase-1a-verification`. No code, migration or setting was changed. The production database and Lovable settings were not inspected. A read-only request for the live publishing mode was refused by this session's permissions, so the live mode remains unverified. The brief itself is not in the repository or in the files supplied, so this verification checks the audit against the code, not against the brief.

### Confirmed

| Claim | Evidence |
| --- | --- |
| (a) `bff2991` removed the `AGENTS.md` rule | The commit replaces "Community publishing stays pre-moderated until the Society approves its community guidelines, contributor terms and privacy notice" with "Community publishing mode is chosen by the Society owner…" |
| (a) `progress.ts` contradicts automated publishing | `src/content/progress.ts` lines 31 and 34 say each Field contribution "is reviewed by a moderator before it appears" and that questions and answers are reviewed "until automated publishing is approved". Line 36 lists automated publishing as "Subject to institutional approval" |
| (b) Interest and membership are the same row | `sync_circle_interest()` (migration 0005, lines 54 to 64) runs after every `programme_interests` insert from `/communities`. It deletes every `circle_memberships` row for that person and inserts one row per selected region, language and group |
| (c) Missing structures | No Lexicon or glossary, no `circles` table, no Field Lab study record, no indicator or measurement table, no accepted-answer field (the only "accepted" match is `profiles.guidelines_accepted_at`), and no Board, finance or governance role. `secretariat_role` holds only `secretariat_admin`, `secretariat_reviewer`, `editor` and `moderator` |
| Baseline | 13 migrations (0000 to 0012), 26 tables, 239 tests in 17 files passing, 8 Evidence Library entries, 180 Registry records, PRs #1 to #7 merged, all seven feature branches 0 commits ahead of `main` |
| Funding pages | `/funders` carries "Fund the builders. Multiply the founders." Both `/funders` and `/invest` submit to `partnership_enquiries` with source `/funders` and type `partner_enquiries` |

### Corrected

- **(a) The switch to automated mode is not in the code.** `bff2991` contains no statement that sets `community_mode`. Its database change is `0012_apply_pending_0011.sql`, a marker whose only statement is `SELECT 1`. Migration 0011 can only ever set the mode to `pre_moderated`. The commit message says automatic checking was switched on, so the change was most likely made in the production database or Lovable settings, outside the repository. That means:
    - It may not have gone through `/editorial` Settings, which refuses the switch without `OPENAI_API_KEY` and writes an audit log entry.
    - Whether production is actually in automated mode can only be confirmed in `/editorial` Settings or the database.
    - The contradiction in `progress.ts` is real if, and only if, the mode is automated.
- **(b) It is broader than the trigger.** `src/lib/member.functions.ts` (lines 39 and 40), with the "Join own circles" and "Leave own circles" policies (migration 0001), lets any signed-in person add or remove their own `circle_memberships` rows directly from `/app`. There is no approval, and no facilitator or Circle record. Separating interest from membership must close this direct path as well as change the trigger.

### Missed by the audit

1. **Silent failure risk.** If automated mode is on in production without `OPENAI_API_KEY` configured, every post, article, question, answer and opportunity stays private in `checking` (`src/lib/moderation/pipeline.ts` and `provider.ts`). Authors see "Saved privately. Not published yet". To check, look at "Being checked now" under `/editorial`, then Community exceptions.
2. **Unsupported funder claims are live.** `funderNeeds` and `waysToFund` in `src/content/institution.ts` (lines 207 to 224) appear on `/funders` under the heading "What a results framework needs, the field already has." They name things that do not exist on the platform:
    - a Common Reporting Framework
    - an Ecosystem Stage Diagnostic
    - a Programme Register
    - annual condition briefs
    - Regional Representatives
   This breaks the rule that planned work is never presented as delivered. Phase 1a should correct it, not only restructure the page.
3. **Funding enquiries cannot be told apart.** `/funders` and `/invest` both store `source_page = '/funders'`, so the Secretariat cannot tell which page an enquiry came from.
4. **Summit sponsorship is mixed into institutional funding.** "Summit and Awards" is listed as one of the six ways to fund on `/funders`, although `/invest` and the founding profile separate institutional funding from Summit sponsorship.
5. **The 2025 Ethiopian mobilisation** is described correctly on the platform as an expression of interest. No correction is needed, but the Phase 1b Circle work must not turn it into representation.

### Agreed with, with no change

The dependency map, the security considerations (especially that Lexicon and Field Lab kinds must never be added to `is_community_kind`), the next migration number 0013, and the recommendation to approve 1b and 1c separately.

### Decision still needed

The community publishing decision in the instruction still reads "[CHOOSE ONE]". Nothing has been changed until the Founder chooses between:

- returning to `pre_moderated` and keeping `progress.ts` as it is, or
- keeping `automated`, recording that in `docs/DECISION_REGISTER.md`, and correcting `progress.ts`, the Community Guidelines and the launch blockers register.
