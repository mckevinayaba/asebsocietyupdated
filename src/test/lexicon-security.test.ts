// @vitest-environment node
// Migration 0014: the Lexicon inside the Playbook. Public readers see published working references
// only, never internal identifiers, notes or unpublished text. Only editors change it, through
// locked functions. Suggestions stay behind a privacy gate that is closed by default, and the
// moderation engine can never publish them.
import { beforeAll, describe, expect, it } from "vitest";
import { asRole, createDatabase, type Db } from "./db-harness";

const ADMIN = "11111111-1111-1111-1111-111111111111";
const EDITOR = "22222222-2222-2222-2222-222222222222";
const MODERATOR = "33333333-3333-3333-3333-333333333333";
const MEMBER = "44444444-4444-4444-4444-444444444444";
const OTHER = "55555555-5555-5555-5555-555555555555";

let db: Db;
const as = (uid: string, sql: string) => asRole(db, "authenticated", uid, sql);
const anon = (sql: string) => asRole(db, "anon", "", sql);
const termId = async (slug: string) => ((await db.query<{ id: string }>(`SELECT id FROM public.lexicon_terms WHERE slug = '${slug}'`)).rows[0]!.id);
const setGate = (value: string) => db.exec(`UPDATE public.platform_settings SET value = '${value}' WHERE key = 'lexicon_suggestions'`);
const suggest = (uid: string, slug: string, status = "submitted", extra = "") =>
  as(uid, `INSERT INTO public.content_items (kind, slug, title, body, consent_publish, status${extra ? ", media" : ""}) VALUES ('lexicon_suggestion', '${slug}', 'Community of practice', 'A clearer example would help practitioners in rural areas (${slug}).', true, '${status}'${extra ? `, ${extra}` : ""}) RETURNING id`);

beforeAll(async () => {
  db = await createDatabase();
  await db.exec(`
    INSERT INTO auth.users (id, email, email_confirmed_at, raw_user_meta_data) VALUES
      ('${ADMIN}', 'admin@example.org', now(), '{"name":"Admin Person"}'),
      ('${EDITOR}', 'editor@example.org', now(), '{"name":"Editor Person"}'),
      ('${MODERATOR}', 'moderator@example.org', now(), '{"name":"Moderator Person"}'),
      ('${MEMBER}', 'member@example.org', now(), '{"name":"Amina Member"}'),
      ('${OTHER}', 'other@example.org', now(), '{"name":"Kofi Other"}');
    INSERT INTO public.secretariat_roles (user_id, role) VALUES ('${ADMIN}', 'secretariat_admin'), ('${EDITOR}', 'editor'), ('${MODERATOR}', 'moderator');
  `);
}, 60_000);

