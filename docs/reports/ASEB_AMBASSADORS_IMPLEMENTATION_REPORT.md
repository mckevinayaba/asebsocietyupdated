# Ambassador Programme page: implementation report

Branch `feature/ambassadors`. Nothing here is deployed. A GitHub merge is not a Lovable sync, and a Lovable preview is not a production release.

## What changed

The page at `/ambassadors` was rebuilt on asebsociety.org only. "Not a title. An obligation." is gone, together with the lines telling applicants the role offers no visibility and that it is "not for you" if time is short. The page now opens with "What if everything you have learned could help build something beyond your own ecosystem?" and carries the promise "The village needs what you know. You deserve what the village can help you become."

The page follows the fourteen parts of the brief:
- the opening story and the quiet tragedy of knowledge that never travels
- the people behind entrepreneurship, and what ASEB Society is
- the ASEB journey from 2022 to Mayotte, with figures carrying their provenance note and a link to www.asebs.com
- why knowledge and relationships must travel
- the definition of the role
- six areas of contribution, each opening for more detail
- reciprocal benefits, each with an honest status
- voluntary service, where paid work could come from, and safeguards
- an illustrative example of capabilities combining, with no fee figures
- eleven areas of contribution, the four new ones marked as proposed
- how Ambassadors and Country Partners differ, stated as complementary roles and not a hierarchy
- what each side expects, with the twelve month term and six monthly review marked as proposed
- the confirmed Ambassador (Haymée, Lusophone Africa)
- transparency, the expression of interest and the FAQ

Copy lives in `src/content/ambassadors.ts`. The journey reuses the Country Partners data through a new text timeline (`src/components/institution/JourneyTimeline.tsx`), so the photograph strip is not repeated. The status badge is now shared (`src/components/institution/PartnerStatus.tsx`).

Five new evergreen drawings were added to The Village Illustrated (numbers 27 to 31), with share images:
- Knowledge should not die where it was discovered
- Sometimes the missing infrastructure is a relationship
- Nobody carries the whole solution
- A candle loses nothing by lighting another
- Your experience has roots. Give it a wider reach.

## The expression of interest

The form now asks for areas of contribution (several can be chosen), professional profile, reach across regions and languages, existing work, what the person would contribute, what they hope to gain, the challenge they want to address and realistic availability. It still sends the seven keys the database requires for this source (`type`, `name`, `email`, `country`, `city`, `reach`, `plan`). Several areas are stored in `type` joined by a vertical bar, which the existing rule accepts. No migration was needed. The Secretariat summary now shows the answer to "What would you like to contribute?".

## Audit findings

- The only Ambassador named in the code is Haymée I. Pérez Cogle, Regional Ambassador for Lusophone Africa and Country Partner for Angola. Her record and mandate are unchanged.
- I have no access to the production database, signed agreements or stored applications. Existing applications are untouched because no table, rule or permission was changed. Please verify the signed agreements yourself.
- The previous form stored a single type such as "Ecosystem Builder". New submissions store area names such as "Ecosystem building". Secretariat staff will see both styles in older and newer records.

## Checks

- `npx tsc --noEmit -p .` passes.
- `npm test` passes: 399 tests, including the new `src/test/ambassadors.test.ts`.
- `npx vite build` succeeds.
- No horizontal overflow at 320, 360, 430, 768, 1024, 1280, 1536 or 1920 pixels.
- axe reports no violations at desktop width.
- Screenshots are in `docs/reports/screenshots/ambassadors/`.

## Scope respected

No changes to www.asebs.com, no event websites, no payment, commission or invoicing infrastructure, no database migration and no permission change. Outside programmes used as benchmarks are not named on the page.

## Decisions required

1. Approve or change the four proposed areas: inclusion and accessibility, digital economy and technology, rural and community enterprise, and regional and linguistic collaboration.
2. The twelve month renewable term, the six monthly mutual value review and an Ambassador Charter are shown as proposed. They need Board consideration.
3. Onboarding, Ambassador consultations, introduction requests and a contribution portfolio are shown as proposed or in development. Building them needs the platform proposal below.
4. The figure of 52 is labelled "Countries submitting nominations in 2026", without the word African, matching the rest of the site.
5. The earlier consent referred to the Code of Practice, which has no public page. The new consent asks for professional integrity instead.
6. Haymée's photograph and the 2026 edition photograph load from Lovable's asset store and do not appear in local development.

## Proposed platform work, for approval before building

These reuse what exists rather than creating a separate application:
- a verified Ambassador marker on existing member profiles, set only by the Secretariat (needs a migration and a permission change)
- a filter for Ambassadors and areas of contribution in the profiles directory
- introduction requests through The Field, reviewed by the Secretariat
- a contribution portfolio built from approved Voices, Playbook and State of the Field items already linked to a profile
- Ambassador consultations run as a private Circle once facilitated Circles open
