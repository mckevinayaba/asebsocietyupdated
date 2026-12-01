# The Village Brief: plan for approval

Prepared on 1 December 2026. This is a plan only. No code, migration or setting has been changed. Nothing here is built until the Founder & Chief Executive Officer approves it, and the subscribe form is not activated until the Privacy Notice is approved and an Information Officer is appointed.

## Scope

The Village Brief is ASEB Society's newsletter. This plan covers four things and nothing else.

1. A `/newsletter` page on asebsociety.org that describes the Brief and holds an archive of past issues, published as platform content.
2. The Society's own subscribe form, with no third party branding. It sends an email address and a recorded consent to beehiiv through its API, and it is separate from account sign up.
3. A quiet subscribe invitation on The Field, ASEB Voices articles and the Playbook, with no popups.
4. Subscribers kept separate from members in the data model.

Out of scope, and not to be built: an editorial newsroom, payments or paid subscriptions, sponsor or advertising management, and any AI automation, including AI drafting, summarising or sending.

## What exists today

- There is no newsletter, no subscribe form and no subscriber data anywhere on the platform. A search of `src/` and `docs/` finds no reference to a newsletter or beehiiv.
- Account sign up (`/auth`) collects an email and password for a member account. It does not offer, and must not offer, a newsletter checkbox.
- Enquiry forms write to `partnership_enquiries` and `programme_interests` under row level security. They are the closest existing pattern.
- The last migration is `0014_playbook_lexicon.sql`, so the next free number is `0015`.
- Server secrets already follow one pattern. `OPENAI_API_KEY` is read only on the server (`src/lib/moderation/provider.ts`). A beehiiv key would follow the same pattern and never reach the browser.

## 1. The `/newsletter` page and archive

**The page.** It carries a short description of the Brief, what it covers and how often it arrives, written only once the Founder approves the editorial promise. It never states a subscriber count, open rate or reach unless the figure is verified. Below the description sit the subscribe form (section 2) and the archive.

**The archive as platform content.** Each issue is published on the platform as a new editorial content kind, `brief_issue`, in the existing `content_items` model. This reuses what already exists: slugs, versions, editorial review, attribution, the public projection and the sitemap. It adds no new product.

- Only editors (`can_edit_content()`) can create or publish an issue. Members cannot submit one, and the moderation engine never decides one. `brief_issue` is not a community kind.
- Issue pages live at `/newsletter/<slug>` with their own metadata and appear in the sitemap once published.
- An issue may link to The Field, Voices, the Playbook and the Lexicon, so the archive points readers back into the platform rather than duplicating it.

**How an issue is sent.** beehiiv's free plan excludes the Send API (see the limits below), and automation is out of scope. An editor therefore writes and sends each issue in beehiiv's own editor, then publishes the web copy on the platform. This means the issue is entered twice. That is the honest cost of keeping the archive on asebsociety.org without paying for an integration or automating anything. The beehiiv hosted website should be switched off or set to not be indexed, so the archive has one public home.

## 2. The subscribe form

**What the reader sees.** One email field, a consent statement written in plain language, a consent checkbox that is not ticked by default, and a Subscribe button. It carries no beehiiv logo, embed or script. The form is a Society component styled with the existing tokens.

**What happens when someone subscribes.**

1. The browser calls a server function, `subscribeToBrief`. The browser never talks to beehiiv and never holds the key.
2. The server function checks the gate (below), validates the email, and requires the consent box to be ticked.
3. It records the consent in the Society's own ledger (section 4) with status `pending`.
4. It calls beehiiv's create subscription endpoint with the key held in a server secret. The plan is to request double opt in, so beehiiv emails the person to confirm before they receive anything. A UTM source of `asebsociety.org/<page>` records where they subscribed.
5. It updates the ledger to `sent` or `failed`. On failure the reader is told the subscription did not go through and nothing is retried silently.

**Never automatic.** Nobody is ever subscribed without filling in the form themselves. This covers existing members, account holders, applicants, nominees, award recipients, Field Registry records, Summit attendees, Summit contacts, partners and enquirers. There is no import, no bulk upload, no sync from any existing table and no pre-ticked box. A test fails the build if any code path writes to the ledger from another table.

**Separate from account sign up.** Creating an account never subscribes anyone, and subscribing never creates an account. A signed in member who wants the Brief uses the same public form as anyone else.

**The gate.** A platform setting `village_brief_subscriptions`, closed by default, is checked in two places: the database function that writes the ledger, and the server function before it calls beehiiv. While the gate is closed:

- the form is not shown on `/newsletter`, which instead says that subscriptions open once the Society's privacy arrangements are approved
- the invitations in section 3 are not shown at all
- a direct call to the server function or the database is refused, and no email address is stored or sent anywhere

Only a Secretariat administrator can open the gate, and every change is audited. This mirrors the Lexicon suggestions gate already in place.

**Abuse protection.** The database function limits how often the same email and the same source can be submitted, and the form uses a hidden honeypot field. No CAPTCHA service is added, because it would bring a third party and its own privacy terms.