describe("seed and public reading", () => {
  it("seeds the 14 approved foundational terms as drafts, each with a ready version 1, nothing published", async () => {
    const rows = (await db.query<{ slug: string; status: string; published_version: number | null }>(`SELECT slug, status, published_version FROM public.lexicon_terms ORDER BY slug`)).rows;
    expect(rows).toHaveLength(14);
    expect(rows.every((r) => r.status === "draft" && r.published_version === null)).toBe(true);
    expect((await db.query(`SELECT count(*)::int AS n FROM public.lexicon_term_versions WHERE version = 1 AND state = 'ready'`)).rows).toEqual([{ n: 14 }]);
    expect((await anon(`SELECT * FROM public.lexicon_public_terms('en')`)).rows).toEqual([]);
  });
  it("never lets visitors or members read the tables directly", async () => {
    for (const table of ["lexicon_terms", "lexicon_term_versions", "lexicon_concepts", "lexicon_term_chapters"]) {
      expect((await anon(`SELECT * FROM public.${table}`)).error, table).toMatch(/permission denied/);
      expect((await as(MEMBER, `SELECT * FROM public.${table}`)).rows, table).toEqual([]);
      expect((await as(MODERATOR, `SELECT * FROM public.${table}`)).rows, table).toEqual([]);
    }
    expect((await as(EDITOR, `SELECT count(*)::int AS n FROM public.lexicon_terms`)).rows).toEqual([{ n: 14 }]);
  });
  it("refuses every change from anyone who is not an editor", async () => {
    const id = await termId("impact");
    for (const uid of [MEMBER, MODERATOR]) {
      expect((await as(uid, `SELECT public.lexicon_publish_version('${id}', 1, NULL)`)).error).toMatch(/Only editors/);
      expect((await as(uid, `SELECT public.lexicon_create_version('${id}', '{"definition":"An unauthorised definition"}')`)).error).toMatch(/Only editors/);
      expect((await as(uid, `SELECT public.lexicon_set_status('${id}', 'working_reference', NULL)`)).error).toMatch(/Only editors/);
      expect((await as(uid, `SELECT public.lexicon_save_draft('${id}', 1, '{"definition":"Changed by a non-editor"}', true)`)).error).toMatch(/Only editors/);
    }
    expect((await anon(`SELECT public.lexicon_publish_version('${id}', 1, NULL)`)).error).toMatch(/permission denied/);
    expect((await as(EDITOR, `UPDATE public.lexicon_terms SET status = 'working_reference' WHERE id = '${id}'`)).error).toMatch(/permission denied/);
    expect((await as(EDITOR, `DELETE FROM public.lexicon_terms WHERE id = '${id}'`)).error).toMatch(/permission denied/);
  });
  it("never exposes a term through a status change before a version is published", async () => {
    expect((await as(EDITOR, `SELECT public.lexicon_set_status('${await termId("outcome")}', 'working_reference', NULL)`)).error).toMatch(/Publish a version before/);
    expect((await anon(`SELECT slug FROM public.lexicon_public_terms('en')`)).rows).toEqual([]);
  });
});

