// @vitest-environment node
// Migration 0019: The Village Brief sent by the Society itself through Amazon SES. Nobody is sent an
// issue unless they confirmed by email and have not unsubscribed, bounced or complained. Confirming,
// unsubscribing, suppressing and delivering are server only. Only Secretariat administrators start
// a send, only for a published issue, and never twice. Administrators see counts, never addresses.
import { beforeAll, describe, expect, it } from "vitest";
import { asRole, asService, createDatabase, type Db } from "./db-harness";

const FOUNDER = "11111111-1111-1111-1111-111111111111";
const ADMIN = "22222222-2222-2222-2222-222222222222";
const EDITOR = "33333333-3333-3333-3333-333333333333";
const MEMBER = "55555555-5555-5555-5555-555555555555";

let db: Db;
const as = (uid: string, sql: string) => asRole(db, "authenticated", uid, sql);
const anon = (sql: string) => asRole(db, "anon", "", sql);
const service = (sql: string) => asService(db, sql);
const consent = async (email: string) => (await service(`SELECT public.village_brief_record_consent('${email}', '1.1', '/newsletter') AS id`)).rows[0] as { id: string };
const idOf = async (email: string) => (await db.query<{ id: string }>(`SELECT id FROM public.newsletter_consents WHERE email = '${email}' ORDER BY consented_at DESC LIMIT 1`)).rows[0]!.id;
const issue = async (slug: string, publish: boolean) => {
  const id = (await as(EDITOR, `INSERT INTO public.content_items (kind, slug, title, body, consent_publish, consent_edit, status) VALUES ('brief_issue', '${slug}', 'Issue', 'A week in the village (${slug}).', true, true, 'submitted') RETURNING id`)).rows[0] as { id: string };
  if (publish) await as(EDITOR, `UPDATE public.content_items SET status = 'published' WHERE id = '${id.id}'`);
  return id.id;
};

beforeAll(async () => {
  db = await createDatabase();
  await db.exec(`
    INSERT INTO auth.users (id, email, email_confirmed_at, raw_user_meta_data) VALUES
      ('${FOUNDER}', 'founder@example.org', now(), '{"name":"Founder Person"}'),
      ('${ADMIN}', 'admin@example.org', now(), '{"name":"Admin Person"}'),
      ('${EDITOR}', 'editor@example.org', now(), '{"name":"Editor Person"}'),
      ('${MEMBER}', 'member@example.org', now(), '{"name":"Amina Member"}');
    INSERT INTO public.secretariat_roles (user_id, role) VALUES
      ('${FOUNDER}', 'secretariat_admin'), ('${ADMIN}', 'secretariat_admin'), ('${EDITOR}', 'editor');
    INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '${FOUNDER}');
  `);
  await as(FOUNDER, `SELECT public.village_brief_set_mode('native')`);
  for (const email of ["one@example.org", "two@example.org", "three@example.org", "never@example.org"]) await consent(email);
}, 60_000);

describe("confirming by email", () => {
  it("is server only", async () => {
    const id = await idOf("one@example.org");
    for (const run of [anon, (s: string) => as(MEMBER, s), (s: string) => as(FOUNDER, s)]) {
      expect((await run(`SELECT public.village_brief_confirm('${id}')`)).error).toMatch(/permission denied/);
    }
  });

  it("confirms a recent request once and refuses an unknown or lapsed one", async () => {
    for (const email of ["one@example.org", "two@example.org", "three@example.org"]) {
      expect((await service(`SELECT public.village_brief_confirm('${await idOf(email)}') AS ok`)).rows).toEqual([{ ok: true }]);
    }
    expect((await service(`SELECT public.village_brief_confirm('00000000-0000-0000-0000-000000000000') AS ok`)).rows).toEqual([{ ok: false }]);
    await db.exec(`UPDATE public.newsletter_consents SET consented_at = now() - interval '8 days' WHERE email = 'never@example.org'`);
    expect((await service(`SELECT public.village_brief_confirm('${await idOf("never@example.org")}') AS ok`)).rows).toEqual([{ ok: false }]);
    expect((await db.query(`SELECT email FROM public.newsletter_consents WHERE confirmed_at IS NOT NULL ORDER BY email`)).rows).toEqual([{ email: "one@example.org" }, { email: "three@example.org" }, { email: "two@example.org" }]);
  });
});

describe("unsubscribing, bounces and complaints", () => {
  it("are server only", async () => {
    const id = await idOf("one@example.org");
    expect((await anon(`SELECT public.village_brief_unsubscribe('${id}')`)).error).toMatch(/permission denied/);
    expect((await as(ADMIN, `SELECT public.village_brief_unsubscribe('${id}')`)).error).toMatch(/permission denied/);
    expect((await as(ADMIN, `SELECT public.village_brief_suppress('one@example.org', 'bounce')`)).error).toMatch(/permission denied/);
  });

  it("refuses an unknown reason", async () => {
    expect((await service(`SELECT public.village_brief_suppress('one@example.org', 'dislike')`)).error).toMatch(/Invalid reason/);
  });

  it("treats a complaint as unsubscribing as well", async () => {
    await consent("complains@example.org");
    await service(`SELECT public.village_brief_confirm('${await idOf("complains@example.org")}')`);
    expect((await service(`SELECT public.village_brief_suppress(' Complains@Example.org ', 'complaint') AS n`)).rows).toEqual([{ n: 1 }]);
    const row = (await db.query<{ w: boolean; r: string }>(`SELECT withdrawn_at IS NOT NULL AS w, suppressed_reason AS r FROM public.newsletter_consents WHERE email = 'complains@example.org'`)).rows;
    expect(row).toEqual([{ w: true, r: "complaint" }]);
  });

  it("never lets a withdrawn or suppressed address be confirmed again by an old link", async () => {
    expect((await service(`SELECT public.village_brief_confirm('${await idOf("complains@example.org")}') AS ok`)).rows).toEqual([{ ok: false }]);
  });
});

