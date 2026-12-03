# ASEB Society platform: instructions for Claude Code

Read `AGENTS.md` first. It is shared with Lovable and its rules apply here too. Then read the documents in `docs/`, which are the institutional source of truth.

## Workflow

Claude Code → GitHub → Lovable. Lovable is connected to `main`. Work on a feature branch, open a pull request, and let the owner merge. Never force push, rebase or amend pushed commits, because that rewrites history on Lovable's side. A GitHub push is not a Lovable sync and a preview is not a production release. Say so plainly in every report.

Database changes are hand written SQL in `drizzle/migrations/`, registered in `drizzle/migrations/meta/_journal.json`. They are prepared in the repository and applied to Lovable Cloud by the project owner after a verified backup. This session has no access to the production database. Never claim a migration is applied unless the owner confirms it.

## Commands

- `npm test` runs every test, including `src/test/database-security.test.ts`, which applies all migrations to an in-memory PostgreSQL and checks access rules as visitors, members and Secretariat roles. Run it after any migration change.
- `npx tsc --noEmit -p .` type checks. `npx vite build` builds for production.
- `npm run sitemap` regenerates `public/sitemap.xml` after adding public routes or registry records.
- `npm run lint` reports many pre-existing Prettier formatting errors. Do not mass reformat files Lovable also edits.

## Architecture in one screen

