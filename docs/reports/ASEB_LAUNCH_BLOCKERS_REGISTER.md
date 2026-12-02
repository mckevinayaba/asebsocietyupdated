# ASEB launch blockers register

Status on 26 November 2026, updated 2 December 2026. "Open" means not verified, not that it is known to be broken. Owner is who can close it. The actions for the Founder and Lovable are gathered in `docs/launch/LOVABLE_AND_OWNER_ACTIONS.md`.

| ID | Blocker | Severity | Owner | How to close | Status |
| --- | --- | --- | --- | --- | --- |
| B1 | This branch is not yet on the live site | Critical | Founder | Merge the pull request, let Lovable sync, publish in Lovable | Merged in code. The Founder reported that Lovable synced and published pull request 22 on 2 December. Confirm the latest release is live |
| B2 | Production not verified by anyone with access (domain, SSL, redirects, pages, images) | Critical | Founder | Follow the Production Verification Report, record results | Open |
| B3 | No published Privacy Notice while the site collects personal information | Critical | Founder and legal adviser | Review `docs/legal/PRIVACY_NOTICE_DRAFT.md`, appoint an Information Officer, publish and link from footer and forms | Written and checked against the code (`/privacy`, `src/content/policies.ts`). Not in force until approved, legally reviewed and its open items closed |
| B4 | No published Terms of Use or Contributor Terms | High | Founder and legal adviser | Review the drafts in `docs/legal/`, approve, publish | Written (`/terms`, `/contributor-terms`). Not in force until approved and legally reviewed |
| B5 | Database backup time not confirmed | High | Founder via Lovable | Lovable: More → Database → Manage → Backups. Record the newest backup time | Open |
| B6 | Auth email sender, branding and DNS not verified | High | Founder via Lovable | One test signup, check sender "ASEB Society" from notify.asebsociety.org, logo and wording | Open |
| B7 | Three edition photographs in Lovable's asset store not verified on production | Medium | Founder | Open Our Story on production and check the 2022, 2024 and 2025 photographs | Open |
| B8 | 33 external links unchecked | Medium | Founder or Secretariat | `BASE=https://www.asebsociety.org npm run check:links` | Open |
| B9 | No Secretariat or editorial account provisioned and tested on production | High | Founder | Provision a verified account as described in `docs/DATA_GOVERNANCE.md`, sign in to /secretariat and /editorial | Open |
| B10 | Editorial and Moderation Policy not approved | Medium | Secretariat | Approve the draft before opening community publishing | Written (`/editorial-policy`). Awaiting Secretariat approval |
| B12 | Contradictory governance structure on the live site (three layers, Summit and Awards Advisory Board, Advisory Council placeholder) | Critical | Founder | Merge the `governance/unified-structure` pull request, publish in Lovable, open /governance and /people on production and confirm "One institution. Shared purpose. Clear accountability." and no Advisory Board or Advisory Council | Merged in code and tested. Confirm on production |
| B13 | Unified governance not yet formally adopted, and three existing advisory appointments undecided | High | Board | Board resolution adopting the structure in `docs/GOVERNANCE.md`, and a decision on each listed appointment | Open |
| B14 | asebs.com may still present a separate Summit Advisory Board | High | Founder | Apply the asebs.com corrections in `docs/GOVERNANCE.md` | Not verified |
| B15 | Unapproved credentials, councils and outside-organisation framing were live (accreditation ladder, Research Council, Country Partner Council, ANDE and USAID references) | Critical | Founder | Merge the `alignment/founding-profile` pull request and publish in Lovable, then confirm on production that What We Build shows "Different forms of standing" and that no council or ANDE reference remains | Merged in code and tested. Confirm on production |
| B16 | Soweto figures on the Climate page and the mission's mention of credentials need institutional review | Medium | Founder | Check the remaining source, approve or amend the mission wording | Open |
| B11 | Accessibility checked by automated tools only | Low | Secretariat | One manual pass with a phone screen reader on Home, Invest and Join | Open |
| B17 | About 30 routes had no share image, so links shared on LinkedIn or WhatsApp showed no picture | Medium | Claude Code | A fallback share image in the root route | Fixed in code on 2 December 2026 |
| B18 | Faded numerals on `/sdgs` failed WCAG AA contrast, and hero buttons on the Playbook, ASEB Voices and State of the Field ran to the screen edge at 1024px | Low | Claude Code | Contrast token and wrapping button rows | Fixed in code on 2 December 2026 |
| B19 | Database updates 0013 to 0016 applied in Lovable Cloud (marker migration 0017) but not confirmed by the owner | High | Founder via Lovable | Check they appear in Lovable Cloud's migration list | Open |

Blockers B1, B2, B3, B5, B12 and B15 must close before any public launch announcement. The others should close within the first two weeks.
