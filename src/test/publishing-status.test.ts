// The public Progress register must describe the publishing mode actually in force.
import { describe, expect, it } from "vitest";
import { progressRegisterFor } from "@/content/progress";

const field = (mode: Parameters<typeof progressRegisterFor>[0]) => progressRegisterFor(mode).find((r) => r.name === "The Field community")!;
const automatedRow = (mode: Parameters<typeof progressRegisterFor>[0]) => progressRegisterFor(mode).find((r) => r.name === "Automated community publishing")!;

describe("publishing rows follow the configured mode", () => {
  it("never leaks a placeholder", () => {
    for (const mode of ["pre_moderated", "automated", null] as const) {
      for (const row of progressRegisterFor(mode)) expect(row.detail, row.name).not.toMatch(/^__/);
    }
  });
  it("says moderators review first only when pre-moderated", () => {
    expect(field("pre_moderated").detail).toMatch(/reviewed by a moderator before it appears/);
    expect(field("automated").detail).not.toMatch(/reviewed by a moderator before it appears/);
    expect(field("automated").detail).toMatch(/checked automatically/);
  });
  it("marks automated publishing operational only when it is switched on, and keeps the policy caveat", () => {
    expect(automatedRow("pre_moderated").status).toBe("Subject to institutional approval");
    expect(automatedRow("automated").status).toBe("Operational");
    expect(automatedRow("automated").detail).toMatch(/still awaiting approval/);
  });
  it("does not guess the mode before it is known", () => {
    expect(field(null).detail).not.toMatch(/reviewed by a moderator before|checked automatically/);
  });
  it("describes Circle preferences as interest, not membership", () => {
    expect(progressRegisterFor(null).find((r) => r.name === "Circle preferences")!.detail).toMatch(/not membership/);
  });
});
