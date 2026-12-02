import { describe, expect, it } from "vitest";
import { readFileSync, statSync } from "node:fs";

const file = "public/downloads/aseb-society-ecosystem-mapping-template.xlsx";

describe("Ecosystem mapping template", () => {
  it("is published and linked from the Field Registry", () => {
    expect(statSync(file).size).toBeGreaterThan(5_000);
    expect(statSync(file).size).toBeLessThan(200_000);
    expect(readFileSync("src/pages/Registry.tsx", "utf8")).toContain('asset("downloads/aseb-society-ecosystem-mapping-template.xlsx")');
  });
  it("asks for organisations and public roles, never personal contact details", () => {
    const script = readFileSync("scripts/generate-mapping-template.py", "utf8");
    expect(script).not.toMatch(/"(Email|Phone|Telephone|Mobile|Contact person|Address)"/i);
    expect(script).toContain("never record personal contact details");
  });
});
