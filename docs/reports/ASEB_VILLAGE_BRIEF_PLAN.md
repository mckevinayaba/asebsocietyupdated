# The Village Brief: minimum viable newsletter plan

Revised on 1 December 2026 in response to the directive "The Village Brief: Minimum Viable Newsletter Integration". This revision replaces the plan approved earlier the same day. That plan has been built and merged into `main` (pull request #13). This document says what already exists, what the directive changes, and the smallest set of changes still needed. **It is a plan only. No application code or production setting has been changed. It awaits the Founder's approval.**

The Village Brief, published by ASEB Society. *A weekly letter for the people building the conditions for African entrepreneurship.*

## 1. Verified status of the platform

| Item | Status | How it was verified |
| --- | --- | --- |
| Phase 1a (publishing status, Funders and enquiry origin, the Lexicon) | **Merged into `main`** (#9, #10 and #11, merged as #11) | GitHub |
| The Village Brief, built behind a closed gate (migration 0015) | **Merged into `main`** on 1 December 2026, 08:03 UTC (#13) | GitHub |
| Weekly cadence (consent version `draft-2026-12.2`) | **Open, not merged** (#14, prepared outside this session) | GitHub |
| Lovable sync and publication of these changes | **Not verified.** A merge into `main` is not a Lovable publish | This session cannot reach asebsociety.org |
| Migrations 0013, 0014 and 0015 applied to Lovable Cloud | **Not verified.** Only the owner can apply them and confirm | This session has no database access |
| Subscriptions gate | Closed by default in migration 0015 | Repository and tests |

Outstanding launch blockers, unchanged since the last plan:

- the Privacy Notice, including a Village Brief section, is approved and published
- an Information Officer is appointed and registered
- the consent wording is approved
- beehiiv's processing terms and the basis for transfer to the United States are reviewed
- a retention period is approved

## 2. Existing functionality to reuse

Most of the directive is already built. Nothing below needs to be rebuilt.

| Directive requirement | Already in `main` |
| --- | --- |
| `/newsletter` route with a description and an archive | `src/pages/village/Newsletter.tsx`, with issue pages at `/newsletter/<slug>` |
| Archive of published editions | The editorial kind `brief_issue`. Editors write and publish it through the existing editorial queue. It is never decided by automated checks |
| A native form with no third party branding | `BriefSubscribeForm` in `src/components/village/BriefSubscribe.tsx` |
| Server-side integration, credentials never in the frontend | `subscribeToBrief` in `src/lib/brief.functions.ts`. The key is read only in `src/lib/brief/beehiiv.server.ts`, and a test checks the client bundle for it |
| Separate from membership, nobody subscribed automatically | `newsletter_consents` has no link to accounts. Only the server can write to it, and only while the gate is open |
| Consent and source recorded | Consent version, time and source page per record |
| Abuse protection | Three attempts per address per day, 500 an hour overall, and a honeypot field |
| Respecting unsubscribes | beehiiv's unsubscribe link, plus the monthly withdrawal check that sets `withdrawn_at` |
| Inline invitations, no popups | `BriefInvite` on The Field, ASEB Voices stories and Playbook chapters, shown only while the gate is open |
| Collection off until privacy requirements are met | The gate is enforced in the database. Only the Founder can open it |

## 3. What the directive changes

1. **Weekly, with the new description.** Merge #14 for the weekly cadence and its new consent version. Then replace the page line with the description above.
2. **Two more invitation placements**: the homepage and State of the Field. A short inline band goes on the homepage after the "Belong to the field" section, and the existing `BriefInvite` goes at the end of the State of the Field page.
3. **Links into the platform on `/newsletter`.** A short "From the village" list links to The Field, ASEB Voices, the Playbook and Lexicon, Ask the Village and State of the Field.
4. **Privacy information on `/newsletter`.** A plain summary of what is collected, why, who processes it (beehiiv, in the United States), how to unsubscribe and how to make a request. It is not the Privacy Notice, and it links to the notice once that is approved.
5. **A newsletter sponsorship enquiry link**, unobtrusive and at the foot of `/newsletter`, using the existing Work With Us form. Section 7 has the details.
6. **The privacy notice version**, recorded with each consent.
7. **Less duplicated data**: the Society keeps a keyed fingerprint of the address rather than the address itself. Section 6 has the details.
8. **Duplicate submissions and unauthorised resubscription** are handled explicitly. Section 6 has the details.
9. **The publication workflow and AI** are documented. Section 8 has the details.

## 4. beehiiv: plan capabilities, limits and permissions

This session cannot reach beehiiv.com or its developer site, so nothing here was checked live. Items marked **confirmed** were confirmed by the Founder from beehiiv's pricing page on 1 December 2026.

- **API on the Free plan (confirmed).** The Free plan includes API access. The Send API is not included. Creating a subscription is an ordinary call: `POST /v2/publications/{publicationId}/subscriptions`.
- **Webhooks (confirmed Pro only).** The Society's record learns of unsubscribes only through the monthly check.
- **Branding removal (confirmed Pro only).** Emails sent on the Free plan carry beehiiv branding in the footer. The Society's own pages and form carry none.
- **Subscriber limit.** 2,500 on the Free plan, according to search results. This needs confirming in beehiiv's billing settings.
- **Custom sending domain.** Unconfirmed for the Free plan.
- **Required permissions.** beehiiv API keys can be limited to specific publications. The website needs one key limited to The Village Brief publication, used only to create subscriptions. If beehiiv offers finer permissions for the key, only "subscriptions: write" is needed. The key lives only in the server secret `BEEHIIV_API_KEY`, with the publication ID in `BEEHIIV_PUBLICATION_ID`.
- **The one test that settles it.** Once the owner has added the secrets, a Secretariat-only "Test connection" button would make one read-only call to beehiiv (fetching the publication's name) and report success or the error code. It never creates a subscription and never shows the key. This proves the key works on the current plan before any reader is involved.
- **Fallback if the API refuses subscription creation on Free.** Link to beehiiv's hosted subscribe page instead of the native form. This is temporary, and it carries beehiiv branding. It is still new data collection by the Society, so the same privacy gate applies: the link appears only while the gate is open. No paid plan is purchased.

## 5. Proposed routes and interface components

| Change | Where |
| --- | --- |
| Description, weekly cadence, "From the village" links, privacy summary, sponsorship link | `/newsletter` (`Newsletter.tsx`) |
| Homepage invitation, an inline band with no image and no popup | `src/pages/Home.tsx`, after the "Belong to the field" section |
| State of the Field invitation | `src/pages/village/StateOfField.tsx`, end of the page |
| Existing invitations, unchanged | The Field, ASEB Voices stories, Playbook chapters |
| "Test connection" | `/editorial` → Village Brief, for Secretariat administrators |
| Sponsorship option | `src/pages/institution/WorkWithUs.tsx`, with a matching label in `src/lib/enquiry-category.ts` |

Every invitation stays inline, appears only while the gate is open, can be dismissed on the device, and is tested at mobile and desktop widths.

## 6. Consent, privacy and backend security

**Recorded with each consent:** the consent wording version, the **privacy notice version** (new), the time, the source page, beehiiv's answer, and any withdrawal.

**Less duplicated data (recommended).** The Society would store `email_fingerprint`, a keyed hash of the address made on the server with a secret key (`BRIEF_FINGERPRINT_KEY`), instead of the address itself. beehiiv holds the address, which it needs in order to send. The Society's record still proves consent, matches the monthly unsubscribe list (the server fingerprints the pasted addresses), and answers access or deletion requests (Sally enters the requester's address, and the server fingerprints it). If the fingerprint key is lost, existing records can no longer be matched, so the key must be kept safely like any other secret. This is a recommendation, and the alternative is to keep the address as built today.

**Duplicate submissions.** If an address already has a record that was sent to beehiiv in the last 30 days and has not been withdrawn, the server does not call beehiiv again. It shows the same "check your inbox" message, so nobody can discover whether an address is subscribed.

**Unsubscribes and unauthorised resubscription.**

- Double opt in stays on (`double_opt_in_override: "on"`), so nobody can subscribe someone else without access to that inbox.
- The request to beehiiv keeps `reactivate_existing: false`, so a form submission never silently reactivates someone who unsubscribed. beehiiv's exact behaviour for unsubscribed addresses must be confirmed with the test connection before launch.
- A withdrawn fingerprint is never resubscribed by the Society without a fresh consent and a fresh double opt in.

**Unchanged safeguards.** Server-only key, no links to accounts, the gate in the database, rate limits, the honeypot field, an audited Founder-only gate, and no automatic subscription of members, nominees, attendees or contacts.

**Privacy requirements before activation.** This list identifies requirements and does not declare compliance.

- an approved Privacy Notice with a Village Brief section, and its version number
- a registered Information Officer
- approved consent wording, which must meet POPIA section 69 opt in for electronic direct marketing
- the sender identified and an opt out in every issue (beehiiv provides the opt out)
- an operator agreement with beehiiv, and a basis for transfer under section 72
- an approved retention period
- a record of objections

GDPR may apply to subscribers in Mayotte or elsewhere in the European Union.

## 7. Future commercial readiness

- **Sponsorship enquiries.** Add "The Village Brief sponsorship" as a request type on the existing Work With Us form, and label it "Village Brief sponsorship enquiry" for the Secretariat. No new table, no new personal data, and the existing enquiry security applies. Summit sponsorship stays separate on asebs.com.
- **Labelled placements later.** Issues are editorial content, so a future sponsored section can be added to the issue format with a clear "Sponsored" label when approved. Nothing commercial is built now: no payments, no sponsor dashboard, no advertising inventory.
- **No audience numbers or prices** appear anywhere until they are verified and approved. The Progress register continues to say "In development".

## 8. Publication workflow

1. Editions are prepared outside the platform with existing AI tools.
2. The Founder, as Publisher of the Brief, approves each edition. No edition is sent or published without that approval.
3. The approved edition is entered into beehiiv manually and sent weekly.
4. The web copy is added to the archive as a `brief_issue` and published by an editor.

The platform has no AI integration, and nothing is generated, published or sent automatically.

**Reusing platform content** is limited to items that are published and public. Contributors are credited according to their attribution choice, and the edition links to the original. Community-only, restricted, unpublished or withdrawn content is never reused. A recommendation for the Founder to decide is whether editions state that AI tools assisted their preparation.

## 9. Database changes

One additive migration, `0016`, proposed and not written:

- `privacy_notice_version` on `newsletter_consents`
- if the fingerprint recommendation is approved, `email_fingerprint` replaces `email` on `newsletter_consents`. The table has held no records, because the gate has never been opened, so nothing is lost. The functions `village_brief_record_consent` and `village_brief_record_withdrawals` are updated to accept fingerprints
- the duplicate rule is enforced inside `village_brief_record_consent`

No other table changes. The sponsorship enquiry reuses `partnership_enquiries` as it stands.

## 10. Testing

- **Database:**
  - a fingerprint, never an address, is stored
  - a withdrawn fingerprint is not resubscribed
  - a duplicate within 30 days does not reach beehiiv and gives the same response
  - the privacy notice version is required
  - all existing gate, separation and role tests still pass
- **Application:**
  - invitations on the homepage and State of the Field appear only while the gate is open
  - there are no popups anywhere
  - the sponsorship link uses the existing enquiry form
  - the weekly wording and the new description appear
  - the privacy summary is present
  - the test connection never creates a subscription and never returns the key
- **Bundle:** no beehiiv key, fingerprint key or consent function in client code.
- **Journeys:** desktop and mobile, with the gate closed and with stubbed data for the open state. The accessibility checker must find no violations, and no page may scroll sideways from 320 to 1920 wide.

## 11. Operational costs

| Item | Cost |
| --- | --- |
| beehiiv Free plan | USD 0, up to its subscriber limit |
| Hosting on Lovable Cloud | No new service |
| AI tools for drafting | Existing tools, no new integration |
| Paid beehiiv plan | Not purchased |
| Legal review of privacy documents | Not estimated here |
| Founder and editor time | About one edition a week, entered twice: in beehiiv and on the platform |

## 12. Deployment prerequisites

1. Merge #14 (weekly cadence), then merge the implementation pull request that follows approval of this plan.
2. Publish in Lovable after each merge, and confirm the live site shows the changes.
3. Apply migrations 0013, 0014, 0015 and 0016 after a verified backup, in order.
4. Designate the Founder as gate owner from the database console. The steps are in `docs/operations/VILLAGE_BRIEF_OPERATIONS.md`.
5. Add the server secrets `BEEHIIV_API_KEY`, `BEEHIIV_PUBLICATION_ID` and, if approved, `BRIEF_FINGERPRINT_KEY`. Never share them in chat.
6. Use "Test connection" to confirm the API works on the Free plan.
7. In beehiiv, turn double opt in on and switch off the recommendation network, boosts and ads.
8. Give Sally's account the Secretariat administrator role.
9. Meet the privacy requirements in section 6.
10. Only then does the Founder open the gate.

## Decisions requested

1. Approve this revised scope.
2. Merge #14 for the weekly cadence, and approve the new description.
3. Approve storing a fingerprint instead of the email address, or keep the address.
4. Approve "The Village Brief sponsorship" as a request type on Work With Us.
5. Decide whether editions state that AI tools assisted their preparation.
6. Confirm that "Founder & Publisher" is used only as the Brief's masthead title, while the institutional title remains Founder & Chief Executive Officer.

## Sources consulted

- beehiiv, Create an API key: https://developers.beehiiv.com/welcome/create-an-api-key
- beehiiv, Create subscription: https://developers.beehiiv.com/api-reference/subscriptions/create
- beehiiv pricing: https://www.beehiiv.com/pricing
- beehiiv, 2026 plan guide: https://www.beehiiv.com/blog/email-marketing-pricing
- Information Regulator guidance on direct marketing, as summarised by Cliffe Dekker Hofmeyr: https://www.cliffedekkerhofmeyr.com/en/news/publications/2025/Sectors/Technology-Communications/Technology-and-Communications-Alert-29-january-Navigating-the-Information-Regulators-guidance-note-on-direct-marketing
