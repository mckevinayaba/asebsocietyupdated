# Country Partners page: implementation report

Branch `feature/country-partners`. Nothing here is deployed. A GitHub merge is not a Lovable sync, and a Lovable preview is not a production release.

## What was built

The page at `/country-partners` was rebuilt on asebsociety.org only, following the brief's order: the opening question, recognition of the work behind the work, the journey from Johannesburg 2022 to Mayotte, the cumulative figures, a link to www.asebs.com, why local leadership matters, the definition and three tiers, the seven areas of work, reciprocal benefits, voluntary commitment and money, the proposed Country and Regional Summit hosting model, mutual accountability, the confirmed partner (Haymée only), who we welcome, the appointment process, transparency, the expression of interest and the FAQ.

All copy lives in `src/content/country-partners.ts`. The page is `src/pages/institution/CountryPartners.tsx`.

Positioning follows the tiers in the brief. The purpose comes first, reciprocal value second, and the annual hosting mechanism third. The hosting detail sits inside a folded section so the Summit does not dominate the page.

Every benefit carries a visible status: Available today, In development, Proposed and subject to approval, or Depends on funded opportunities. Nothing planned is presented as delivered.

Six new illustrated lessons were added to The Village Illustrated (numbers 21 to 26), with share images in `public/og/illustrated/`:
- Who waters the gardener?
- A bridge is built from both sides
- Different threads, one stronger fabric
- We grow by helping each other grow
- Many conversations, one continental ambition
- Your ecosystem is local, your opportunities need not be

They are evergreen line drawings with no Summit editions, dates or real people. The Mayotte panel in the journey is labelled as an illustration, not a photograph.

## Checks

- `npx tsc --noEmit -p .` passes.
- `npm test` passes: 393 tests, including the new `src/test/country-partners.test.ts` and the extended illustrated checks.
- `npx vite build` succeeds.
- No horizontal overflow at 320, 360, 430, 768, 1024, 1280, 1536 or 1920 pixels.
- axe reports no violations at desktop width.
- Screenshots are in `docs/reports/screenshots/country-partners/`.

## Scope respected

No changes to www.asebs.com, no Country Summit websites, no event subdomains, no payment collection, invoicing or contract generation, no database migration, and no change to Haymée's appointment or obligations. No private nomination data or contact lists are exposed.

## Decisions required before or after merge

1. The hosting model is shown as proposed and subject to approval: the US$2,000 to 5,000 fee, the 70 participant minimum, timing, local revenue, the HQ travel commitment, the included keynote and the event website on ASEBS.com. The Board must approve it before it is presented as policy.
2. The database trigger still requires `referees`, `years`, `motivation` and `plan` for a Country Partners enquiry. The form keeps one light referee question to satisfy it. Making it a purely discovery style form needs a migration, which needs your approval.
3. The page asks partners to uphold the ASEB Society Code of Practice, which has no public page yet.
4. The earlier selection criteria (at least five years, two references, six to ten hours a month) are no longer displayed. Please confirm whether they still apply.
5. The figure of 52 is labelled "Countries submitting nominations in 2026" without the word African, matching existing site wording. Please confirm the correct label.
6. The cumulative figures carry their existing provenance note saying they are not independently verified.
7. Mayotte is described as a French department in the Indian Ocean. Please confirm that the 2027 destination is ready to be public.
8. Three edition photographs and Haymée's portrait sit in Lovable's asset store and do not load in local development. They should appear in Lovable's preview.
9. A Country Partner workspace (permissions, tools and reporting) should be proposed separately before anything is built.
10. Pull request #21 (the village tree) is still open and may need rebasing on main.
