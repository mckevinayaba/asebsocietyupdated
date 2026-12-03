import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as cp from "@/content/country-partners";

const page = readFileSync("src/pages/institution/CountryPartners.tsx", "utf8");
const copy = JSON.stringify(cp);

describe("Country Partners page", () => {
  it("sends every key the database requires for a /country-partners enquiry", () => {
    for (const key of ["applicantType", "name", "email", "country", "city", "organisation", "years", "referees", "motivation", "plan"]) {
      expect(page, key).toContain(`name: "${key}"`);
    }
  });

  it("introduces no payment collection, invoicing or contract generation", () => {
    expect(page).not.toMatch(/stripe|paystack|flutterwave|checkout|invoice\(|createInvoice/i);
  });

  it("labels the hosting model and future benefits honestly", () => {
    expect(cp.partnerStatusLabel.proposed).toMatch(/subject to approval/i);
    expect(cp.benefits.some((b) => b.status === "today")).toBe(true);
    expect(cp.benefits.every((b) => b.note.length > 0)).toBe(true);
  });

  it("never calls Mayotte an independent country", () => {
    expect(copy).toMatch(/Mayotte/);
    expect(copy).not.toMatch(/Mayotte[^"]*independent country/i);
  });

  it("keeps the house style and the narrative rules", () => {
    expect(copy).not.toMatch(/—/);
    expect(copy).not.toMatch(/ANDE|USAID|Kauffman|ESHIP/);
  });
});