describe("publishing and version history", () => {
  let id = "";
  beforeAll(async () => { id = await termId("ecosystem-building"); });

  it("publishes a version, then shows only public fields", async () => {
    expect((await as(EDITOR, `SELECT public.lexicon_publish_version('${id}', 1, NULL)`)).error).toBeNull();
    expect((await anon(`SELECT slug FROM public.lexicon_public_terms('en')`)).rows).toEqual([]);
    expect((await as(EDITOR, `SELECT public.lexicon_set_status('${id}', 'working_reference', '2027-11-30')`)).error).toBeNull();
    const row = (await anon(`SELECT * FROM public.lexicon_public_terms('en')`)).rows[0]!;
    expect(row["slug"]).toBe("ecosystem-building");
    expect(row["definition"]).toMatch(/^The deliberate and sustained work/);
    expect(row["chapters"]).toEqual(["understanding-ecosystems"]);
    for (const key of ["editorial_note", "editor_id", "based_on", "id", "term_id", "concept_id"]) expect(Object.keys(row)).not.toContain(key);
  });
  it("keeps the public version available while a replacement is drafted, with consecutive numbers", async () => {
    expect((await as(EDITOR, `SELECT public.lexicon_create_version('${id}', '{"definition":"A replacement definition still being drafted.","editorial_note":"Private note"}') AS v`)).rows).toEqual([{ v: 2 }]);
    expect((await as(EDITOR, `SELECT public.lexicon_create_version('${id}', '{"definition":"A third draft for later."}') AS v`)).rows).toEqual([{ v: 3 }]);
    expect((await anon(`SELECT version, definition FROM public.lexicon_public_terms('en')`)).rows[0]!["version"]).toBe(1);
    expect(JSON.stringify((await anon(`SELECT * FROM public.lexicon_public_history('ecosystem-building')`)).rows)).not.toMatch(/still being drafted|Private note|third draft/);
  });
  it("publishes atomically and refuses a stale publication", async () => {
    expect((await as(EDITOR, `SELECT public.lexicon_publish_version('${id}', 2, NULL)`)).error).toMatch(/Another version was published/);
    expect((await as(EDITOR, `SELECT public.lexicon_publish_version('${id}', 2, 1)`)).error).toBeNull();
    expect((await anon(`SELECT version FROM public.lexicon_public_terms('en')`)).rows).toEqual([{ version: 2 }]);
    expect((await anon(`SELECT version, current FROM public.lexicon_public_history('ecosystem-building')`)).rows).toEqual([{ version: 2, current: true }, { version: 1, current: false }]);
    expect((await db.query(`SELECT count(*)::int AS n FROM public.lexicon_term_versions WHERE term_id = '${id}' AND state = 'published'`)).rows).toEqual([{ n: 1 }]);
  });
  it("protects published history from edits and deletion", async () => {
    expect((await as(EDITOR, `SELECT public.lexicon_save_draft('${id}', 1, '{"definition":"Rewriting history is not allowed."}', false)`)).error).toMatch(/Only a draft version/);
    await expect(db.exec(`UPDATE public.lexicon_term_versions SET definition = 'Tampered after publication' WHERE term_id = '${id}' AND version = 2`)).rejects.toThrow(/cannot be changed/);
    await expect(db.exec(`DELETE FROM public.lexicon_term_versions WHERE term_id = '${id}' AND version = 1`)).rejects.toThrow(/never deleted/);
  });
  it("hides a term again without losing anything when returned to draft", async () => {
    expect((await as(EDITOR, `SELECT public.lexicon_set_status('${id}', 'draft', NULL)`)).error).toBeNull();
    expect((await anon(`SELECT slug FROM public.lexicon_public_terms('en')`)).rows).toEqual([]);
    expect((await anon(`SELECT version FROM public.lexicon_public_history('ecosystem-building')`)).rows).toEqual([]);
    expect((await db.query(`SELECT count(*)::int AS n FROM public.lexicon_term_versions WHERE term_id = '${id}'`)).rows).toEqual([{ n: 3 }]);
    await as(EDITOR, `SELECT public.lexicon_set_status('${id}', 'working_reference', NULL)`);
  });
  it("records every change in the audit log", async () => {
    expect(((await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM public.secretariat_audit_log WHERE action = 'lexicon_changed' AND actor_id = '${EDITOR}'`)).rows[0]!.n)).toBeGreaterThan(4);
  });
  it("reserves the lexicon slug in the Playbook", async () => {
    await expect(db.exec(`UPDATE public.playbook_chapters SET slug = 'lexicon' WHERE slug = 'tools-and-methods'`)).rejects.toThrow(/slug_not_reserved/);
  });
});

describe("suggestions behind the privacy gate", () => {
  it("starts closed and refuses suggestions by direct API, even as drafts", async () => {
    expect((await anon(`SELECT public.lexicon_suggestions_open() AS open`)).rows).toEqual([{ open: false }]);
    expect((await suggest(MEMBER, "closed-draft", "draft")).error).toMatch(/not open yet/);
    expect((await suggest(MEMBER, "closed-submitted")).error).toMatch(/not open yet/);
  });
  it("lets only an administrator open the gate", async () => {
    expect((await as(EDITOR, `UPDATE public.platform_settings SET value = 'open' WHERE key = 'lexicon_suggestions' RETURNING value`)).rows).toEqual([]);
    expect((await as(ADMIN, `UPDATE public.platform_settings SET value = 'open' WHERE key = 'lexicon_suggestions' RETURNING value`)).rows).toEqual([{ value: "open" }]);
    await setGate("closed");
  });
  let suggestion = "";
  it("accepts a reviewed suggestion once open, never published, never with media, never automated", async () => {
    await setGate("open");
    await db.exec(`UPDATE public.platform_settings SET value = 'automated' WHERE key = 'community_mode'`);
    expect((await suggest(MEMBER, "goes-to-checking", "checking")).error).toBeTruthy();
    expect((await suggest(MEMBER, "tries-to-publish", "published")).error).toBeTruthy();
    expect((await suggest(MEMBER, "with-media", "submitted", `'[{"kind":"video_link","url":"https://youtu.be/dQw4w9WgXcQ"}]'::jsonb`)).error).toMatch(/attachments/);
    const r = await suggest(MEMBER, "a-real-suggestion");
    expect(r.error).toBeNull();
    suggestion = r.rows[0]!["id"] as string;
    expect((await db.query(`SELECT public.is_community_kind('lexicon_suggestion') AS c`)).rows).toEqual([{ c: false }]);
    expect((await as(MODERATOR, `UPDATE public.content_items SET status = 'accepted' WHERE id = '${suggestion}'`)).error).toMatch(/need an editor/);
    expect((await as(EDITOR, `UPDATE public.content_items SET status = 'published' WHERE id = '${suggestion}'`)).error).toMatch(/never published as items/);
    expect((await as(EDITOR, `UPDATE public.content_items SET status = 'accepted' WHERE id = '${suggestion}' RETURNING status`)).rows).toEqual([{ status: "accepted" }]);
    expect((await anon(`SELECT id FROM public.content_items WHERE id = '${suggestion}'`)).rows).toEqual([]);
    await db.exec(`UPDATE public.platform_settings SET value = 'pre_moderated' WHERE key = 'community_mode'`);
  });
  it("credits contributors as they chose, without revealing account or contribution identifiers", async () => {
    await setGate("open");
    const anonymous = (await as(OTHER, `INSERT INTO public.content_items (kind, slug, title, body, consent_publish, status, attribution) VALUES ('lexicon_suggestion', 'an-anonymous-suggestion', 'Community of practice', 'Mention language communities as well as regions.', true, 'submitted', 'anonymous') RETURNING id`)).rows[0]!["id"] as string;
    await as(EDITOR, `UPDATE public.content_items SET status = 'accepted' WHERE id = '${anonymous}'`);
    const id = await termId("community-of-practice");
    expect((await as(EDITOR, `SELECT public.lexicon_save_draft('${id}', 1, '{"based_on":["${suggestion}","${anonymous}"]}', true)`)).error).toBeNull();
    await as(EDITOR, `SELECT public.lexicon_publish_version('${id}', 1, NULL)`);
    await as(EDITOR, `SELECT public.lexicon_set_status('${id}', 'working_reference', NULL)`);
    const credits = (await anon(`SELECT * FROM public.lexicon_public_credits('community-of-practice') ORDER BY display_name`)).rows;
    expect(credits.map((c) => c["display_name"])).toEqual(["Amina Member", "Name withheld at the contributor's request"]);
    expect(credits.every((c) => Object.keys(c).sort().join(",") === "display_name,profile_id")).toBe(true);
    expect(credits.find((c) => c["display_name"] !== "Amina Member")!["profile_id"]).toBeNull();
    expect(JSON.stringify(credits)).not.toContain(suggestion);
    expect((await as(OTHER, `SELECT author_id FROM public.content_items`)).error).toMatch(/permission denied/);
  });
  it("blocks edits again when closed, but still lets the author withdraw", async () => {
    await setGate("open");
    const mine = (await suggest(MEMBER, "pending-when-closed")).rows[0]!["id"] as string;
    await setGate("closed");
    expect((await as(MEMBER, `UPDATE public.content_items SET body = 'Edited while closed' WHERE id = '${mine}'`)).error).toMatch(/not open yet/);
    expect((await as(MEMBER, `UPDATE public.content_items SET status = 'archived' WHERE id = '${mine}' RETURNING status`)).rows).toEqual([{ status: "archived" }]);
  });
});

describe("the moderation engine is unchanged", () => {
  it("classifies every existing kind exactly as before", async () => {
    const kinds = ["post", "article", "question", "answer", "opportunity", "voice", "playbook_contribution", "research", "lexicon_suggestion"];
    const rows = (await db.query<{ k: string; c: boolean }>(`SELECT k, public.is_community_kind(k) AS c FROM unnest(ARRAY['${kinds.join("','")}']) AS k`)).rows;
    expect(Object.fromEntries(rows.map((r) => [r.k, r.c]))).toEqual({ post: true, article: true, question: true, answer: true, opportunity: true, voice: false, playbook_contribution: false, research: false, lexicon_suggestion: false });
  });
});
