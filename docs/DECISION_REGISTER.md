# Decision register

## Approved by the institution (directive of November 2026)

| Decision | Implemented |
| --- | --- |
| Four pillars: Summit & Awards, Circles (not "Commons"), Academy, Field Lab | Yes |
| Positioning "Stronger ecosystems. Stronger economies." with "Invest in Our Mission" as primary action | Yes |
| Movement to institution narrative and historical statistics moved off the home page into Our Story | Yes |
| Remove Ecosystem Tax framing from public content | Yes |
| Continental expansion through Country Partners and Ambassadors | Content and intake yes, appointment records prepared next |
| Mayotte 2027 announced, no unconfirmed details | Yes |
| Mobile first application shell with five bottom destinations | Yes |
| No membership fees without approval | Yes, none exist |

| One governing Board over the whole institution. Summit & Awards is the flagship programme, not a separately governed institution. Summit and Awards Advisory Board and the three layer model removed from public presentation. Independent Awards Jury selects recipients. Advisory Council placeholder removed (governance directive, November 2026) | Yes, on the platform. Formal adoption by Board resolution pending. See docs/GOVERNANCE.md |

| Founding Organisational Profile 2026/2027 reconciled with the platform: field development proposition, three levels of intervention, corrected chronology, Summit and Society cycle, funding distinct from sponsorship, narrative independence from other organisations (November 2026) | Yes, on branch alignment/founding-profile. See docs/reports/ASEB_SOCIETY_PROFILE_PLATFORM_ALIGNMENT.md |

## Founder & Chief Executive Officer decisions, 30 November 2026

| Decision | Status |
| --- | --- |
| Automated moderation is the permanent product direction for The Field and ordinary community contributions (updates, articles, questions, answers, opportunities). Ordinary professional posts should not need permanent manual approval. The moderation engine, its security architecture, reporting, appeals and account restrictions are preserved | Direction decided. **This is a product decision, not legal or privacy approval** |
| Production operation of automated moderation must meet privacy requirements and approved policies. Conditions outstanding: Privacy Notice approved and published (B3), Contributor Terms (B4), Community Guidelines and the Moderation Policy (B10) approved, an Information Officer appointed and registered, a cross-border basis for sending contribution content to OpenAI confirmed, and the retention period for moderation records approved | Open. Until they close, the Founder decides whether automated processing continues or the interim configuration in `docs/operations/COMMUNITY_PUBLISHING_CHECKS.md` is applied |
| The live mode is not verified from the repository. `bff2991` contains no statement that sets it | The owner verifies it with the steps in `docs/operations/COMMUNITY_PUBLISHING_CHECKS.md` |
| The public Progress register describes the mode actually in force, read from `community_mode`, never a hard-coded claim | Implemented on branch `phase1a/publishing-status` |
| Phase 1a authorised for development: the Funders page and enquiry origin, then the Lexicon inside the Playbook with 14 draft foundational terms. No seed publication, no public suggestions and no production change without approval | In development |
| A Circle preference is an expression of interest, not approved Circle membership. Correction deferred to Phase 1b, with no records deleted | Plan in `docs/reports/ASEB_CIRCLES_PHASE_1B_CORRECTION_PLAN.md` |
| Lexicon editing reuses the editor role. No separate Lexicon role in Phase 1a | Decided |
| The 14 foundational terms are created as drafts (migration 0014) and published collectively later through the editorial Lexicon view | Drafts prepared. Publication awaits the Founder's review of `docs/lexicon/FOUNDATIONAL_TERMS.md` |
| Open licence for published Lexicon definitions (proposed: Creative Commons Attribution 4.0) | Prepared, **not applied**. Requires approval |
| Lexicon suggestions are built and tested behind a database gate that stays closed in production | Gate closed by default. Opening requires the Privacy Notice and an Information Officer |
| Migration numbering: 0013 is the enquiry origin (Part B), so the Lexicon is 0014 | Verified against the journal |

## Measurement approach, approved 2 December 2026

| Decision | Status |
| --- | --- |
| The Founder & Chief Executive Officer approved the Society's measurement approach: three rules (activity reported as activity, change reported as a contribution, categories never merged) and four levels (the practitioner, the institution, the ecosystem, the field and the profession), each with what is measured now, what comes later and what is never claimed | Published at /state-of-the-field/how-we-measure (`src/content/measurement.ts`) |
| The Society applies the institution level to itself first, through a first annual account of its own results and institutional health | Planned, listed in the progress register |
| No new continental index. No certification, accreditation or rankings built on self reported data. No count of ecosystem builders in Africa | Enforced by `src/test/measurement.test.ts` |
| The evidence behind the approach is an internal research report. Public copy restates it in the Society's own words, with no outside names and no unverified figures | Decided |

