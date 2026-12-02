import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { principlesNote, workingPrinciples } from "@/content/principles";
import { illustratedPieces } from "@/content/illustrated";

const routes = readdirSync("src/routes");

describe("Working principles", () => {
  it("lists six principles, each linking to a page that exists", () => {
    expect(workingPrinciples).toHaveLength(6);
    for (const p of workingPrinciples) {
      if (p.to.startsWith("/illustrated/")) expect(illustratedPieces.some((i) => `/illustrated/${i.slug}` === p.to), p.to).toBe(true);
      else expect(routes.some((r) => r.startsWith(`_site${p.to.replace(/\//g, ".")}`)), p.to).toBe(true);
    }
  });
  it("is presented as working principles, not standards, in the Society's own voice", () => {
    expect(principlesNote).toContain("not standards");
    const text = [principlesNote, ...workingPrinciples.flatMap((p) => [p.title, p.line])].join(" ");
    expect(text).not.toMatch(/[—;]|research(ers)? (show|found)|according to/i);
  });
});
