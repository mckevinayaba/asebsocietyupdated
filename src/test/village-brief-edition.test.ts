import { describe, expect, it } from "vitest";
import { inlineSegments, illustratedEmbed } from "@/lib/inline-links";
import { bodyToHtml, bodyToText, issueEmail } from "@/lib/brief/email";
import { issueShareLinks, issueShareUrl } from "@/lib/share";
import { itemSeo } from "@/lib/seo";

describe("Village Brief editions", () => {
  it("links only site paths and https addresses", () => {
    expect(inlineSegments("Go to [The Field](/the-field).")).toEqual([{ text: "Go to " }, { text: "The Field", href: "/the-field" }, { text: "." }]);
    expect(inlineSegments("[x](javascript:alert(1))")).toEqual([{ text: "[x](javascript:alert(1))" }]);
  });
  it("recognises an illustration block", () => {
    expect(illustratedEmbed("[[illustrated:same-seeds-different-soil]]")).toBe("same-seeds-different-soil");
    expect(illustratedEmbed("text [[illustrated:x]]")).toBeNull();
  });
  it("renders links absolutely and illustrations with alt text in email", () => {
    const html = bodyToHtml("See [The Field](/the-field).\n\n[[illustrated:same-seeds-different-soil]]");
    expect(html).toContain('href="https://asebsociety.org/the-field"');
    expect(html).toMatch(/<img [^>]*alt="Two identical seedlings/);
    expect(bodyToText("See [The Field](/the-field).")).toBe("See The Field (https://asebsociety.org/the-field).");
  });
  it("uses one canonical public issue address for social sharing", () => {
    const slug = "africa-has-sold-entrepreneurship-to-its-youth";
    const title = "Africa Has Sold Entrepreneurship to Its Youth.";
    const url = issueShareUrl(slug);
    expect(url).toBe("https://asebsociety.org/newsletter/africa-has-sold-entrepreneurship-to-its-youth");
    const links = issueShareLinks(title, slug);
    expect(links.map((link) => link.label)).toEqual(["LinkedIn", "Facebook", "X", "WhatsApp", "Email"]);
    for (const link of links.filter((link) => link.external)) {
      expect(link.href.startsWith("https://")).toBe(true);
      expect(decodeURIComponent(link.href)).toContain(url);
    }
    const email = links.find((link) => link.label === "Email");
    expect(email?.href.startsWith("mailto:")).toBe(true);
    expect(decodeURIComponent(email?.href ?? "")).toContain(url);
  });

  it("uses the article's illustration for both social preview formats", () => {
    const head = itemSeo(
      { title: "Issue", description: "Description", author: "Author", publishedAt: "2026-12-04T06:01:44Z" },
      { product: "The Village Brief", path: "/newsletter/issue", image: "/og/illustrated/same-seeds-different-soil.png", article: true },
    );
    const image = "https://asebsociety.org/og/illustrated/same-seeds-different-soil.png";
    expect(head.meta).toContainEqual({ property: "og:image", content: image });
    expect(head.meta).toContainEqual({ name: "twitter:image", content: image });
    expect(head.meta).toContainEqual({ property: "og:type", content: "article" });
  });

  it("uses the email edition's subject, preview text, excerpt and second invitation", () => {
    const m = issueEmail(
      { title: "Full title", summary: "S", body: "Full body only on the site", slug: "s", email: { subject: "Short subject", preheader: "Preview line", excerpt: "Excerpt", secondary: { label: "Join on The Field", path: "/the-field" } } },
      { read: "https://asebsociety.org/newsletter/s", unsubscribe: "https://asebsociety.org/u" },
    );
    expect(m.subject).toBe("Short subject");
    expect(m.html).toContain("Preview line");
    expect(m.html).not.toContain("Full body only on the site");
    expect(m.html).toContain("Read the complete issue");
    expect(m.text).toContain("Join on The Field: https://asebsociety.org/the-field");
    expect(m.text).toContain("Unsubscribe: https://asebsociety.org/u");
  });
});
