import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { briefChannel, briefChannels, briefDescription, embeddedConsentText, toBriefMode, type BriefMode } from "@/lib/brief/brief";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
const source = walk("src").filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes(join("src", "test")));
const read = (f: string) => readFileSync(f, "utf8");
const code = (f: string) => read(f).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const norm = (f: string) => f.replace(/\\/g, "/");
const ready = { ...briefChannels, privacyNoticePath: "/privacy", hostedUrl: "https://example.beehiiv.com/subscribe", nativeNoticeApproved: true };

describe("subscription modes", () => {
  it("reads anything unexpected as closed", () => {
    expect(toBriefMode("open")).toBe("closed");
    expect(toBriefMode(null)).toBe("closed");
    expect(toBriefMode("embedded")).toBe("embedded");
  });

  it("offers nothing while closed, in any configuration", () => {
    expect(briefChannel("closed", ready)).toEqual({ kind: "closed" });
  });

  it("offers nothing in any mode until the Privacy Notice is accessible", () => {
    for (const mode of ["embedded", "hosted", "native"] as BriefMode[]) expect(briefChannel(mode, { ...ready, privacyNoticePath: null }), mode).toEqual({ kind: "closed" });
    expect(briefChannels.privacyNoticePath).toBe("/newsletter/privacy");
  });

  it("uses the official embedded form, needing no API key", () => {
    expect(briefChannel("embedded", ready)).toEqual({ kind: "embedded", formId: "77d6b63b-591b-47a3-8b8d-637031742840", loaderSrc: "https://subscribe-forms.beehiiv.com/v3/loader.js", attributionSrc: null, fallbackUrl: ready.hostedUrl });
  });

  it("keeps advanced attribution off until it is approved", () => {
    expect(briefChannels.attributionEnabled).toBe(false);
    expect(briefChannel("embedded", ready)).toMatchObject({ attributionSrc: null });
    expect(briefChannel("embedded", { ...ready, attributionEnabled: true })).toMatchObject({ attributionSrc: "https://subscribe-forms.beehiiv.com/attribution.js" });
  });

  it("shows the hosted link only when its address is set", () => {
    expect(briefChannel("hosted", { ...ready, hostedUrl: null })).toEqual({ kind: "closed" });
    expect(briefChannel("hosted", ready)).toEqual({ kind: "hosted", url: ready.hostedUrl });
    expect(briefChannels.hostedUrl).toBeNull();
  });

  it("keeps the native form available for later", () => {
    expect(briefChannel("native", ready)).toEqual({ kind: "native" });
    expect(briefChannel("native", { ...ready, nativeNoticeApproved: false })).toEqual({ kind: "closed" });
    expect(read("src/lib/brief.functions.ts")).toMatch(/export const subscribeToBrief/);
  });
});

describe("loading beehiiv's scripts", () => {
  it("names beehiiv's script host in one configuration file only", () => {
    const files = source.filter((f) => read(f).includes("subscribe-forms.beehiiv.com")).map(norm);
    expect(files).toEqual(["src/lib/brief/brief.ts"]);
  });

  it("creates script elements only in the embed component", () => {
    const files = source.filter((f) => /createElement\("script"\)/.test(code(f))).map(norm);
    expect(files).toEqual(["src/components/village/BriefSubscribe.tsx"]);
  });

  it("loads the embed only from the newsletter page", () => {
    const users = source.filter((f) => /<BriefSubscription\b|<BeehiivEmbed\b/.test(code(f))).map(norm).sort();
    expect(users).toEqual(["src/components/village/BriefSubscribe.tsx", "src/pages/village/Newsletter.tsx"]);
  });

  it("keeps invitations as links that never load a script or carry a form", () => {
    const text = code("src/components/village/BriefSubscribe.tsx");
    const invite = text.slice(text.indexOf("export function BriefInvite"));
    expect(invite).not.toMatch(/BeehiivEmbed|BriefSubscribeForm|createElement|<form/);
    expect(invite).toMatch(/to="\/newsletter"/);
  });

  it("guards against a second copy of the loader and removes it when the page is left", () => {
    const text = code("src/components/village/BriefSubscribe.tsx");
    expect(text).toMatch(/querySelector\("script\[data-beehiiv-form\]"\)\) return/);
    expect(text).toMatch(/container\.replaceChildren\(\)/);
    expect(text).toMatch(/addEventListener\("error"/);
  });

  it("never touches the API key in the embed path", () => {
    expect(read("src/components/village/BriefSubscribe.tsx")).not.toMatch(/BEEHIIV_API_KEY|beehiiv\.server/);
  });
});

