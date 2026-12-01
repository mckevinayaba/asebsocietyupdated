# The Village Brief: beehiiv embed integration report

Prepared on 1 December 2026 on branch `feature/village-brief-embed`. **Subscriptions remain closed.** Nothing here collects an address until the Privacy Notice is published, its address is set in the code, and the Founder explicitly chooses a mode other than closed.

## What was built

- **Founder-controlled subscription modes** (migration 0016, additive): closed, embedded, hosted and native.
  - Only the designated gate owner can choose any mode but closed, on every route. Any Secretariat administrator can close it. Every change is audited.
  - The 0015 consent record is written only in native mode.
- **The official embedded form** (`77d6b63b-591b-47a3-8b8d-637031742840`) on `/newsletter`, inside the existing card, with "It Takes a Village." below it.
  - The loader is added inside its own container when the page opens and removed when the reader leaves. It is guarded against a second copy, and route changes never leave duplicates behind.
  - If the script fails to load, readers see a plain message, plus the hosted page link once one is set.
  - It needs no API key.
- **Advanced attribution** is prepared and **off** (`attributionEnabled: false`). Turning it on is a reviewed code change.
- **Hosted mode** links to beehiiv's hosted page. It is unavailable until the hosted address is supplied.
- **Native mode** is the existing API integration, preserved unchanged, including double opt in.
- **One reusable invitation** (`BriefInvite`), a quiet link to `/newsletter` that never loads a script and never carries a form:
  - a band on the homepage
  - The Field: in the desktop sidebar, and in the feed on smaller screens only
  - the end of ASEB Voices stories
  - Playbook chapters
  - State of the Field

  It appears only while readers can actually subscribe, and it can be dismissed on the device.
- **The approved publication description and publisher** on `/newsletter`, with no repeated title.
- **The editorial Village Brief view** now offers the mode choice (Founder only) and says what each mode still needs.

## Safeguards

- **Closed means closed.** No form, no invitations, and no request to beehiiv. This was verified on five pages.
- **No form without a Privacy Notice.** No mode shows a form until `privacyNoticePath` is set. It is unset today.
- **beehiiv stays authoritative.** It holds the subscriber list in every mode. Switching to native later does not ask existing readers to subscribe again, and embedded mode stores no subscriber data with the Society.
- **No automatic subscription.** Nobody is subscribed automatically. Members, nominees, attendees and contacts are untouched.
- **The key stays on the server.** The API key is never in browser code. This was checked in the production bundle.

## Verification in this session

- **Tests:**
  - 352 passing in 25 files. The previous baseline was 331 in 24.
  - New: `village-brief-embed.test.ts` (17 tests) and 4 database tests for the modes.
  - Updated: the gate tests, now that "open" means native.
- **Type check and production build:** clean.
- **Browser journeys** used a stand-in for beehiiv's loader, because this session cannot reach beehiiv. Results are in `docs/reports/screenshots/village-brief-embed-journeys.txt`:
  - closed mode sends no beehiiv request
  - embedded mode renders one form at 390, 768 and 1440
  - leaving and returning through site links leaves exactly one form and one script
  - a blocked loader shows the fallback
  - each page shows one invitation, and none of them requests beehiiv
  - hosted and native modes render their own forms
  - the accessibility checker reports no violations, and nothing overflows from 320 to 1920
- **Screenshots:** `docs/reports/screenshots/village-brief-embed/`. They show the stand-in form, not beehiiv's real form.

## Not verified here, to be checked on the live site

Real form rendering, the confirmation email, the welcome email, duplicate handling, unsubscribing, the consent checkbox default and the consent wording all live inside beehiiv. They can only be tested once the page is live and the Founder opens embedded mode. The ten-step check is in `docs/operations/VILLAGE_BRIEF_OPERATIONS.md`.

## Consent and privacy status

This identifies requirements. It does not declare compliance.

| Requirement | Status |
| --- | --- |
| Checkbox unticked by default | Set in beehiiv. To be confirmed on the live check |
| Consent wording | Customised in beehiiv and recorded in `embeddedConsentText`. It mentions sponsored content, so it should be approved alongside the Privacy Notice |
| Approved Privacy Notice accessible | **Outstanding.** No notice is published, so no form is shown |
| Double opt in | Must be on in beehiiv's settings. To be confirmed on the live check |
| Unsubscribe at any time | beehiiv's link in every email |
| No automatic subscription of members or contacts | Enforced. Nothing imports or syncs |
| Consent evidence | Kept by beehiiv for embedded and hosted subscriptions. The Society's native consent records do not cover them |
| External scripts and transfer to the United States | beehiiv's script loads only on `/newsletter`, only in embedded mode. The Privacy Notice must name beehiiv and the transfer, and beehiiv's processing terms need review |
| Information Officer | **Outstanding** |

## Deployment

See the pull request description for the exact Lovable steps.
