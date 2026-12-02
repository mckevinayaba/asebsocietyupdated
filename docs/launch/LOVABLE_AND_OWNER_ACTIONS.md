# Launch actions for the Founder and Lovable

2 December 2026. These are the launch tasks that cannot be done from the repository. Each one needs either the Lovable workspace, the production database, the domain, or a decision only the Society can make. Claude Code has no access to any of them, so none of these is done until the Founder records the result.

The code side is ready: tests, type check and build pass, 46 public routes were checked at ten widths with no horizontal overflow, and the key pages pass an automated WCAG 2.2 AA scan.

## Before the launch announcement

1. **Sync and publish the latest pull request.** After merging, confirm the commit appears in the Lovable editor, then open Publish and press Update. A sync alone does not change the live site. Then hard refresh asebsociety.org (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) or open it in a private window.
2. **Approve the policies.** Read `/privacy`, `/terms`, `/contributor-terms` and `/editorial-policy` on the preview. Each shows a "Draft for review" banner and is hidden from search engines until approved. Close the open items listed at the top of each policy in `src/content/policies.ts`, then set the approval date in `policyApprovals` and empty that policy's `openItems`. The footer and forms link to a policy only once it is in force. The Privacy Notice must be in force before the announcement, because the platform collects personal information. Its open items are:
   - appoint the Information Officer and register them with the Information Regulator
   - confirm the region where Lovable Cloud stores the data (step 5) and the basis for transfers outside South Africa
   - confirm OpenAI's terms for the Moderation API before automated publishing is switched on
   - approve the retention periods and name who deletes expired records, because nothing deletes them automatically
   - confirm the platform is for adults aged 18 and over
   - legal review by a qualified South African practitioner
3. **Confirm a recent backup (B5).** Lovable: More → Database → Manage → Backups. Record the time of the newest backup.
4. **Confirm database updates 0013 to 0016 (B19).** Lovable added marker migration 0017 saying they were applied. Open Lovable Cloud's migration list and check that the Lexicon, enquiry and Village Brief updates are there. Then open `/playbook/lexicon` and `/newsletter` on production and check that neither shows an error.
5. **Find the data region.** In Lovable Cloud's project settings, or by asking Lovable support, find the region where the database is hosted. The Privacy Notice needs it.
6. **Verify production (B2).** On asebsociety.org check that HTTPS works, that www.asebsociety.org redirects to asebsociety.org (the canonical address the site uses), and that `/governance` shows "One institution. Shared purpose. Clear accountability." with no Advisory Board or Advisory Council (B12). Check that `/what-we-build` shows "Different forms of standing" with no council and no reference to another organisation's closure (B15).
7. **Keep community publishing pre-moderated** until the Editorial and Moderation Policy and the Privacy Notice are in force and at least one moderator besides the Founder is provisioned. The `/progress` page shows the mode the database is actually in.

## Within the first two weeks

8. **Auth emails (B6).** Create a test account. The confirmation should come from ASEB Society at notify.asebsociety.org and should not land in spam. If it does, check the domain's email records in Lovable's email settings.
9. **Photographs in Lovable's asset store (B7).** These five images load only on Lovable hosting, so they could not be checked from the repository. Open the pages on production and confirm each one appears: the 2022 audience, 2024 discussion and 2025 delegates photographs on Our Story, the 2026 Johannesburg delegates photograph, and the community photograph on `/newsletter`.
10. **Provision the Secretariat and editorial accounts (B9).** Follow `docs/DATA_GOVERNANCE.md` in the Lovable Cloud SQL editor, for verified accounts only. Then sign in and open `/secretariat` and `/editorial`.
11. **Check share previews.** Paste the home, Summit and Invest links into LinkedIn's Post Inspector and into a WhatsApp chat, and confirm each shows a title, a description and a photograph.
12. **External links (B8).** Run `BASE=https://www.asebsociety.org npm run check:links` from a computer with internet access, or ask Claude Code to run it in an environment that allows the domain.
13. **Secrets.** `OPENAI_API_KEY` is needed only when automated publishing is switched on. `BEEHIIV_API_KEY` and `BEEHIIV_PUBLICATION_ID` are needed only when The Village Brief uses native subscriptions. Keep them in Lovable's secrets, never in code.
14. **Board and asebs.com (B13, B14).** Record the Board's adoption of the governance structure, and remove any separate Summit Advisory Board from asebs.com.