describe("presentation and consent", () => {
  it("uses the approved name, description and signature", () => {
    expect(briefDescription).toMatchObject({ title: "The Village Brief", publisher: "ASEB Society", line: "A weekly letter for the people building the conditions for African entrepreneurship.", signature: "It Takes a Village." });
  });

  it("records the consent wording customised in beehiiv", () => {
    expect(embeddedConsentText).toBe("Every village grows stronger when knowledge travels. By ticking this box, I agree to receive The Village Brief from ASEB Society every week, bringing me stories, ideas, opportunities and clearly identified sponsored content. I can unsubscribe whenever I choose.");
  });

  it("places an invitation on the homepage, The Field and its sidebar, Voices, the Playbook and State of the Field", () => {
    expect(code("src/pages/Home.tsx")).toMatch(/<BriefInvite variant="band" \/>/);
    expect(code("src/components/village/Workspace.tsx")).toMatch(/<BriefInvite variant="aside" \/>/);
    for (const f of ["src/pages/village/Field.tsx", "src/pages/village/Voices.tsx", "src/pages/village/Playbook.tsx", "src/pages/village/StateOfField.tsx"]) expect(code(f), f).toMatch(/<BriefInvite \/>/);
  });

  it("shows only one invitation on The Field at desktop width", () => {
    expect(code("src/pages/village/Field.tsx")).toMatch(/xl:hidden"><BriefInvite \/>/);
  });
});

describe("finding The Village Brief in The Village", () => {
  it("is listed in The Village menu, the Discover tabs and the Village side rail", async () => {
    const { desktopNav, contextTabsFor } = await import("@/content/navigation");
    expect(desktopNav.find((g) => g.label === "The Village")?.items.some((i) => i.to === "/newsletter")).toBe(true);
    expect(contextTabsFor("/newsletter")?.tabs.some((t) => t.to === "/newsletter" && t.label === "The Village Brief")).toBe(true);
    expect(code("src/components/village/Workspace.tsx")).toMatch(/\{ label: "The Village Brief", to: "\/newsletter" \}/);
  });
});

describe("the Village Brief privacy notice", () => {
  it("publishes approved version 1.1 at the address the form links to", async () => {
    const { BRIEF_PRIVACY_VERSION } = await import("@/pages/village/NewsletterPrivacy");
    expect(BRIEF_PRIVACY_VERSION).toBe("1.1");
    const route = read("src/routes/_site.newsletter.privacy.tsx");
    expect(route).toMatch(/createFileRoute\("\/_site\/newsletter\/privacy"\)/);
    const page = read("src/pages/village/NewsletterPrivacy.tsx");
    for (const phrase of ["beehiiv", "United States", "unsubscribe", "Information Regulator", "aseb@asebsociety.org", "never subscribes you", "sponsors never receive it"]) expect(page, phrase).toContain(phrase);
    expect(page).not.toMatch(/compliant|compliance|certified/i);
    expect(read("public/sitemap.xml")).toContain("/newsletter/privacy<");
  });
});

describe("the subscription card on /newsletter", () => {
  it("uses the approved card copy and keeps the signature below the consent", async () => {
    const { briefCard } = await import("@/lib/brief/brief");
    expect(briefCard).toMatchObject({ eyebrow: "Join the Village", headline: "Get The Village Brief every week", footer: "Free to receive. Unsubscribe at any time." });
    expect(briefCard.benefits).toEqual(["Weekly insight from the field", "Opportunities worth knowing", "Stories, ideas and evidence that matter"]);
    const text = code("src/components/village/BriefSubscribe.tsx");
    const card = text.slice(text.indexOf("export function BriefSubscription"), text.indexOf("export function BeehiivEmbed"));
    expect(card.indexOf("briefCard.consent")).toBeLessThan(card.lastIndexOf("<CardFoot />"));
  });

  it("keeps the provider and the transfer abroad in the Privacy Notice, not on the card", () => {
    const text = code("src/components/village/BriefSubscribe.tsx");
    const visible = [...text.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]).join(" ");
    expect(visible).not.toMatch(/United States|beehiiv/i);
    expect(read("src/pages/village/NewsletterPrivacy.tsx")).toMatch(/beehiiv, Inc\..*United States/s);
  });
});
