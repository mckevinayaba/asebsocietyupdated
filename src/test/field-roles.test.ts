import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MAX_FIELD_ROLES, fieldRolesMissing, normaliseFieldRoles, profileFieldRoles } from "@/lib/field-roles";

describe("roles in the field", () => {
  it("keeps valid roles in order, without duplicates, up to the limit", () => {
    expect(normaliseFieldRoles(["mentor", "not-a-role", "angel-investor", "mentor"])).toEqual(["mentor", "angel-investor"]);
    expect(normaliseFieldRoles(["mentor", "coach", "angel-investor", "eso", "innovation-hub", "ecosystem-builder"])).toHaveLength(MAX_FIELD_ROLES);
  });
  it("reads profiles from before and after migration 0018", () => {
    expect(profileFieldRoles({ primary_role: "mentor" })).toEqual(["mentor"]);
    expect(profileFieldRoles({ primary_role: "mentor", field_roles: ["mentor", "coach"] })).toEqual(["mentor", "coach"]);
    expect(profileFieldRoles({ primary_role: "" })).toEqual([]);
  });
  it("recognises the errors that mean migration 0018 is not applied yet", () => {
    expect(fieldRolesMissing({ code: "42703", message: 'column profiles.field_roles does not exist' })).toBe(true);
    expect(fieldRolesMissing({ code: "PGRST202", message: "Could not find the function public.public_profiles(field_role, ids, max_rows, search)" })).toBe(true);
    expect(fieldRolesMissing({ code: "42501", message: "permission denied" })).toBe(false);
    expect(fieldRolesMissing(null)).toBe(false);
  });
  it("matches the database limit", () => {
    expect(readFileSync("drizzle/migrations/0018_profiles_multiple_field_roles.sql", "utf8")).toContain(`cardinality(field_roles) <= ${MAX_FIELD_ROLES}`);
  });
});