- Public pages render inside `src/components/Layout.tsx`: application bar, contextual tabs, content, footer and persistent mobile bottom navigation. Navigation for every surface comes from `src/content/navigation.ts`.
- The institutional argument lives in `src/content/case.ts`. Statistics are published only when `verified` is true.
- Continental data lives in `src/content/continent.ts`. Representation appears only when confirmed in `src/content/institution.ts`.
- Progress statuses live in `src/content/progress.ts`. Update them with every release.
- The five knowledge products (The Field, the Playbook, ASEB Voices, Ask the Village, State of the Field) share one content model. Read `docs/LIVING_VILLAGE.md` before touching them. Community data is reached through `src/lib/community-data.ts` (reads) and `src/lib/community.functions.ts` (writes, with the user's own token).
- `/editorial` is the editorial and moderation workspace. Roles: secretariat_admin, secretariat_reviewer, editor, moderator. Its Community exceptions and Account standing views handle escalations, appeals, unfinished checks and account responses.
- Community publishing (migration 0011): in `automated` mode, posts, articles, questions, answers and opportunities enter the private `checking` state and are decided by the moderation engine (`src/lib/moderation/`: rules, media checks, OpenAI Moderation API, pipeline; `engine.server.ts` wires the service role). The only route out of `checking` is `moderation_record_decision()`, executable by the service role alone. Never let a browser set `published`, never publish when a check fails, never send account or profile data to the moderation service, never import `engine.server.ts` or the service role into client code, and never restrict content for criticism or sentiment. Stories, Playbook contributions and research always keep editorial review. `src/test/moderation-security.test.ts` and `src/test/moderation-engine.test.ts` enforce this.
- The Village Brief subscription modes (migration 0016): closed, embedded, hosted, native, chosen by the Founder only. Only `BriefSubscription` on `/newsletter` may load beehiiv's script, and only in embedded mode. Invitations (`BriefInvite`) are links, never forms or scripts. Nothing shows until `privacyNoticePath` is set. Keep `attributionEnabled` false unless approved. `src/test/village-brief-embed.test.ts` enforces this.
- The Village Brief (migration 0015, `/newsletter`): issues are the editorial kind `brief_issue`. Subscribing goes through `subscribeToBrief` only, which records consent with `village_brief_record_consent()` (service role, refused while the gate is closed) before calling beehiiv with `double_opt_in_override: "on"`. Never subscribe anyone automatically, never link `newsletter_consents` to accounts, never import `beehiiv.server.ts` statically or into client code, never add a popup, and never open the gate in code: only the designated gate owner can. `src/test/village-brief-security.test.ts` and `src/test/village-brief.test.ts` enforce this.
- The Village Brief sent by the Society (migration 0019): native mode keeps the list on the platform and sends through the Society's own Amazon SES account (af-south-1) from brief@asebsociety.org. Nobody receives an issue without confirming by email, every issue carries one-click unsubscribe and the postal address, and nothing tracks opens or clicks. Only `src/lib/brief/ses.server.ts` reads the AWS keys, `BRIEF_LINK_SECRET` and `BRIEF_SNS_KEY`, and it is imported only dynamically from server code. Keep `briefChannels.nativeNoticeApproved` false until the Founder approves Privacy Notice 1.1, and never send an issue twice or to anyone unconfirmed. `src/test/village-brief-sending.test.ts` and `src/test/village-brief-email.test.ts` enforce this.
- The Lexicon (migration 0014, `/playbook/lexicon`) is part of the Playbook, not a sixth product. Editors publish it through `lexicon_publish_version()`, which keeps the public version live until a replacement is published and refuses stale publishes. Never let the moderation engine or a browser publish a definition, never import `scripts/lexicon-terms.mjs` into `src/`, never put term slugs in the sitemap before publication, and keep the `lexicon_suggestions` gate closed until the Founder approves. `src/test/lexicon-security.test.ts` and `src/test/lexicon-content.test.ts` enforce this.
- The Village Illustrated (`/illustrated`, `src/content/illustrated.ts`, `src/components/illustrated/`) is an evergreen editorial collection of illustrated lessons placed in matching page sections, not a sixth product. No Summit dates, editions or event promotion, no real people, organisations or invented figures, colour tokens only, and a share image in `public/og/illustrated/` for every piece. Place pieces only where they fill a real gap, or use `layout="band"` so no column is left empty. The first drawings are interim line art by ASEB Society, to be replaced by commissioned work. `src/test/village-illustrated.test.ts` enforces this.
- The Secretariat workspace is `/secretariat`. Security is enforced by row level security and the parameterless `is_secretariat()` function, not by the route guard.
- `src/dev/` and `/preview/*` are development only and are removed from production builds.

## Non negotiables

- Four pillars, never more without approval: ASEB Summit & Awards, ASEB Circles, ASEB Academy, ASEB Field Lab. The five knowledge products are not pillars.
- Governance: one institution, one governing Board, four pillars, clear executive accountability, specialist support where necessary, independent awards assessment. The Summit & Awards is the flagship programme of ASEB Society, never a separately governed institution. Never reintroduce a Summit (and Awards) Advisory Board, a three layer model, an Advisory Council placeholder or "Advisory Board Member" titles. Read `docs/GOVERNANCE.md`.
- Tagline: It Takes a Village. Economic ambition: Stronger ecosystems. Stronger economies. Mandate: We advance ecosystem building as a professional practice and a recognised profession, strengthening the people, institutions and systems that make entrepreneurship possible across Africa. The Founder is Founder & Chief Executive Officer.
- Naming: ASEB is the Africa Startup Ecosystem Builders Summit & Awards. ASEB Society is the institution, officially launched on 21 October 2026. Never use ASEB alone to mean the Society. The framework is the ASEB Society Framework.
- Public narrative independence: the Society's case rests on its own founding purpose (since 2022) and the needs of the professional field. Never name, compare with or cite the closure of another organisation (ANDE, USAID or any other) to justify it. The landscape analysis in the internal Organisational Profile stays internal and is never published. Proposition copy lives in `src/content/proposition.ts`. `src/test/institutional-narrative.test.ts` enforces this.
- Own voice: the platform presents ideas in ASEB Society's own words. Never name Kauffman, ESHIP or the outside programmes, papers and authors whose thinking informed the work, and never publish quotations from them. Reframe the idea in the Society's voice instead (`src/content/practice-notes.ts`). `src/test/institutional-narrative.test.ts` enforces this.
- No accreditation, certification, designation, council or advisory body is presented unless approved. Forms of standing are listed in `standing` and kept distinct.
- ASEB Voices is the only storytelling brand. Founders' Voices is a category. Never create a separate Founder Voices or Stories from the Field product.
- Never read or expose `content_items.author_id` outside the database. Use `content_authors()`.
- No sequential number badges, no emoji, no third party branding or social login, no generic icon grids. The only icons are the original line icons in `src/components/shell/Icons.tsx`, always with a label or accessible name.
- Never present planned work as delivered. Never invent people, testimonials, counts, funding, staff or impact.
- Nominations, recognitions, Field Registry records, registered accounts, approved members, Country Partners and Ambassadors are different things. Never conflate them.
- No Ecosystem Tax framing on the public platform.
- Every photograph is authentic ASEB photography credited "Photo: ASEB Society". If an edition year is unknown, the caption says so.
- Colours come from tokens in `src/styles.css`. No hardcoded hex values in components.
- Copy style: no em dashes, no semicolons in prose, minimal hyphens, British spelling.
