# The Village Brief: operations

The approved plan is in `docs/reports/ASEB_VILLAGE_BRIEF_PLAN.md`. This page lists the recurring steps. Nothing here changes a production setting without the authority named.

## Before subscriptions open

All of these must be true before the Founder opens the gate. Until then the gate stays closed and no address is collected.

1. The Privacy Notice, including the Village Brief section, is approved and published, and the subscribe form links to it.
2. An Information Officer is appointed and registered with the Information Regulator.
3. The consent wording in `src/lib/brief/brief.ts` is approved. If it changes, `BRIEF_CONSENT_VERSION` changes too.
4. beehiiv's data processing terms are reviewed, and the basis for transfer to the United States is recorded.
5. Migration `0015_village_brief.sql` is applied after a verified backup.
6. The project owner designates the gate owner from the database console:

   ```sql
   INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '<Founder account id>')
   ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, designated_at = now();
   ```

7. The server secrets `BEEHIIV_API_KEY` and `BEEHIIV_PUBLICATION_ID` are added in Lovable Cloud. Never paste a key into chat, code or a document.
8. In beehiiv, double opt in is on, and the recommendation network, boosts, the ad network and the beehiiv hosted website (or its indexing) are switched off.
9. Sally's account holds the Secretariat administrator role, so she can handle consent requests.

## Each issue (fortnightly)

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

## Closing subscriptions

Any Secretariat administrator can close the gate from `/editorial` → Village Brief. Only the Founder can reopen it.
