# The Village Brief: operations

The approved plan is in `docs/reports/ASEB_VILLAGE_BRIEF_PLAN.md`. This page lists the recurring steps. Nothing here changes a production setting without the authority named.

## Subscription modes

The Founder chooses how readers subscribe in `/editorial` → Village Brief (migration 0016). beehiiv holds the subscriber list in every mode, so changing mode never asks readers to subscribe again.

| Mode | What readers see | What it needs |
| --- | --- | --- |
| Closed (default) | "Subscriptions are not open yet." No form, no invitations, and beehiiv's script is never loaded | Nothing |
| Embedded (the initial method) | beehiiv's official embedded form on `/newsletter`, with invitations elsewhere linking to it | The Privacy Notice address in `src/lib/brief/brief.ts`. **No API key** |
| Hosted | A link to beehiiv's hosted subscribe page | The Privacy Notice address and the hosted page address in `src/lib/brief/brief.ts` |
| Native | The Society's own form through beehiiv's API | The Privacy Notice address and the API key secrets. Not usable while beehiiv's API access awaits Stripe Identity verification |

In embedded and hosted modes beehiiv records the subscription and the consent. The Society's consent record (`newsletter_consents`) is used in native mode only. Consent given through the embedded form is evidenced by beehiiv, not by the Society's record.

Advanced attribution (`attribution.js`) is prepared but **off**. Turning it on is a reviewed code change (`attributionEnabled` in `src/lib/brief/brief.ts`) after the privacy and tracking review approves it.

## Switching on

The step-by-step SQL is in `docs/operations/VILLAGE_BRIEF_ACTIVATE.sql`.

## Before subscriptions open

All of these must be true before the Founder opens the gate. Until then the gate stays closed and no address is collected.

1. The Privacy Notice, including the Village Brief section, is approved and published. Its address is set as `privacyNoticePath` in `src/lib/brief/brief.ts` through a pull request. Until it is set, no mode shows a form.
2. An Information Officer is appointed and registered with the Information Regulator.
3. The consent wording in `src/lib/brief/brief.ts` is approved. If it changes, `BRIEF_CONSENT_VERSION` changes too.
4. beehiiv's data processing terms are reviewed, and the basis for transfer to the United States is recorded.
5. Migrations `0015_village_brief.sql` and `0016_village_brief_subscription_modes.sql` are applied, in order, after a verified backup.
6. The project owner designates the gate owner from the database console:

   ```sql
   INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '<Founder account id>')
   ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, designated_at = now();
   ```

7. Native mode only: the server secrets `BEEHIIV_API_KEY` and `BEEHIIV_PUBLICATION_ID` are added in Lovable Cloud. Embedded and hosted modes need no key. Never paste a key into chat, code or a document.
8. In beehiiv, double opt in is on, and the recommendation network, boosts, the ad network and the beehiiv hosted website (or its indexing) are switched off.
9. Sally's account holds the Secretariat administrator role, so she can handle consent requests.

## Checks on the live site after opening in embedded mode

Run these once, with a test address you control, immediately after the Founder chooses Embedded. Close again at once if any fails.

1. `/newsletter` shows beehiiv's form inside the "Subscribe, free" card, with "It Takes a Village." below it. Only one form appears.
2. Move to another page with the site's own links and come back. The form appears once, never twice.
3. The consent checkbox is unticked, and the wording matches the approved text.
4. Subscribe. A confirmation email arrives (double opt in). Nothing else arrives before you confirm.
5. Confirm. The welcome email arrives, if one is set up in beehiiv.
6. Subscribe the same address again. beehiiv does not create a second subscription.
7. Unsubscribe from the email. beehiiv shows the address as unsubscribed.
8. On a phone, the form fits the screen and can be completed.
9. With a script blocker on, the page says the form could not load instead of showing an empty space.
10. The homepage, The Field, ASEB Voices stories, Playbook chapters and State of the Field each show one invitation linking to `/newsletter`.

## Each issue (weekly)

1. Write and send the issue from beehiiv.
2. In `/editorial` → Village Brief → Write an issue, add the web copy. It goes to the editorial queue.
3. An editor publishes it. It then appears at `/newsletter`.

## Monthly withdrawal check

Done by the Secretariat once a month. Every check is dated, so a missed month shows as overdue in the workspace.

1. In beehiiv, export the list of unsubscribed addresses.
2. In `/editorial` → Village Brief, paste the addresses and choose **Record this month's check**.
3. Matching consent records receive `withdrawn_at`. Nothing is deleted. The check is recorded and audited.

## Consent, access and deletion requests

Sally handles them in both places: the Society's consent record (`newsletter_consents`) and beehiiv. A request to delete is completed in beehiiv and recorded in the consent record as a withdrawal. Removing a consent record itself needs the retention period approved first.

## Keeping subscriptions open

Public subscriptions remain open permanently in native mode through the Society's own Amazon SES account. The editorial workspace has no close control, and the server and database refuse closure requests from application users. Only the Founder can choose between the available subscription services. A genuine security or privacy emergency requires an explicit owner decision and a database owner intervention.

## Matching beehiiv's form to the site

beehiiv's form renders inside its own frame, so the site cannot style its field, checkbox or button. Set these in beehiiv → the subscribe form's design settings so it looks native inside the card on `/newsletter`:

| Setting | Value |
| --- | --- |
| Background | Transparent, or white |
| Form width | Full width |
| Field border | `#d9d3c7` (the site's hairline), 4px corners, at least 48px tall |
| Field placeholder | `you@organisation.org` |
| Button | Background `#14110f` (ink), text white, 4px corners, full width, label "Subscribe" |
| Font | Hanken Grotesk if offered, otherwise the closest clean sans serif |
| Headline and description inside the form | Off. The card already provides them |
| Checkbox label | Short, for example "I agree to receive The Village Brief." The card shows the full consent line and the Privacy Notice link beneath the form, so the long wording need not be repeated inside the form |
| Checkbox default | Unticked |
| beehiiv branding | Stays on the Free plan. Removal requires Pro |

If the checkbox label is changed in beehiiv, record the new wording in `embeddedConsentText` in `src/lib/brief/brief.ts`.
