// @vitest-environment node
// Migration 0013: /invest and /funders enquiries are told apart, historical rows are not
// reassigned, and the insert-only intake rules are unchanged.
import { beforeAll, describe, expect, it } from "vitest";
import { applyRemaining, asRole, createDatabase, type Db } from "./db-harness";

const ADMIN = "11111111-1111-1111-1111-111111111111";
let db: Db;
const payload = (email: string, extra: Record<string, string> = {}) => JSON.stringify({ partnerType: "Foundation", organisation: "Example Trust", contact: "A Person, Director", email, interest: "Institutional foundations", message: "We would like to talk.", ...extra });
const insert = (role: "anon" | "authenticated", source: string, email: string, extra = "", type = "partner_enquiries") =>
  asRole(db, role, role === "anon" ? "" : ADMIN, `INSERT INTO public.partnership_enquiries (inquiry_type, source_page, contact_email, payload, consent${extra ? ", origin_recorded" : ""}) VALUES ('${type}', '${source}', '${email}', '${payload(email)}'::jsonb, true${extra ? `, ${extra}` : ""})`);

beforeAll(async () => {
  db = await createDatabase({ stopBefore: "0013" });
  await db.exec(`INSERT INTO auth.users (id, email, email_confirmed_at) VALUES ('${ADMIN}', 'admin@example.org', now()); INSERT INTO public.secretariat_roles (user_id, role) VALUES ('${ADMIN}', 'secretariat_admin');`);
  // An enquiry submitted before 0013, when /invest and /funders both stored '/funders'.
  expect((await insert("anon", "/funders", "before@example.org")).error).toBeNull();
  await applyRemaining(db, "0013");
}, 60_000);

describe("enquiry origin", () => {
  it("keeps historical enquiries unchanged and marks their origin as not recorded", async () => {
    const rows = await db.query<{ source_page: string; origin_recorded: boolean; contact_email: string; status: string }>(`SELECT source_page, origin_recorded, contact_email, status FROM public.partnership_enquiries WHERE contact_email = 'before@example.org'`);
    expect(rows.rows).toEqual([{ source_page: "/funders", origin_recorded: false, contact_email: "before@example.org", status: "pending" }]);
  });
  it("accepts a general investment enquiry from /invest and records its origin", async () => {
    expect((await insert("anon", "/invest", "invest@example.org")).error).toBeNull();
    expect((await db.query(`SELECT source_page, origin_recorded FROM public.partnership_enquiries WHERE contact_email = 'invest@example.org'`)).rows).toEqual([{ source_page: "/invest", origin_recorded: true }]);
  });
  it("records the origin of new /funders enquiries", async () => {
    expect((await insert("anon", "/funders", "funder@example.org")).error).toBeNull();
    expect((await db.query(`SELECT origin_recorded FROM public.partnership_enquiries WHERE contact_email = 'funder@example.org'`)).rows).toEqual([{ origin_recorded: true }]);
  });
  it("never lets a submitter mark their own origin as unknown", async () => {
    expect((await insert("anon", "/invest", "spoof@example.org", "false")).error).toBeNull();
    expect((await db.query(`SELECT origin_recorded FROM public.partnership_enquiries WHERE contact_email = 'spoof@example.org'`)).rows).toEqual([{ origin_recorded: true }]);
  });
  it("validates /invest like /funders", async () => {
    expect((await insert("anon", "/invest", "wrong@example.org", "", "ambassador_eoi")).error).toMatch(/Invalid enquiry category/);
    expect((await asRole(db, "anon", "", `INSERT INTO public.partnership_enquiries (inquiry_type, source_page, contact_email, payload, consent) VALUES ('partner_enquiries', '/invest', 'x@example.org', '{"email":"x@example.org","organisation":"X"}'::jsonb, true)`)).error).toMatch(/Required enquiry field missing/);
    expect((await insert("anon", "/somewhere", "nowhere@example.org")).error).toBeTruthy();
  });
  it("keeps intake insert only for the public and readable by the Secretariat", async () => {
    const visitor = await asRole(db, "anon", "", `SELECT id FROM public.partnership_enquiries`);
    expect(visitor.error !== null || visitor.rows.length === 0).toBe(true);
    expect((await asRole(db, "authenticated", ADMIN, `SELECT source_page, origin_recorded FROM public.partnership_enquiries ORDER BY submitted_at`)).rows.length).toBe(4);
    const change = await asRole(db, "anon", "", `UPDATE public.partnership_enquiries SET status = 'closed' RETURNING id`);
    expect(change.error !== null || change.rows.length === 0).toBe(true);
  });
});
