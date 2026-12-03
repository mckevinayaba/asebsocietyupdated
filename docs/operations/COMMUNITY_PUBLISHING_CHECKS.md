# Community publishing: owner checks, privacy actions and interim safeguard

For the Founder & Chief Executive Officer and the Secretariat. Nothing here changes a production setting by itself.

## 1. Verify the live mode and the key

Once the `phase1a/publishing-status` branch is merged and published:

1. Sign in with a Secretariat administrator, editor or moderator account.
2. Open `/editorial` and choose **Settings**. The panel shows:
    - **Mode in force:** Pre-moderated, or Automated with people handling exceptions.
    - **Moderation service key on the server:** Configured or Not configured. Only its presence is reported. The value is never displayed, returned, stored in the browser or logged.
    - **Waiting in checking now**, plus the last seven days' automatic publications and failed checks.
3. If the panel says "Automated mode is on but the moderation key is not configured", contributions cannot publish and stay private. Apply the interim safeguard below, or configure the key.

Before the branch is merged:

- **Mode.** `/editorial`, then Settings. The button that is filled in shows the current mode.
- **Key.** In Lovable, open Cloud, then Secrets. Check that a secret named `OPENAI_API_KEY` exists. Lovable lists secret names, not values. Do not open, copy or paste the value anywhere.
- **Stuck contributions.** `/editorial`, then Community exceptions, then "Checks that did not finish". Any item listed has not been published.
- **Publishing in practice.** With a staff test account, publish a short, ordinary update in The Field. It should appear within seconds. If it shows "Saved privately. Not published yet", the check failed. Withdraw the test post afterwards.

## 2. Outstanding requirements (not satisfied by technical controls)

| Requirement | Why it applies | Status |
| --- | --- | --- |
| Privacy Notice approved and published (B3) | Accounts, profiles, applications, enquiries and contributions are already collected. Automated moderation sends contribution content to an external processor | Draft in `docs/legal/PRIVACY_NOTICE_DRAFT.md` |
| Information Officer appointed and registered with the Information Regulator | Required of a responsible party under POPIA | Completed, confirmed by the Founder on 3 December 2026 |
| Cross-border transfer basis (POPIA section 72) for OpenAI processing in the United States | Contribution text and photographs are sent to OpenAI | Not confirmed. Check OpenAI's current data usage and retention terms for the Moderation API |
| Operator agreement or terms review for OpenAI (POPIA sections 20 and 21) | OpenAI processes personal information on the Society's behalf | Not reviewed |
| Contributor Terms (B4) | Licence, consent and withdrawal for contributions | Draft |
| Community Guidelines, formal version | The engine enforces rules the public must be able to read | Working summary only |
| Editorial and Moderation Policy (B10) | Escalation, appeals, account responses and retention | Draft |
| Retention period for moderation records | Assessments, appeals and restrictions are kept | Proposed 24 months, not approved |

None of these is legal advice, and nothing on the platform claims compliance.

## 3. Interim safeguard, for approval

If the Founder decides automated processing cannot yet operate responsibly, the least disruptive safeguard is the existing **pre-moderated** mode:

- **How:** `/editorial`, then Settings, then Pre-moderated. It is one click, takes effect immediately and is recorded in the audit log.
- **Effect:**
    - New community contributions wait for a moderator, and no content is sent to OpenAI.
    - Published content is unaffected.
    - The moderation engine, its tests, reporting, appeals and account restrictions stay in place, unchanged.
    - The Progress register updates itself to describe pre-moderated publishing.
- **Reversal:** choose Automated in the same panel once the conditions are met. The server refuses this while the key is missing.
- **Items already waiting in checking:** a moderator opens each one in Community exceptions and decides it by hand.

This setting is not changed without the Founder's explicit authorisation.
