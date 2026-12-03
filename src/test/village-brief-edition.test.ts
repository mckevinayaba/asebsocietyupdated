import { describe, expect, it } from "vitest";
import { inlineSegments, illustratedEmbed } from "@/lib/inline-links";
import { bodyToHtml, bodyToText, issueEmail } from "@/lib/brief/email";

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