## The Village Brief, approved 1 December 2026

| Decision | Status |
| --- | --- |
| The Village Brief plan, with a `/newsletter` page and archive, the Society's own subscribe form sending to beehiiv, inline invitations and a consent record separate from members | Approved. Built behind a closed gate (migration 0015) |
| Weekly (changed from fortnightly by the Founder on 1 December 2026, consent wording version draft-2026-12.2). Double opt in on. Each issue written in beehiiv and published again on the platform | Approved |
| Only the Founder can open subscriptions. Sally handles consent, objection, access and deletion requests. A monthly manual check sets `withdrawn_at` | Approved |
| beehiiv Free plan includes API access. Webhooks and branding removal are Pro only, so emails carry beehiiv branding | Confirmed by the Founder from beehiiv's pricing page |
| beehiiv's embedded form is the initial subscription method, because API access awaits Stripe Identity verification. Modes: closed, embedded, hosted and native, chosen by the Founder only (migration 0016). Advanced attribution is prepared and off | Built. Activation requires the Founder's explicit authorisation |
| The Founder authorised opening subscriptions on 1 December 2026, with the Village Brief Privacy Notice at /newsletter/privacy (version 1.0), before an Information Officer is appointed | Authorised by the Founder. The notice was drafted in this session and should be reviewed by a qualified adviser. Appointing and registering an Information Officer remains outstanding |
| Subscriptions stay closed until the Privacy Notice is approved and an Information Officer is appointed | Superseded by the Founder's authorisation above | Approved. Consent wording, the Privacy Notice section, the beehiiv operator terms and the retention period remain open |

## Decisions taken in implementation, open for review

| Decision | Reason |
| --- | --- |
| Mandates show a plain language "where it stands" line | The November directive requires operational status. This replaces the earlier rule against readiness wording. Status is words with a dot, never a badge |
| Summit & Awards listed first | Follows the owner's earlier ordering instruction |
| Kept Newsreader and Hanken Grotesk | They already meet the editorial, interface and multilingual needs |
| Home opening photograph: the ASEB community gathering | Authentic, strong depth and crops well to portrait |
| AfDB labour statistic not published | The source could not be reached to verify wording, as the directive requires |
| Leadership cumulative figures shown only in Our Story, labelled as pending reconciliation | They are not yet independently verified |
| Secretariat roles provisioned only by the database owner | Prevents any self elevation path |
| No approve or decline controls | No authorisation model is approved yet |
| Saved items stored on device | A database table is not approved or applied yet |
| Development-only Secretariat preview with demonstration data | Allows design review without exposing real records |

## Approved by the institution (Living Village directive)

| Decision | Implemented |
| --- | --- |
| Tagline "It Takes a Village." and title "Founder & Chief Executive Officer" | Yes |
| Exactly five knowledge products, not pillars | Yes |
| ASEB Voices as the only storytelling brand, Founders' Voices as a category | Yes, with redirects from old addresses |
| "What is happening in your ecosystem?" prominent on desktop and mobile | Yes |
| Five unchanged bottom destinations | Yes |
| No fabricated engagement, no opaque algorithms | Yes, enforced in the database |

## Living Village decisions taken in implementation, open for review

| Decision | Reason |
| --- | --- |
| The Field lives at `/the-field` | `/field` already serves Roles in the Field, and its URLs are preserved |
| One `content_items` table with a `kind` | Avoids five duplicate systems and lets content move between products |
| Community publishing pre-moderated by default | Guidelines and contributor terms are not yet approved |
| `author_id` hidden from all API readers | Prevents unmasking of work published without a name |
| Editors and moderators cannot see membership records | Least privilege |
| Videos as YouTube or Vimeo links only | Avoids paid video hosting |
| Branded preview images per product, not per item | Per-item image generation needs a server rendering service |
| Playbook chapters shown without numbers | The no-number-badge rule. Order comes from each chapter's position |
| No village artwork used | None exists in the repository. Authentic photography is used instead |

## Requires approval

- Applying migration 0006 and provisioning the first Secretariat administrator.
- The membership approval authority and who holds it.
- Publication of the AfDB statistic once its wording is verified.
- Reconciliation of the 12,700+ and 245+ cumulative figures.
- Release of concept notes and proposals for document requests.
- Applying migrations 0007 and 0008, and provisioning editors and moderators.
- Community guidelines, contributor terms, withdrawal procedure and privacy notice, before community publishing is opened.
- Approved village, ecosystem or editorial artwork, if the Society wants conceptual illustration alongside photography.
- Production publication of this release.
- Board resolution adopting the unified governance structure, and decisions on the existing Advisory Board appointments listed in docs/GOVERNANCE.md.
- Whether the Soweto figures on the Climate page remain once their remaining source is checked, and approval of a public edition of the Organisational Profile.
