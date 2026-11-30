// @vitest-environment node
// Phase 1a Part B: the funding and commissioning pages state only what exists, share one set of
// investment areas, and keep institutional funding distinct from Summit sponsorship.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fundingMechanisms, investmentAreas } from "@/content/case";
import { progressRegisterFor } from "@/content/progress";
import { enquiryCategory } from "@/lib/enquiry-category";
import { enquirySources } from "@/lib/eoi";

const root = path.resolve(__dirname, "../..");
const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const f = path.join(dir, n); return statSync(f).isDirectory() ? (["test", "dev"].includes(n) ? [] : walk(f)) : /\.(ts|tsx)$/.test(n) ? [f] : []; });
const sources = walk(path.join(root, "src"));
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");

describe("no unsupported funding or commissioning claims", () => {
  it("removes frameworks, registers, desks and courses that do not exist", () => {
    const banned = [/Common Reporting Framework/, /Programme Register/, /Expert Bench/, /condition briefs/, /What we hold for every bid/, /Academy: four courses/, /Startup Acts course/, /Metrics and Learning Lab/, /management share goes to/i, /ASEB-aligned Programme designation/];
    const hits = sources.flatMap((f) => banned.filter((re) => re.test(readFileSync(f, "utf8"))).map((re) => `${path.relative(root, f)}: ${re}`));
    expect(hits).toEqual([]);
  });
  it("keeps the Funders page free of diagnostics and representation structures that are not operating", () => {
    const page = read("src/pages/institution/Funders.tsx");
    for (const term of ["Ecosystem Stage Diagnostic", "Regional Representative", "funderNeeds", "waysToFund"]) expect(page).not.toContain(term);
  });
  it("publishes no amounts, targets or tax claims in investment areas or mechanisms", () => {
    const text = [...investmentAreas.flatMap((a) => [a.purpose, a.outcome]), ...fundingMechanisms.map((m) => m.line)].join(" ");
    expect(text).not.toMatch(/\$|USD|ZAR|EUR|R\d|\d{4,}|tax[- ]deductible|tax benefit/i);
  });
});

describe("shared investment areas", () => {
  it("are the six approved institutional areas", () => {
    expect(investmentAreas.map((a) => a.name)).toEqual(["Institutional foundations", "Professional knowledge infrastructure", "Communities of practice", "Professional development and ASEB Academy", "Applied research, evidence and Field Lab", "Continental participation"]);
  });
  it("draw what exists today from real Progress register rows", () => {
    const names = progressRegisterFor(null).map((r) => r.name);
    for (const area of investmentAreas) for (const p of area.progress) expect(names, `${area.name}: ${p}`).toContain(p);
  });
  it("are read by both /invest and /funders", () => {
    expect(read("src/pages/Invest.tsx")).toContain("investmentAreas");
    expect(read("src/pages/institution/Funders.tsx")).toContain("investmentAreas");
  });
  it("keep Summit sponsorship separate, on both pages", () => {
    expect(investmentAreas.map((a) => a.name).join(" ")).not.toMatch(/sponsor/i);
    expect(read("src/pages/Invest.tsx")).toContain("<SponsorshipDistinction />");
    expect(read("src/pages/institution/Funders.tsx")).toContain("<SponsorshipDistinction />");
  });
  it("describe mechanisms as possibilities, never as existing revenue", () => {
    expect(fundingMechanisms.find((m) => m.name === "Net Summit income")!.line).toMatch(/No allocation model is in place/);
  });
});

describe("enquiry origin", () => {
  it("sends /invest and /funders enquiries with their own source", () => {
    expect(enquirySources["/invest"]).toBe("partner_enquiries");
    expect(read("src/pages/Invest.tsx")).toContain('source="/invest"');
    expect(read("src/pages/institution/Funders.tsx")).toContain('source="/funders"');
  });
  it("names each category for the Secretariat without guessing historical origins", () => {
    expect(enquiryCategory("partner_enquiries", "/invest", true)).toBe("General institutional investment enquiry");
    expect(enquiryCategory("partner_enquiries", "/funders", true)).toBe("Institutional funder enquiry");
    expect(enquiryCategory("partner_enquiries", "/funders", false)).toMatch(/origin not recorded/);
    expect(enquiryCategory("partner_enquiries", "/funders", null)).toBe("Institutional funder enquiry");
    expect(enquiryCategory("country_partner_eoi", "/country-partners", true)).toBe("Country Partner application");
    expect(enquiryCategory("partner_enquiries", "/work-with-us", true)).toBe("Commissioned work enquiry");
  });
});
