import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { isPolicyInForce, policies, policyApprovals, policiesInForce } from "@/content/policies";
import { policyHead } from "@/lib/policy-route";

const read = (f: string) => readFileSync(f, "utf8");
const text = (p: (typeof policies)[number]) => [p.title, p.description, ...p.sections.flatMap((s) => [s.title, ...s.body, ...(s.list ?? [])])].join("\n");

describe("Society policies", () => {
  it("has one route per policy, rendered through the shared page", () => {
    expect(policies.map((p) => p.slug).sort()).toEqual(["contributor-terms", "editorial-policy", "privacy", "terms"]);
    for (const p of policies) {
      const route = `src/routes/_site.${p.slug}.tsx`;
      expect(existsSync(route), route).toBe(true);
      expect(read(route)).toContain(`policyHead("${p.slug}")`);
      expect(p.path).toBe(`/${p.slug}`);
      expect(p.approvedOn).toBe(policyApprovals[p.slug]);
    }
  });

  it("cannot be in force while open items remain", () => {
    for (const p of policies) {
      if (p.approvedOn !== null) {
        expect(p.approvedOn, p.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(p.openItems, `${p.slug} is approved but still lists open items`).toEqual([]);
      }
      expect(isPolicyInForce(p)).toBe(p.approvedOn !== null && p.openItems.length === 0);
    }
  });

  it("keeps a policy that is not in force out of search engines", () => {
    for (const p of policies) {
      const robots = policyHead(p.slug).meta.find((m) => "name" in m && m.name === "robots");
      if (isPolicyInForce(p)) expect(robots, p.slug).toBeUndefined();
      else expect(robots && "content" in robots ? robots.content : "", p.slug).toContain("noindex");
    }
  });

  it("lists only policies in force in the sitemap and the footer", () => {
    const sitemap = read("public/sitemap.xml");
    for (const p of policies) expect(sitemap.includes(`asebsociety.org${p.path}<`), p.slug).toBe(isPolicyInForce(p));
    expect(policiesInForce().every(isPolicyInForce)).toBe(true);
    expect(read("src/components/Footer.tsx")).toContain("<PolicyLinks />");
    expect(read("src/components/PolicyNotice.tsx")).toContain("if (!isPolicyInForce(privacy)) return null");
  });

  it("follows the copy rules and leaves no placeholders", () => {
    for (const p of policies) {
      const t = text(p);
      expect(t, p.slug).not.toMatch(/[—–]/);
      expect(t, p.slug).not.toMatch(/;/);
      expect(t, p.slug).not.toMatch(/\[confirm|TODO|TBC|lorem/i);
      expect(t, p.slug).not.toMatch(/\b(organization|license|analyze|program)\b/i);
      expect(t, p.slug).not.toMatch(/\bASEB (?!Society|Summit|Voices|Circles|Academy|Field Lab)/);
    }
  });

  it("describes the platform truthfully", () => {
    const privacy = text(policies.find((p) => p.slug === "privacy")!);
    // Only the contribution goes to the moderation service, never account or profile data.
    expect(privacy).toContain("Your name, email address, profile, membership records and account details are never sent.");
    expect(read("src/lib/moderation/provider.ts")).toContain("api.openai.com/v1/moderations");
    // Signed links to images expire after two minutes.
    expect(privacy).toContain("expires after two minutes");
    expect(read("src/lib/moderation/engine.server.ts")).toContain('createSignedUrl(path, 120)');
    // Account emails are sent from notify.asebsociety.org.
    expect(privacy).toContain("notify.asebsociety.org");
    expect(read("src/routes/lovable/email/auth/webhook.ts")).toContain('"notify.asebsociety.org"');
    // Profiles start private.
    expect(read("drizzle/migrations/0007_living_village_shared_content.sql")).toContain("visibility text NOT NULL DEFAULT 'private'");
    // The report limit matches the database.
    expect(text(policies.find((p) => p.slug === "editorial-policy")!)).toContain("up to 20 reports a day");
    expect(read("drizzle/migrations/0011_intelligent_community_moderation.sql")).toMatch(/content_reports[\s\S]*interval '1 day'\) >= 20/);
  });
});
