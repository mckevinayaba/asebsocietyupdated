# ASEB Circles: where preferences are treated as membership, and the Phase 1b correction

Status: documentation for Phase 1b. Nothing is changed in Phase 1a. No record is deleted, and no existing record is presented as confirmed participation or as evidence of operating communities of practice.

## Where the contradiction lives

| Place | What it does today | Why it conflicts |
| --- | --- | --- |
| `public.circle_memberships` (migration 0001) | One row per person per Circle key | The table name and purpose say "membership", but no Circle, facilitator or approval exists |
| `sync_circle_interest()` trigger (migration 0005) | After every `/communities` preference submission, deletes the person's rows and inserts one per selected region, language and group | An expression of interest becomes a membership row automatically |
| Policies "Join own circles" and "Leave own circles" (migration 0001) | Any signed-in person can insert or delete their own rows | Self-service join with no approval |
| `updateCircleMembership` in `src/lib/member.functions.ts` (lines 37 to 41) | The `/app` Circles tab adds or removes rows directly | Same as above, through the interface |
| `/app` Circles tab (`src/pages/AppShell.tsx`, lines 105 to 130) | Shows "N Circle selections saved" with save and remove buttons | Wording is correct ("preference", "selection"), but the data is stored as membership |
| `getMemberData` (`src/lib/member.functions.ts`, line 20) | Returns `circles` from `circle_memberships` | A later interface could present these as memberships |
| Secretariat (`src/lib/secretariat.functions.ts` line 28, `src/lib/secretariat.ts` lines 65 to 138, `src/pages/Secretariat.tsx` lines 77 and 149) | Shows "Circle selections" per person, an "Accounts with Circles" count, and a `circle_selections` column in the people export | The count reads as participation |
| Policy "Secretariat reads circle selections" (migration 0006) | The Secretariat reads every row | Correct access, misleading meaning |
| `src/dev/secretariat-demo.tsx` | Demonstration rows | Development only, never shipped |
| `programme_interests` with `inquiry_type = 'circle_preferences'` (`src/lib/eoi.ts` line 22) | Stores the original preference submission | This is the correct interest record and stays |

## Minimal correction for Phase 1b (for approval then)

1. **Rename the meaning, keep the data.** Create a `circle_interests` view or table holding the current `circle_memberships` rows as **interests**, with their timestamps. Do not delete the existing rows until the change has been verified, and back them up first.
2. **Stop automatic membership.** Change `sync_circle_interest()` to write interests, not memberships.
3. **Close self-service joining.** Drop the "Join own circles" policy for membership, and keep a self-service path for interests only.
4. **Model real Circles.** Add a `circles` table with status (proposed, forming, operating, paused), a named facilitator and a backup facilitator, and a review date. A membership table then records memberships approved by the facilitator or Secretariat.
5. **Correct the reporting.** Rename "Accounts with Circles" to "Accounts with Circle interests", rename the export column, and never count interests as participation.
6. **Tests.** Saving preferences creates interest records and never membership. Members cannot insert membership rows. Existing interests survive the migration unchanged.

Prerequisites: an approved Privacy Notice and Information Officer (B3) before any Circle application form collects new information, and named facilitators for each pilot Circle.
