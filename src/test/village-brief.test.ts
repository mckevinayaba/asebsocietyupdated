import { describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { beehiivSubscriptionBody, BRIEF_CONSENT_VERSION, briefModeSelectionSchema, parseAddressList, runSubscription, subscribeSchema, type SubscribeDeps } from "@/lib/brief/brief";
import { progressRegister } from "@/content/progress";
import { communityKinds, kindProduct, permalink } from "@/lib/community";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
const source = walk("src").filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes(join("src", "test")));
const read = (f: string) => readFileSync(f, "utf8");
// Code without comments, so explanatory comments never trip a check.
const code = (f: string) => read(f).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function deps(overrides: Partial<SubscribeDeps> = {}) {
  const calls: string[] = [];
  const d: SubscribeDeps = {
    gateOpen: vi.fn(async () => { calls.push("gate"); return true; }),
    providerConfigured: vi.fn(() => true),
    recordConsent: vi.fn(async () => { calls.push("record"); return { id: "c1" }; }),
    createSubscription: vi.fn(async () => { calls.push("beehiiv"); return { ok: true as const, reference: "sub_1" }; }),
    recordResult: vi.fn(async (_id: string, status: string) => { calls.push(`result:${status}`); }),
    ...overrides,
  };
  return { d, calls };
}
const input = (extra: Record<string, unknown> = {}) => subscribeSchema.parse({ email: "Reader@Example.org", consent: true, source: "/newsletter", ...extra });

describe("subscribing to The Village Brief", () => {
  it("accepts open subscription modes but never accepts a closure request", () => {
    expect(briefModeSelectionSchema.parse({ mode: "native" })).toEqual({ mode: "native" });
    expect(briefModeSelectionSchema.parse({ mode: "embedded" })).toEqual({ mode: "embedded" });
    expect(() => briefModeSelectionSchema.parse({ mode: "closed" })).toThrow();
  });

  it("requires an explicit consent and a valid address", () => {
    expect(BRIEF_CONSENT_VERSION).toBe("1.1");
    expect(() => subscribeSchema.parse({ email: "reader@example.org", consent: false, source: "/newsletter" })).toThrow();
    expect(() => subscribeSchema.parse({ email: "reader@example.org", source: "/newsletter" })).toThrow();
    expect(() => subscribeSchema.parse({ email: "not an email", consent: true, source: "/newsletter" })).toThrow();
    expect(input().email).toBe("reader@example.org");
  });

  it("records only known pages as the source", () => {
    expect(input({ source: "/voices/a-story" }).source).toBe("/voices/a-story");
    expect(input({ source: "/playbook/understanding-ecosystems" }).source).toBe("/playbook/understanding-ecosystems");
    expect(input({ source: "/secretariat" }).source).toBe("/newsletter");
    expect(input({ source: "https://evil.example/x" }).source).toBe("/newsletter");
  });

  it("stores nothing and calls nobody while the gate is closed", async () => {
    const { d, calls } = deps({ gateOpen: vi.fn(async () => false) });
    expect(await runSubscription(input(), d)).toEqual({ state: "closed" });
    expect(calls).toEqual([]);
    expect(d.recordConsent).not.toHaveBeenCalled();
    expect(d.createSubscription).not.toHaveBeenCalled();
  });

  it("stores nothing when beehiiv is not configured", async () => {
    const { d } = deps({ providerConfigured: vi.fn(() => false) });
    expect(await runSubscription(input(), d)).toEqual({ state: "unavailable" });
    expect(d.recordConsent).not.toHaveBeenCalled();
  });

  it("records consent before contacting beehiiv, then records the answer", async () => {
    const { d, calls } = deps();
    expect(await runSubscription(input(), d)).toEqual({ state: "subscribed" });
    expect(calls).toEqual(["gate", "record", "beehiiv", "result:sent"]);
    expect(d.recordConsent).toHaveBeenCalledWith("reader@example.org", BRIEF_CONSENT_VERSION, "/newsletter");
  });

  it("never reaches beehiiv if the database refuses the consent", async () => {
    const { d } = deps({ recordConsent: vi.fn(async () => ({ closed: true as const })) });
    expect(await runSubscription(input(), d)).toEqual({ state: "closed" });
    expect(d.createSubscription).not.toHaveBeenCalled();
  });

  it("reports a failed send honestly and marks the record failed", async () => {
    const { d, calls } = deps({ createSubscription: vi.fn(async () => ({ ok: false as const })) });
    expect(await runSubscription(input(), d)).toEqual({ state: "failed" });
    expect(calls.at(-1)).toBe("result:failed");
  });

  it("ignores automated sign-ups without storing anything", async () => {
    const { d } = deps();
    expect(await runSubscription(input({ website: "https://spam.example" }), d)).toEqual({ state: "subscribed" });
    expect(d.gateOpen).not.toHaveBeenCalled();
    expect(d.recordConsent).not.toHaveBeenCalled();
  });

  it("asks beehiiv for double opt in and sends only the address and its source", () => {
    const body = beehiivSubscriptionBody("reader@example.org", "/voices/a-story");
    expect(body.double_opt_in_override).toBe("on");
    expect(body.send_welcome_email).toBe(false);
    expect(body.reactivate_existing).toBe(false);
    expect(Object.keys(body).sort()).toEqual(["double_opt_in_override", "email", "reactivate_existing", "referring_site", "send_welcome_email", "utm_medium", "utm_source"]);
    expect(read("src/lib/brief/beehiiv.server.ts")).not.toMatch(/double_opt_override/);
  });

  it("parses a pasted beehiiv export for the monthly check", () => {
    expect(parseAddressList('email,status\n"A@Example.org",unsubscribed\nb@example.org; a@example.org\nnot-an-address')).toEqual(["a@example.org", "b@example.org"]);
  });
});

