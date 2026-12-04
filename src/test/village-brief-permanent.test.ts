// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { asRole, asService, createDatabase, type Db } from "./db-harness";

const FOUNDER = "11111111-1111-1111-1111-111111111111";
const ADMIN = "22222222-2222-2222-2222-222222222222";
let db: Db;
const as = (uid: string, sql: string) => asRole(db, "authenticated", uid, sql);
const mode = async () => (await db.query<{ value: string }>(`SELECT value FROM public.platform_settings WHERE key = 'village_brief_subscriptions'`)).rows[0]?.value;

beforeAll(async () => {
  db = await createDatabase();
  await db.exec(`
    INSERT INTO auth.users (id, email, email_confirmed_at) VALUES
      ('${FOUNDER}', 'founder@example.org', now()),
      ('${ADMIN}', 'admin@example.org', now());
    INSERT INTO public.secretariat_roles (user_id, role) VALUES
      ('${FOUNDER}', 'secretariat_admin'), ('${ADMIN}', 'secretariat_admin');
    INSERT INTO public.village_brief_gate_owner (id, owner_id) VALUES (1, '${FOUNDER}');
  `);
}, 60_000);

describe("permanent Village Brief subscriptions", () => {
  it("opens the native Amazon SES form and records the authorised change", async () => {
    expect(await mode()).toBe("native");
    expect((await as(FOUNDER, `SELECT public.village_brief_set_mode('native') AS value`)).rows).toEqual([{ value: "native" }]);
    const audit = await db.query<{ value: string }>(`SELECT detail->>'value' AS value FROM public.secretariat_audit_log WHERE action = 'village_brief_changed' ORDER BY id DESC LIMIT 1`);
    expect(audit.rows).toEqual([{ value: "native" }]);
  });

  it("refuses closure through the mode function for the Founder and another administrator", async () => {
    for (const uid of [FOUNDER, ADMIN]) {
      expect((await as(uid, `SELECT public.village_brief_set_mode('closed')`)).error).toMatch(/must remain open/);
      expect((await as(uid, `SELECT public.village_brief_set_gate(false)`)).error).toMatch(/must remain open/);
    }
    expect(await mode()).toBe("native");
  });

  it("refuses a direct service-role attempt to close the gate", async () => {
    expect((await asService(db, `UPDATE public.platform_settings SET value = 'closed' WHERE key = 'village_brief_subscriptions'`)).error).toMatch(/must remain open/);
    expect(await mode()).toBe("native");
  });

  it("still lets the Founder choose another open mode without interrupting access", async () => {
    expect((await as(FOUNDER, `SELECT public.village_brief_set_mode('embedded') AS value`)).rows).toEqual([{ value: "embedded" }]);
    expect(await mode()).toBe("embedded");
    expect((await as(FOUNDER, `SELECT public.village_brief_set_mode('native') AS value`)).rows).toEqual([{ value: "native" }]);
    expect(await mode()).toBe("native");
  });
});