## 3. Subscribe invitations

A single `BriefInvite` component appears inline in three places:

- **The Field:** once in the feed, after the first group of posts, not between every few posts
- **ASEB Voices articles:** at the end of the article, after the story and its credits
- **The Playbook:** at the end of a chapter page, after the chapter and its Lexicon terms

It is a short line and a link to `/newsletter`, or the compact form once the gate is open. It is never a popup, modal, overlay, slide in, sticky bar or exit prompt. It never blocks reading or appears before the content. It is shown only while the gate is open, and a reader can dismiss it for their device.

## 4. Subscribers separate from members

**The ledger.** Migration `0015` would add one table, `newsletter_consents`, holding only what is needed to prove consent and to honour an objection:

| Field | Purpose |
| --- | --- |
| `id` | Record identifier |
| `email` | Lower cased address, as submitted |
| `consent_version` | Which wording of the consent statement was shown |
| `consented_at` | When consent was given |
| `source_page` | Where the form was submitted, for example `/newsletter` or `/voices/<slug>` |
| `provider_status` | `pending`, `sent` or `failed` |
| `provider_reference` | beehiiv's subscription identifier, when returned |
| `withdrawn_at` | When the person unsubscribed or objected, if known |

**What it deliberately does not have.** There is no `user_id`, no foreign key to `profiles`, `auth.users`, applications or registry records, and no name, organisation, country or IP address. A subscriber and a member who share an email address remain two unrelated records. The Secretariat member workspace never counts or lists subscribers, and subscribers are never described as members, a community or an audience size.

**Access.** Visitors and members have no access to the table. Writes go only through a security definer function behind the gate. Reads are limited to Secretariat administrators for consent and objection requests. The beehiiv key lives only in a server secret.

**Unsubscribing.** Every beehiiv email carries beehiiv's unsubscribe link, and beehiiv stops sending immediately. Webhooks may not be included on the free plan, so the Society's ledger may not learn of an unsubscribe automatically. The plan is a monthly manual reconciliation, plus a documented process for deletion and access requests that covers both the ledger and beehiiv. This limitation should be stated in the Privacy Notice.

## Costs

| Item | Cost | Note |
| --- | --- | --- |
| beehiiv free plan | USD 0 | Up to 2,500 subscribers. See the limits below |
| beehiiv paid plan | Not needed now | Only if the list passes 2,500 or webhooks or branding removal are required. Published prices vary by source, roughly USD 43 to 49 a month for the first paid tier, and must be checked on beehiiv's pricing page before any decision |
| Sending domain | USD 0 extra | Uses asebsociety.org, which the Society already holds. Needs DNS records added by whoever manages the domain |
| Lovable Cloud | No new service | One small table and one server function on the existing project |
| Legal review | Unknown | The Privacy Notice, consent wording and the beehiiv operator agreement should be reviewed by a qualified adviser. No amount is assumed here |
| Editorial time | Unbudgeted | Each issue is written in beehiiv and published again on the platform |

No other paid service is introduced.

## beehiiv free plan limits

These could not be checked directly from beehiiv's own pages in this session, because the session's network does not reach beehiiv.com. The points below come from search results, including beehiiv's own pricing page and blog as indexed. **Every item must be confirmed on beehiiv.com before approval.**

