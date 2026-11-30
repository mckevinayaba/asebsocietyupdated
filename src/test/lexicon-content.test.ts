import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { foundationalSlugs, lexiconStanding, lexiconThemes } from "@/content/lexicon";
import { searchIndex } from "@/lib/site-search";
import { progressRegister } from "@/content/progress";
// @ts-expect-error plain ES module used only by tests and the generator
import { terms } from "../../scripts/lexicon-terms.mjs";

type Term = { key: string; term: string; theme: string; definition: string; source: string };
const seedTerms = terms as Term[];
const migration = readFileSync("drizzle/migrations/0014_playbook_lexicon.sql", "utf8");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe("Lexicon content (Phase 1a, Part A)", () => {
  it("has the fourteen approved terms in the same order everywhere", () => {
    expect(seedTerms.map((t) => t.key)).toEqual([...foundationalSlugs]);
    expect(foundationalSlugs).toHaveLength(14);
    for (const slug of foundationalSlugs) expect(migration).toMatch(new RegExp(`'en', '${slug}', '[^']+', 'draft' FROM public\\.lexicon_concepts`));
  });

  it("places every term in one of the five approved groups", () => {
    const themes = lexiconThemes.map((t) => t.key as string);
    expect(themes).toHaveLength(5);
    for (const t of seedTerms) expect(themes).toContain(t.theme);
  });

  it("seeds every term as a draft, never as a published working reference", () => {
    const seed = migration.slice(migration.indexOf("-- @seed-start"), migration.indexOf("-- @seed-end"));
    expect(seed).not.toMatch(/'published'/);
    expect(seed).not.toMatch(/'working_reference'/);
    expect(seed).not.toMatch(/published_version/);
  });

  // Terms taken verbatim from content the site already publishes are excluded: their wording is
  // public today. Every new or proposed definition must stay out of the website until published.
  const unpublished = seedTerms.filter((t) => t.source.startsWith("Proposed") || !t.source.includes("(src/"));

  it("never ships draft definitions in website source", () => {
    expect(unpublished.length).toBeGreaterThanOrEqual(9);
    const files = walk("src").filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes(`${join("src", "test")}`));
    for (const t of unpublished) {
      const fragment = t.definition.slice(0, 60);
      for (const f of files) expect(readFileSync(f, "utf8"), `${f} contains the draft definition of ${t.term}`).not.toContain(fragment);
    }
  });

  it("never ships draft definitions in a production build, when one exists", () => {
    if (!existsSync("dist")) return;
    const files = walk("dist").filter((f) => /\.(js|html)$/.test(f));
    for (const t of unpublished) {
      const fragment = t.definition.slice(0, 60);
      for (const f of files) expect(readFileSync(f, "utf8").includes(fragment), `${f} contains ${t.term}`).toBe(false);
    }
  });

  it("lists only the Lexicon index in the sitemap, never a term", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    expect(sitemap).toContain("/playbook/lexicon<");
    for (const slug of foundationalSlugs) expect(sitemap).not.toContain(`/playbook/lexicon/${slug}`);
  });

  it("keeps terms out of site search until they are published", () => {
    const entries = searchIndex();
    for (const t of unpublished) expect(entries.some((e) => e.text.includes(t.definition.slice(0, 40).toLowerCase()))).toBe(false);
    expect(entries.some((e) => e.to.startsWith("/playbook/lexicon/"))).toBe(false);
  });

  it("uses generic metadata on term pages", () => {
    const route = readFileSync("src/routes/_site.playbook.lexicon.$slug.tsx", "utf8");
    expect(route).not.toMatch(/listLexicon|\.definition|lexicon_public/);
  });

  it("presents definitions as working references, never as standards or consensus", () => {
    expect(lexiconStanding).toMatch(/not universally agreed definitions, accredited standards or compulsory professional requirements/);
    const page = readFileSync("src/pages/village/Lexicon.tsx", "utf8");
    expect(page).toContain("<Standing />");
    expect(page).not.toMatch(/(official|approved|accredited) (standard|definition)/i);
  });

  it("reports the Lexicon as in development on the Progress register", () => {
    const row = progressRegister.find((r) => r.name === "The Lexicon");
    expect(row?.status).toBe("In development");
    expect(row?.detail).toMatch(/None is published yet/);
  });

  it("records a source for every term and labels proposed wording as proposed", () => {
    for (const t of seedTerms) expect(t.source.length).toBeGreaterThan(5);
    const doc = readFileSync("docs/lexicon/FOUNDATIONAL_TERMS.md", "utf8");
    expect(doc).toMatch(/not applied/i);
    for (const t of seedTerms) expect(doc).toContain(t.term);
  });
});
