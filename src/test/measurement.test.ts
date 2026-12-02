import { describe, expect, it } from "vitest";
import { measurementIntro, measurementLevels, measurementRules, societyResultsChain, societySelfReport, uncomfortableTruths } from "@/content/measurement";

const allText = [
  measurementIntro.title, measurementIntro.lede, societySelfReport,
  ...uncomfortableTruths.flatMap((t) => [t.title, t.body]),
  ...measurementRules.flatMap((r) => [r.title, r.body]),
  ...measurementLevels.flatMap((l) => [l.name, l.who, ...l.measure, ...l.lightly, ...l.neverClaim, ...l.now, ...l.later]),
  ...societyResultsChain.flatMap((s) => [s.stage, ...s.items]),
].join("\n");

describe("How we measure", () => {
  it("has four levels, each with something it will never claim and a now and later", () => {
    expect(measurementLevels.map((l) => l.key)).toEqual(["practitioner", "institution", "ecosystem", "field"]);
    for (const l of measurementLevels) {
      expect(l.neverClaim.length, l.key).toBeGreaterThan(0);
      expect(l.now.length, l.key).toBeGreaterThan(0);
      expect(l.later.length, l.key).toBeGreaterThan(0);
    }
  });

  it("publishes no figures and names no outside source", () => {
    expect(allText).not.toMatch(/\d+\s?(%|per cent)|\$\d|US\$/);
    expect(allText).not.toMatch(/according to|research(ers)? (show|found)|OECD|World Bank|ILO\b|GALI|index by/i);
  });

  it("never offers certification, rankings or a count of practitioners as something it does", () => {
    const practitioner = measurementLevels.find((l) => l.key === "practitioner")!;
    expect(practitioner.neverClaim.join(" ")).toMatch(/certification, accreditation or designation/);
    expect(measurementLevels.find((l) => l.key === "institution")!.neverClaim.join(" ")).toMatch(/Rankings or league tables/);
    for (const l of measurementLevels) expect([...l.measure, ...l.lightly, ...l.now, ...l.later].join(" "), l.key).not.toMatch(/\b(certif|accredit|ranking)/i);
  });

  it("keeps planned self reporting clearly marked as planned", () => {
    expect(societySelfReport).toContain("Until then, nothing here is a result.");
  });

  it("follows the copy style", () => {
    expect(allText).not.toMatch(/[—–;]/);
  });
});