- **Plan name.** beehiiv renamed its plans in 2026: Launch became Free, and Scale and Max became Lite and Pro. beehiiv's own 2026 pricing guide uses the names Free, Lite, Pro and Enterprise.
- **Subscribers.** The free plan is capped at 2,500 subscribers. beehiiv's pages describe the count as unique or active subscribers, and the exact rule should be confirmed.
- **API.** The free plan includes API access, but not the Send API. Creating a subscription is a normal API call (`POST` to the publication's subscriptions endpoint), so the form should work on the free plan. This is the single most important point to confirm.
- **Double opt in.** The create subscription call accepts `double_opt_override` with the values `on`, `off` or `not_set`, and `send_welcome_email`, which defaults to false.
- **Webhooks.** Third party sources say webhooks start on the first paid plan. This is why unsubscribe reconciliation is manual in this plan.
- **Custom domain.** beehiiv's pages conflict on whether the free plan includes custom domains. This needs confirming.
- **beehiiv branding in emails.** Not confirmed. The free plan may add beehiiv branding to the email footer. The Society's own pages carry none either way.
- **Features to switch off.** The recommendation network, boosts and the ad network should all be disabled, so subscriber addresses are never shared with or exposed to other publications.
- **Rate limits.** Not confirmed. They matter only if the form is abused, which the gate and the limit on repeat submissions address.

## Privacy obligations

This section identifies obligations. It is not legal advice and does not declare compliance. The Society is based in Johannesburg, so the Protection of Personal Information Act 2013 (POPIA) is the starting point. Subscribers elsewhere may bring other laws into play.

1. **An approved Privacy Notice** that names the purpose of the Brief, beehiiv as the operator processing addresses on the Society's behalf, the transfer outside South Africa, how long records are kept, and how to object, unsubscribe, access or delete data.
2. **An Information Officer appointed and registered** with the Information Regulator. This is already a condition for every new collection on the platform.
3. **Opt in consent for electronic direct marketing (section 69).** If the Brief promotes the Society's programmes, the Summit or support for the Society, it is safest to treat it as direct marketing. The Information Regulator's guidance expects consent to be requested in a form substantially similar to Form 4 of the POPIA regulations. Consent cannot be implied from silence, and a pre-ticked box is not consent. The consent wording must be approved and versioned.
4. **Every issue identifies the Society and carries an opt out** (section 69(4)). beehiiv's footer provides the opt out. The sender details must name ASEB Society and a contact address.
5. **A record of objections.** People who unsubscribe or object must not be contacted again, which the ledger's `withdrawn_at` and beehiiv's own suppression support.
6. **An operator agreement with beehiiv (sections 20 and 21).** beehiiv's data processing terms must be obtained and reviewed. Its availability on the free plan was not confirmed in this session.
7. **Transfer outside South Africa (section 72).** beehiiv is a US company. The basis for transfer must be confirmed and stated in the Privacy Notice.
8. **Security safeguards (section 19).** The API key stays in a server secret, the ledger is closed to the public, and access is limited and audited.
9. **Minimal data and retention.** Only the email address and consent record are kept. A retention period must be approved, for example for as long as the person is subscribed plus a defined period to evidence consent.
10. **Other jurisdictions.** The 2027 Summit is announced for Mayotte, which is part of France and the European Union. Subscribers there may bring the GDPR into play. Laws in other African countries may also apply. This should be raised with the legal adviser.

## Build sequence, once approved

Each step is on its own feature branch and pull request. Nothing is merged or deployed without approval.

1. **Approvals, before any build:** the editorial promise and description, the consent wording, the Privacy Notice section for the Brief, confirmation of the beehiiv free plan terms, and the beehiiv operator agreement.
2. **Build with the gate closed:**
   - migration `0015` for the `brief_issue` kind, the `newsletter_consents` ledger, the gate and the audit action
   - the `/newsletter` page and archive
   - the subscribe form and `subscribeToBrief` server function
   - the `BriefInvite` component
   - tests, progress register entry and documentation
3. **Owner set up:** apply `0015` after a verified backup, create the beehiiv publication, add the sending domain DNS records, disable recommendations, boosts and ads, and add the beehiiv key and publication ID as server secrets. No key is ever shared in chat.
4. **Activation:** only after the Privacy Notice is approved and the Information Officer is appointed, a Secretariat administrator opens the gate.

**Tests planned:**

- the gate refuses a direct database call and a direct server call while closed
- no email is stored and no request reaches beehiiv while the gate is closed
- the consent box must be ticked, and its version is recorded
- the ledger has no link to `profiles`, `auth.users`, applications or the registry, and nothing writes to it except the subscribe function
- account sign up never touches the ledger
- the beehiiv key never appears in the client bundle
- `brief_issue` can be published only by editors and never by the moderation engine
- no popup or modal markup appears in the invitation
- the Progress register describes the Brief accurately

**Rollback.** Close the gate first. Unpublishing issues returns them to draft. Dropping the ledger is never a default rollback: it needs a backup, an export, a restore test and separate approval, as for every other migration.

## Decisions needed from the Founder

1. Approve this scope, including the `brief_issue` content kind and a separate consent ledger.
2. Approve the editorial description and how often the Brief is sent.
3. Confirm whether to use double opt in. This plan recommends it.
4. Confirm that writing each issue twice, in beehiiv and on the platform, is acceptable, rather than paying for an integration.
5. Choose who in the Secretariat may open the gate and handle consent requests.
6. Arrange the legal review of the consent wording, the Privacy Notice section and the beehiiv operator agreement.
7. Confirm the beehiiv free plan terms listed above on beehiiv.com, or allow this session to reach beehiiv.com so they can be checked.

## Sources consulted

- beehiiv pricing page, as indexed: https://www.beehiiv.com/pricing
- beehiiv, 2026 guide to plan prices: https://www.beehiiv.com/blog/email-marketing-pricing
- beehiiv pricing FAQ: https://www.beehiiv.com/blog/pricing-faq-2024
- beehiiv API reference, create subscription: https://developers.beehiiv.com/api-reference/subscriptions/create
- Cliffe Dekker Hofmeyr on the Information Regulator's guidance note on direct marketing: https://www.cliffedekkerhofmeyr.com/en/news/publications/2025/Sectors/Technology-Communications/Technology-and-Communications-Alert-29-january-Navigating-the-Information-Regulators-guidance-note-on-direct-marketing
- DLA Piper on the guidance note on direct marketing: https://www.dlapiper.com/insights/publications/2025/01/data-protection-guidance-note-on-direct-marketing
- ENSafrica on the Information Regulator's first enforcement notice: https://www.ensafrica.com/news/detail/8174/information-regulators-first-enforcement-noti
