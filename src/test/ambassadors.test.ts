import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as am from "@/content/ambassadors";

const page = readFileSync("src/pages/institution/Ambassadors.tsx", "utf8");
const copy = JSON.stringify(am);

describe("Ambassador page", () => {
  it("sends every key the database requires for an /ambassadors enquiry", () => {
    for (const key of ["type", "name", "email", "country", "city", "reach", "plan"]) {
      expect(page, key).toMatch(new RegExp(`name: "${key}"[^}]*required: true`));
    }
  });

  it("drops the obligation framing", () => {
    expect(page + copy).not.toMatch(/Not a title\. An obligation|Access to perks or visibility|is not for you/);
  });

  it("never guarantees income or charges Ambassadors", () => {
    expect(copy).toMatch(/cannot guarantee income/i);
    expect(copy).toMatch(/No appointment fee/);
    expect(copy).toMatch(/No financial incentive of any kind linked to Awards nominations or outcomes/);
    expect(page).not.toMatch(/stripe|paystack|flutterwave|checkout|invoice/i);
  });

  it("labels every benefit and marks paid work as dependent on funding", () => {
    for (const b of am.ambassadorBenefits) expect(["today", "developing", "proposed", "funded"]).toContain(b.status);
    expect(am.ambassadorBenefits.filter((b) => /paid|faculty/i.test(b.title)).every((b) => b.status === "funded")).toBe(true);
  });

  it("marks the four new areas as proposed and keeps the original seven", () => {
    expect(am.areas.filter((a) => a.proposed).map((a) => a.name)).toEqual(["Inclusion and accessibility", "Digital economy and technology", "Rural and community enterprise", "Regional and linguistic collaboration"]);
    expect(am.areas.filter((a) => !a.proposed)).toHaveLength(7);
  });

  it("keeps the house style and the narrative rules", () => {
    expect(copy).not.toMatch(/—/);
    expect(copy).not.toMatch(/ANDE|USAID|Kauffman|ESHIP|One Young World|Global Shapers|Internet Society|European Innovation Council/);
  });
});
