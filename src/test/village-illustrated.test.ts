import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { illustratedPieces } from "@/content/illustrated";
import { drawings } from "@/components/illustrated/Drawings";

const read = (f: string) => readFileSync(f, "utf8");
const routes = readdirSync("src/routes");

describe("The Village Illustrated", () => {
  it("gives every piece a drawing, a caption, a lesson, alt text and a share image", () => {
    expect(illustratedPieces.length).toBeGreaterThanOrEqual(4);
    for (const p of illustratedPieces) {
      expect(drawings[p.slug], p.slug).toBeTypeOf("function");
      expect(p.caption.length, p.slug).toBeGreaterThan(10);
      expect(p.alt.length, p.slug).toBeGreaterThan(40);
      expect(p.lesson.length, p.slug).toBeGreaterThan(0);
      const og = `public/og/illustrated/${p.slug}.png`;
      expect(existsSync(og), og).toBe(true);
      expect(statSync(og).size, og).toBeLessThan(300_000);
    }
  });

  it("is evergreen: no Summit editions, dates or event promotion", () => {
    for (const p of illustratedPieces) {
      const published = [p.title, p.caption, p.alt, ...p.lesson, ...p.links.map((l) => l.label)].join(" ");
      expect(published, p.slug).not.toMatch(/20(2|3)\d|Mayotte|Summit|edition/i);
    }
  });

  it("follows the copy style: no em dashes or semicolons in prose", () => {
    for (const p of illustratedPieces) {
      const prose = [p.title, p.caption, p.alt, ...p.lesson].join(" ");
      expect(prose, p.slug).not.toMatch(/—|;/);
    }
  });

  it("links only to pages that exist", () => {
    for (const p of illustratedPieces) for (const l of p.links) {
      const name = `_site${l.to.replace(/\//g, ".")}`;
      expect(routes.some((r) => r === `${name}.tsx` || r === `${name}.index.tsx` || r.startsWith(`${name}.`)), l.to).toBe(true);
    }
  });

  it("uses colour tokens, never fixed colour values, in the drawings", () => {
    expect(read("src/components/illustrated/Drawings.tsx")).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it("fills the agreed gaps without creating new ones", () => {
    expect(read("src/pages/Home.tsx")).toMatch(/IllustratedCard slug="same-seeds-different-soil"/);
    expect(read("src/pages/Home.tsx")).toMatch(/IllustratedCard slug="the-village-orchestra"/);
    expect(read("src/pages/Home.tsx")).toMatch(/IllustratedCard slug="more-than-its-tallest-trees" dark/);
    expect(read("src/components/proposition/ContinuityStory.tsx")).toMatch(/IllustratedCard slug="the-dusty-report"/);
    expect(read("src/pages/WhyAseb.tsx")).toMatch(/IllustratedCard slug="the-invisible-roots" layout="band"/);
    expect(read("src/pages/Framework.tsx")).toMatch(/IllustratedCard slug="all-the-ingredients" layout="band"/);
    expect(read("src/pages/Registry.tsx")).toMatch(/IllustratedCard slug="a-directory-is-not-a-map" layout="band"/);
    expect(read("src/pages/Field.tsx")).toMatch(/IllustratedCard slug="one-person-many-roles" layout="band"/);
    expect(read("src/pages/ProgrammePage.tsx")).toMatch(/programme === "field-lab" && <IllustratedCard slug="the-empty-chair"/);
    expect(read("src/pages/WhyAseb.tsx")).toMatch(/IllustratedCard slug="room-to-grow" layout="band"/);
    expect(read("src/pages/village/StateOfField.tsx")).toMatch(/IllustratedCard slug="same-ambition-different-starting-points" layout="band"/);
    expect(read("src/pages/village/Playbook.tsx")).toMatch(/IllustratedCard slug="the-dusty-report"/);
  });

  it("lists the collection and each piece in the sitemap", () => {
    const sitemap = read("public/sitemap.xml");
    expect(sitemap).toContain("/illustrated<");
    for (const p of illustratedPieces) expect(sitemap).toContain(`/illustrated/${p.slug}<`);
  });
});