describe("counts for the workspace", () => {
  it("are for Secretariat administrators only, and never addresses", async () => {
    expect((await as(EDITOR, `SELECT * FROM public.village_brief_counts()`)).error).toMatch(/Only Secretariat administrators/);
    expect((await anon(`SELECT * FROM public.village_brief_counts()`)).error).toBeTruthy();
    expect((await as(ADMIN, `SELECT * FROM public.village_brief_counts()`)).rows).toEqual([{ active: 3, awaiting_confirmation: 0, withdrawn: 1, suppressed: 1 }]);
  });
});

describe("sending an issue", () => {
  let draft: string;
  let published: string;
  let sendId: string;

  beforeAll(async () => {
    draft = await issue("draft-issue", false);
    published = await issue("first-issue", true);
  });

  it("is started only by a Secretariat administrator, only for a published issue", async () => {
    expect((await as(EDITOR, `SELECT public.village_brief_start_send('${published}')`)).error).toMatch(/Only Secretariat administrators/);
    expect((await as(MEMBER, `SELECT public.village_brief_start_send('${published}')`)).error).toMatch(/Only Secretariat administrators/);
    expect((await anon(`SELECT public.village_brief_start_send('${published}')`)).error).toBeTruthy();
    expect((await as(ADMIN, `SELECT public.village_brief_start_send('${draft}')`)).error).toMatch(/Only a published Brief issue/);
  });

  it("queues every confirmed, active address once, and audits the send", async () => {
    // A second confirmed record for the same address still means one email.
    await consent("one@example.org");
    await db.exec(`UPDATE public.newsletter_consents SET confirmed_at = now() WHERE email = 'one@example.org'`);
    const started = await as(ADMIN, `SELECT public.village_brief_start_send('${published}') AS id`);
    expect(started.error).toBeNull();
    sendId = (started.rows[0] as { id: string }).id;
    expect((await as(ADMIN, `SELECT recipients, completed_at FROM public.village_brief_sends`)).rows).toEqual([{ recipients: 3, completed_at: null }]);
    expect((await db.query(`SELECT detail->>'recipients' AS n FROM public.secretariat_audit_log WHERE subject_type = 'issue_send'`)).rows).toEqual([{ n: "3" }]);
  });

  it("never sends the same issue twice", async () => {
    expect((await as(FOUNDER, `SELECT public.village_brief_start_send('${published}')`)).error).toMatch(/already been sent/);
  });

  it("keeps deliveries and their addresses away from every signed-in role", async () => {
    expect((await as(ADMIN, `SELECT * FROM public.village_brief_deliveries`)).error).toMatch(/permission denied/);
    expect((await as(EDITOR, `SELECT * FROM public.village_brief_sends`)).rows).toEqual([]);
    expect((await as(ADMIN, `SELECT * FROM public.village_brief_next_deliveries('${sendId}', 10)`)).error).toMatch(/permission denied/);
  });

  it("skips anyone who unsubscribed after the send started, and completes when nothing is queued", async () => {
    await service(`SELECT public.village_brief_unsubscribe('${await idOf("two@example.org")}')`);
    const batch = (await service(`SELECT * FROM public.village_brief_next_deliveries('${sendId}', 10)`)).rows as { consent_id: string; email: string }[];
    expect(batch.map((r) => r.email).sort()).toEqual(["one@example.org", "three@example.org"]);
    expect((await as(ADMIN, `SELECT public.village_brief_record_delivery('${sendId}', '${batch[0]!.consent_id}', 'sent', 'm1')`)).error).toMatch(/permission denied/);
    expect((await service(`SELECT public.village_brief_record_delivery('${sendId}', '${batch[0]!.consent_id}', 'sent', 'm1')`)).error).toBeNull();
    expect((await service(`SELECT public.village_brief_record_delivery('${sendId}', '${batch[0]!.consent_id}', 'failed', NULL)`)).error).toMatch(/No queued delivery/);
    expect((await as(ADMIN, `SELECT completed_at IS NULL AS open FROM public.village_brief_sends`)).rows).toEqual([{ open: true }]);
    await service(`SELECT public.village_brief_record_delivery('${sendId}', '${batch[1]!.consent_id}', 'failed', NULL)`);
    expect((await as(ADMIN, `SELECT completed_at IS NULL AS open FROM public.village_brief_sends`)).rows).toEqual([{ open: false }]);
    expect((await db.query(`SELECT status, count(*)::int AS n FROM public.village_brief_deliveries GROUP BY status ORDER BY status`)).rows).toEqual([{ status: "failed", n: 1 }, { status: "sent", n: 1 }, { status: "skipped", n: 1 }]);
  });
});

describe("subscribers stay separate from members", () => {
  it("adds no column or foreign key linking a consent or delivery to an account", async () => {
    const cols = (await db.query<{ table_name: string; column_name: string }>(`SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name IN ('newsletter_consents', 'village_brief_deliveries') AND column_name ~ '(user|account|profile|member)'`)).rows;
    expect(cols).toEqual([]);
  });
});
