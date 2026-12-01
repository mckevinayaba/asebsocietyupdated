// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { seo } from "@/lib/seo";

const root = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

describe("public search addresses", () => {
  it("uses the requested origin for canonical and sharing addresses", () => {
    for (const pagePath of ["/", "/about/story", "/newsletter/privacy", "/registry/ian-lorenzen"]) {
      const metadata = seo({ title: "ASEB Society", description: "Ecosystem building", path: pagePath });
      expect(metadata.links).toEqual([{ rel: "canonical", href: `https://asebsociety.org${pagePath}` }]);
      expect(metadata.meta).toContainEqual({ property: "og:url", content: `https://asebsociety.org${pagePath}` });
    }
  });

  it("uses the requested origin for every sitemap entry and future generation", () => {
    const xml = read("public/sitemap.xml");
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(new URL(url).origin).toBe("https://asebsociety.org");
    expect(read("scripts/generate-sitemap.mjs")).toContain('const origin = "https://asebsociety.org";');
    expect(xml).not.toContain("<lastmod>");
  });

  it("keeps private routes out of the sitemap and private metadata unindexed", () => {
    const xml = read("public/sitemap.xml");
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1] ?? "").pathname);
    for (const privatePath of ["/app", "/secretariat", "/auth", "/you", "/reset-password", "/_serverFn/", "/preview/", "/editorial", "/contribute", "/members/", "/onboarding"]) {
      expect(paths.some((value) => value === privatePath || value.startsWith(privatePath.endsWith("/") ? privatePath : `${privatePath}/`))).toBe(false);
      const metadata = seo({ title: "Private workspace", description: "Private", path: privatePath, noindex: true });
      expect(metadata.links).toEqual([]);
      expect(metadata.meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    }
  });

  it("preserves every existing crawler exclusion and the public member directory exception", () => {
    const robots = read("public/robots.txt");
    expect(robots).toContain("Sitemap: https://asebsociety.org/sitemap.xml");
    expect(robots.split("\n").filter((line) => line.startsWith("Disallow:"))).toEqual([
      "Disallow: /app", "Disallow: /secretariat", "Disallow: /auth", "Disallow: /you", "Disallow: /reset-password",
      "Disallow: /_serverFn/", "Disallow: /preview/", "Disallow: /editorial", "Disallow: /contribute", "Disallow: /members/", "Disallow: /onboarding",
    ]);
    expect(robots).toContain("Allow: /members$");
  });
});