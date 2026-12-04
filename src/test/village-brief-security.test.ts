// @vitest-environment node
// Migration 0015: The Village Brief. The gate is closed by default and only the designated gate
// owner (the Founder) can open it. While it is closed no address can be stored by any route.
// The consent record has no link to accounts or members, and nothing writes to it except the
// server's subscribe function. Issues are editorial content that only editors write and publish.
import { beforeAll, describe, expect, it } from "vitest";
import { asRole, asService, createDatabase, type Db } from "./db-harness";

const FOUNDER = "11111111-1111-1111-1111-111111111111";
const ADMIN = "22222222-2222-2222-2222-222222222222";
const EDITOR = "33333333-3333-3333-3333-333333333333";
const MODERATOR = "44444444-4444-4444-4444-444444444444";
const MEMBER = "55555555-5555-5555-5555-555555555555";

let db: Db;
const as = (uid: string, sql: string) => asRole(db, "authenticated", uid, sql);
const anon = (sql: string) => asRole(db, "anon", "", sql);
const service = (sql: string) => asService(db, sql);
const gate = async () => (await db.query<{ value: string }>(`SELECT value FROM public.platform_settings WHERE key = 'village_brief_subscriptions'`)).rows[0]!.value;
const consent = (email: string, source = "/newsletter") => service(`SELECT public.village_brief_record_consent('${email}', 'draft-2026-12', '${source}') AS id`);
const consentCount = async () => (await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM public.newsletter_consents`)).rows[0]!.n;

beforeAll(async () => {
  // Migration 0021 makes public subscriptions permanent. These tests exercise the original gate
  // behaviour up to migration 0020; the permanent rule has its own latest-schema test.
  db = await createDatabase({ stopBefore: "0021" });
  await db.exec(`
    INSERT INTO auth.users (id, email, email_confirmed_at, raw_user_meta_data) VALUES
      ('${FOUNDER}', 'founder@example.org', now(), '{"name":"Founder Person"}'),
      ('${ADMIN}', 'admin@example.org', now(), '{"name":"Admin Person"}'),
      ('${EDITOR}', 'editor@example.org', now(), '{"name":"Editor Person"}'),
      ('${MODERATOR}', 'moderator@example.org', now(), '{"name":"Moderator Person"}'),
      ('${MEMBER}', 'member@example.org', now(), '{"name":"Amina Member"}');
    INSERT INTO public.secretariat_roles (user_id, role) VALUES
      ('${FOUNDER}', 'secretariat_admin'), ('${ADMIN}', 'secretariat_admin'), ('${EDITOR}', 'editor'), ('${MODERATOR}', 'moderator');
  `);
}, 60_000);

describe("the gate, closed by default", () => {
  it("starts closed, with no gate owner designated", async () => {
    expect(await gate()).toBe("closed");
    expect((await anon(`SELECT public.village_brief_open() AS open`)).rows).toEqual([{ open: false }]);
    expect((await db.query(`SELECT * FROM public.village_brief_gate_owner`)).rows).toEqual([]);
  });

  it("stores no address by any route while closed", async () => {
    expect((await consent("reader@example.org")).error).toMatch(/not open/);
    expect((await anon(`SELECT public.village_brief_record_consent('reader@example.org', 'draft-2026-12', '/newsletter')`)).error).toMatch(/permission denied/);
    expect((await as(MEMBER, `SELECT public.village_brief_record_consent('reader@example.org', 'draft-2026-12', '/newsletter')`)).error).toMatch(/permission denied/);
    expect((await anon(`INSERT INTO public.newsletter_consents (email, consent_version, source_page) VALUES ('a@example.org', 'v1', '/newsletter')`)).error).toMatch(/permission denied/);
    expect((await as(FOUNDER, `INSERT INTO public.newsletter_consents (email, consent_version, source_page) VALUES ('a@example.org', 'v1', '/newsletter')`)).error).toMatch(/permission denied/);
    expect((await service(`INSERT INTO public.newsletter_consents (email, consent_version, source_page) VALUES ('a@example.org', 'v1', '/newsletter')`)).error).toMatch(/permission denied/);
    expect(await consentCount()).toBe(0);
  });

  it("cannot be opened by anyone before a gate owner is designated", async () => {
    for (const uid of [FOUNDER, ADMIN]) expect((await as(uid, `SELECT public.village_brief_set_gate(true)`)).error).toMatch(/Only the Founder/);
    expect(await gate()).toBe("closed");
  });

  it("keeps the gate owner out of reach of every application role", async () => {
    for (const run of [anon, (s: string) => as(FOUNDER, s), service]) {
      expect((await run(`SELECT * FROM public.village_brief_gate_owner`)).error).toMatch(/permission denied/);
      expect((await run(`INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '${ADMIN}')`)).error).toMatch(/permission denied/);
    }
  });
});

describe("only the Founder opens the gate", () => {
  beforeAll(async () => {
    // The project owner designates the Founder from the database console.
    await db.exec(`INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '${FOUNDER}')`);
  });

  it("refuses every other account and the service role, by any route", async () => {
    for (const uid of [ADMIN, EDITOR, MODERATOR, MEMBER]) {
      expect((await as(uid, `SELECT public.village_brief_set_gate(true)`)).error, uid).toMatch(/Only/);
      for (const mode of ["embedded", "hosted", "native"]) {
        expect((await as(uid, `SELECT public.village_brief_set_mode('${mode}')`)).error, `${uid} ${mode}`).toMatch(/Only/);
        await as(uid, `UPDATE public.platform_settings SET value = '${mode}' WHERE key = 'village_brief_subscriptions'`);
      }
    }
    expect((await anon(`SELECT public.village_brief_set_gate(true)`)).error).toMatch(/permission denied/);
    expect((await service(`UPDATE public.platform_settings SET value = 'embedded' WHERE key = 'village_brief_subscriptions'`)).error).toMatch(/Only the Founder/);
    expect((await service(`DELETE FROM public.platform_settings WHERE key = 'village_brief_subscriptions'`)).error).toMatch(/cannot be removed/);
    expect(await gate()).toBe("closed");
  });

  it("refuses the Founder's account without the Secretariat administrator role", async () => {
    await db.exec(`DELETE FROM public.secretariat_roles WHERE user_id = '${FOUNDER}'`);
    expect((await as(FOUNDER, `SELECT public.village_brief_set_gate(true)`)).error).toMatch(/Only/);
    await db.exec(`INSERT INTO public.secretariat_roles (user_id, role) VALUES ('${FOUNDER}', 'secretariat_admin')`);
    expect(await gate()).toBe("closed");
  });

  it("lets the Founder open it, lets any administrator close it, and audits both", async () => {
    expect((await as(FOUNDER, `SELECT public.village_brief_set_gate(true) AS v`)).rows).toEqual([{ v: "native" }]);
    expect(await gate()).toBe("native");
    expect((await as(MEMBER, `SELECT public.village_brief_set_gate(false)`)).error).toMatch(/Only Secretariat administrators/);
    expect((await as(ADMIN, `SELECT public.village_brief_set_gate(false) AS v`)).rows).toEqual([{ v: "closed" }]);
    const audit = (await db.query<{ actor_id: string; value: string }>(`SELECT actor_id, detail->>'value' AS value FROM public.secretariat_audit_log WHERE action = 'village_brief_changed' ORDER BY id`)).rows;
    expect(audit).toEqual([{ actor_id: FOUNDER, value: "native" }, { actor_id: ADMIN, value: "closed" }]);
  });
});

describe("the consent record once the gate is open", () => {
  beforeAll(async () => {
    await as(FOUNDER, `SELECT public.village_brief_set_gate(true)`);
  });

  it("records a consent from the server only, normalised and pending", async () => {
    const result = await consent("  Reader@Example.org ", "/voices/a-story");
    expect(result.error).toBeNull();
    const row = (await db.query<{ email: string; provider_status: string; source_page: string; consent_version: string }>(`SELECT email, provider_status, source_page, consent_version FROM public.newsletter_consents`)).rows;
    expect(row).toEqual([{ email: "reader@example.org", provider_status: "pending", source_page: "/voices/a-story", consent_version: "draft-2026-12" }]);
    expect((await anon(`SELECT public.village_brief_record_consent('x@example.org', 'v1', '/newsletter')`)).error).toMatch(/permission denied/);
  });

  it("rejects invalid addresses, sources and consent versions", async () => {
    expect((await consent("not-an-email")).error).toBeTruthy();
    expect((await consent("ok@example.org", "https://evil.example")).error).toBeTruthy();
    expect((await service(`SELECT public.village_brief_record_consent('ok@example.org', 'Not A Version!', '/newsletter')`)).error).toBeTruthy();
  });

  it("limits repeated attempts for one address", async () => {
    await consent("repeat@example.org");
    await consent("repeat@example.org");
    await consent("repeat@example.org");
    expect((await consent("repeat@example.org")).error).toMatch(/Too many attempts/);
  });

  it("records beehiiv's answer once, from the server only", async () => {
    const id = (await db.query<{ id: string }>(`SELECT id FROM public.newsletter_consents WHERE email = 'reader@example.org'`)).rows[0]!.id;
    expect((await as(FOUNDER, `SELECT public.village_brief_record_result('${id}', 'sent', 'sub_1')`)).error).toMatch(/permission denied/);
    expect((await service(`SELECT public.village_brief_record_result('${id}', 'sent', 'sub_1')`)).error).toBeNull();
    expect((await service(`SELECT public.village_brief_record_result('${id}', 'failed', NULL)`)).error).toMatch(/No pending/);
  });

  it("is readable by Secretariat administrators only", async () => {
    expect((await anon(`SELECT * FROM public.newsletter_consents`)).error).toMatch(/permission denied/);
    for (const uid of [MEMBER, EDITOR, MODERATOR]) expect((await as(uid, `SELECT * FROM public.newsletter_consents`)).rows, uid).toEqual([]);
    expect(((await as(ADMIN, `SELECT * FROM public.newsletter_consents`)).rows.length)).toBeGreaterThan(0);
    for (const uid of [ADMIN, FOUNDER]) {
      expect((await as(uid, `UPDATE public.newsletter_consents SET withdrawn_at = now()`)).error, uid).toMatch(/permission denied/);
      expect((await as(uid, `DELETE FROM public.newsletter_consents`)).error, uid).toMatch(/permission denied/);
    }
  });

  it("stores no address again once the gate is closed", async () => {
    await as(ADMIN, `SELECT public.village_brief_set_gate(false)`);
    expect((await consent("later@example.org")).error).toMatch(/not open/);
    expect((await db.query(`SELECT 1 FROM public.newsletter_consents WHERE email = 'later@example.org'`)).rows).toEqual([]);
  });
});

describe("the monthly withdrawal check", () => {
  it("is for Secretariat administrators only", async () => {
    for (const uid of [MEMBER, EDITOR, MODERATOR]) expect((await as(uid, `SELECT public.village_brief_record_withdrawals(ARRAY['reader@example.org'])`)).error, uid).toMatch(/Only Secretariat administrators/);
    expect((await anon(`SELECT public.village_brief_record_withdrawals(ARRAY['reader@example.org'])`)).error).toMatch(/permission denied/);
  });

  it("sets withdrawn_at on matches, deletes nothing, records the check and audits it, even with the gate closed", async () => {
    const before = await consentCount();
    const result = await as(ADMIN, `SELECT public.village_brief_record_withdrawals(ARRAY[' READER@example.org', 'unknown@example.org', '']) AS n`);
    expect(result.rows).toEqual([{ n: 1 }]);
    expect(await consentCount()).toBe(before);
    expect((await db.query(`SELECT withdrawn_at IS NOT NULL AS w FROM public.newsletter_consents WHERE email = 'reader@example.org'`)).rows).toEqual([{ w: true }]);
    expect((await db.query(`SELECT checked_by, addresses_compared, withdrawals_recorded FROM public.village_brief_checks`)).rows).toEqual([{ checked_by: ADMIN, addresses_compared: 2, withdrawals_recorded: 1 }]);
    expect((await db.query(`SELECT count(*)::int AS n FROM public.secretariat_audit_log WHERE subject_type = 'withdrawal_check'`)).rows).toEqual([{ n: 1 }]);
    expect((await as(ADMIN, `SELECT public.village_brief_record_withdrawals(ARRAY['reader@example.org']) AS n`)).rows).toEqual([{ n: 0 }]);
  });
});

describe("subscribers stay separate from members", () => {
  it("has no column or foreign key linking a consent to an account, profile or record", async () => {
    const cols = (await db.query<{ column_name: string }>(`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'newsletter_consents' ORDER BY ordinal_position`)).rows.map((r) => r.column_name);
    expect(cols).toEqual(["id", "email", "consent_version", "consented_at", "source_page", "provider_status", "provider_reference", "withdrawn_at", "confirmed_at", "suppressed_at", "suppressed_reason"]);
    const fks = (await db.query(`SELECT conname FROM pg_constraint WHERE conrelid = 'public.newsletter_consents'::regclass AND contype = 'f'`)).rows;
    expect(fks).toEqual([]);
  });

  it("is never written by a trigger on accounts, profiles, applications or enquiries", async () => {
    const writers = (await db.query<{ proname: string }>(`SELECT p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.prosrc ILIKE '%INSERT INTO public.newsletter_consents%'`)).rows.map((r) => r.proname);
    expect(writers).toEqual(["village_brief_record_consent"]);
  });
});

describe("Village Brief issues", () => {
  const insertIssue = (uid: string, slug: string, extra = "") =>
    as(uid, `INSERT INTO public.content_items (kind, slug, title, body, consent_publish, consent_edit, status${extra ? ", media" : ""}) VALUES ('brief_issue', '${slug}', 'Issue', 'The first fortnight in the village (${slug}).', true, true, 'submitted'${extra ? `, ${extra}` : ""}) RETURNING id`);

  it("can only be written by editors", async () => {
    for (const uid of [MEMBER, MODERATOR]) expect((await insertIssue(uid, `issue-${uid.slice(0, 4)}`)).error, uid).toMatch(/Only editors/);
    expect((await anon(`INSERT INTO public.content_items (kind, slug, title, body, consent_publish, status) VALUES ('brief_issue', 'anon-issue', 'x', 'y', true, 'submitted')`)).error).toBeTruthy();
    expect((await insertIssue(EDITOR, "issue-one", `'[{"kind":"video_link","url":"https://youtube.com/watch?v=1"}]'::jsonb`)).error).toMatch(/attachments/);
    expect((await insertIssue(EDITOR, "issue-one")).error).toBeNull();
  });

  it("is published by an editor, never by a moderator, and then readable by visitors", async () => {
    expect((await as(MODERATOR, `UPDATE public.content_items SET status = 'published' WHERE slug = 'issue-one'`)).error).toBeTruthy();
    expect((await anon(`SELECT slug FROM public.content_items WHERE slug = 'issue-one'`)).rows).toEqual([]);
    expect((await as(EDITOR, `UPDATE public.content_items SET status = 'published' WHERE slug = 'issue-one'`)).error).toBeNull();
    expect((await anon(`SELECT slug, kind FROM public.content_items WHERE slug = 'issue-one'`)).rows).toEqual([{ slug: "issue-one", kind: "brief_issue" }]);
  });

  it("is not a community kind, so automated checks never decide it", async () => {
    expect((await db.query(`SELECT public.is_community_kind('brief_issue') AS c`)).rows).toEqual([{ c: false }]);
  });
});

describe("subscription modes (migration 0016)", () => {
  const mode = async () => (await anon(`SELECT public.village_brief_mode() AS m`)).rows[0] as { m: string };

  it("reads as closed by default and refuses unknown modes", async () => {
    await as(ADMIN, `SELECT public.village_brief_set_gate(false)`);
    expect(await mode()).toEqual({ m: "closed" });
    expect((await as(FOUNDER, `SELECT public.village_brief_set_mode('open')`)).error).toMatch(/Unknown subscription mode/);
    expect((await db.exec(`UPDATE public.platform_settings SET value = 'open' WHERE key = 'village_brief_subscriptions'`).catch((e: Error) => e))).toBeInstanceOf(Error);
  });

  it("lets only the Founder choose embedded or hosted, and any administrator close", async () => {
    for (const m of ["embedded", "hosted"]) {
      expect((await as(ADMIN, `SELECT public.village_brief_set_mode('${m}')`)).error).toMatch(/Only the Founder/);
      expect((await as(FOUNDER, `SELECT public.village_brief_set_mode('${m}') AS v`)).rows).toEqual([{ v: m }]);
      expect(await mode()).toEqual({ m });
      expect((await anon(`SELECT public.village_brief_open() AS o`)).rows).toEqual([{ o: true }]);
      expect((await as(ADMIN, `SELECT public.village_brief_set_mode('closed') AS v`)).rows).toEqual([{ v: "closed" }]);
    }
  });

  it("stores nothing in the Society's record in embedded or hosted mode", async () => {
    for (const m of ["embedded", "hosted"]) {
      await as(FOUNDER, `SELECT public.village_brief_set_mode('${m}')`);
      expect((await consent(`embedded-${m}@example.org`)).error, m).toMatch(/not open through this form/);
      expect((await db.query(`SELECT 1 FROM public.newsletter_consents WHERE email = 'embedded-${m}@example.org'`)).rows).toEqual([]);
    }
    await as(FOUNDER, `SELECT public.village_brief_set_mode('native')`);
    expect((await consent("native-mode@example.org")).error).toBeNull();
    await as(ADMIN, `SELECT public.village_brief_set_mode('closed')`);
  });

  it("audits every mode change", async () => {
    const rows = (await db.query<{ value: string }>(`SELECT detail->>'value' AS value FROM public.secretariat_audit_log WHERE subject_type = 'village_brief_subscriptions' ORDER BY id DESC LIMIT 2`)).rows;
    expect(rows).toEqual([{ value: "closed" }, { value: "native" }]);
  });
});