describe("keeping secrets on the server", () => {
  it("reads the beehiiv key only in the server module", () => {
    const readers = source.filter((f) => read(f).includes("BEEHIIV_API_KEY")).map((f) => f.replace(/\\/g, "/"));
    expect(readers).toEqual(["src/lib/brief/beehiiv.server.ts"]);
  });

  it("no longer imports the beehiiv module, and never statically", () => {
    // Since migration 0019 the Society's own form sends through Amazon SES, not beehiiv's API.
    const importers = source.filter((f) => /import\(?["']@\/lib\/brief\/beehiiv\.server/.test(code(f)) && !f.endsWith("beehiiv.server.ts")).map((f) => f.replace(/\\/g, "/"));
    expect(importers).toEqual([]);
    expect(read("src/lib/brief.functions.ts")).not.toMatch(/^import .*beehiiv\.server/m);
    expect(read("src/lib/brief.functions.ts")).not.toMatch(/^import .*client\.server/m);
  });

  it("never ships the key name or the consent RPCs in a production client bundle, when one exists", () => {
    const dir = join(".output", "public");
    if (!existsSync(dir)) return;
    for (const f of walk(dir).filter((x) => x.endsWith(".js"))) {
      const text = read(f);
      expect(text.includes("BEEHIIV_API_KEY"), f).toBe(false);
      expect(text.includes("village_brief_record_consent"), f).toBe(false);
    }
  });
});

describe("subscribers stay separate from members", () => {
  it("never writes the consent record from the browser, sign-up, applications or imports", () => {
    // The generated database types describe the schema and write nothing, so they are excluded.
    const writers = source.filter((f) => !f.replace(/\\/g, "/").endsWith("integrations/supabase/types.ts") && /village_brief_record_consent|newsletter_consents/.test(read(f))).map((f) => f.replace(/\\/g, "/"));
    expect(writers.sort()).toEqual(["src/lib/brief.functions.ts"]);
    expect(read("src/lib/brief.functions.ts")).not.toMatch(/from\("newsletter_consents"\)\.(insert|update|upsert|delete)/);
  });

  it("keeps account sign-up free of any newsletter option", () => {
    const auth = source.filter((f) => /(pages\/Join|routes\/auth)\.tsx$/.test(f.replace(/\\/g, "/")));
    expect(auth.length).toBe(2);
    for (const f of auth) expect(read(f), f).not.toMatch(/newsletter|village brief|subscribeToBrief/i);
  });
});

describe("the invitation and the archive", () => {
  it("is never a popup, modal, overlay or sticky bar", () => {
    const text = code("src/components/village/BriefSubscribe.tsx");
    expect(text).not.toMatch(/Dialog|Sheet|Modal|Popover|\bfixed\b|\bsticky\b|z-\[|z-50|role="dialog"|onMouseLeave|beforeunload|addEventListener\("(scroll|mouseleave|mouseout)"/);
    // A timer may only report a slow embed, never reveal an invitation.
    expect(text).not.toMatch(/setTimeout\(\(\) => set(Dismissed|Open|Show|Visible)/);
  });

  it("shows the invitation only while subscriptions are open", () => {
    expect(read("src/components/village/BriefSubscribe.tsx")).toMatch(/if \(!open\.data \|\| dismissed\) return null/);
  });

  it("appears on The Field, ASEB Voices stories and Playbook chapters", () => {
    for (const f of ["src/pages/village/Field.tsx", "src/pages/village/Voices.tsx", "src/pages/village/Playbook.tsx"]) expect(read(f), f).toMatch(/<BriefInvite \/>/);
  });

  it("treats issues as editorial content outside the five products and the automated checks", () => {
    expect(communityKinds).not.toContain("brief_issue");
    expect(kindProduct.brief_issue).toBeNull();
    expect(permalink("brief_issue", "issue-one")).toBe("/newsletter/issue-one");
  });

  it("reports native subscriptions as operational on the Progress register", () => {
    const row = progressRegister.find((r) => r.name === "The Village Brief");
    expect(row?.status).toBe("Operational");
    expect(row?.detail).toMatch(/Readers can subscribe through the Society's own form/);
    expect(row?.detail).toMatch(/must confirm by email/);
  });

  it("lists the newsletter page in the sitemap", () => {
    expect(read("public/sitemap.xml")).toContain("/newsletter<");
  });

  it("uses the corrected API parameter in the plan", () => {
    const plan = read("docs/reports/ASEB_VILLAGE_BRIEF_PLAN.md");
    expect(plan).toContain("double_opt_in_override");
    expect(plan).not.toContain("double_opt_override");
  });
});
