import { roleBySlug } from "@/content/field";

// A profile's roles in the field: an ordered list of role slugs from src/content/field.ts, where the
// first is the person's main role. Browser safe. Migration 0018 enforces the same limits.
export const MAX_FIELD_ROLES = 5;

export function normaliseFieldRoles(list: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const slug of list) {
    if (!roleBySlug(slug) || seen.has(slug)) continue;
    seen.add(slug);
    out.push(slug);
    if (out.length === MAX_FIELD_ROLES) break;
  }
  return out;
}

// Roles for a profile row, before or after migration 0018: older rows only have primary_role.
export function profileFieldRoles(row: { primary_role?: string | null; field_roles?: string[] | null }): string[] {
  if (row.field_roles && row.field_roles.length) return normaliseFieldRoles(row.field_roles);
  return row.primary_role ? normaliseFieldRoles([row.primary_role]) : [];
}

// True when a database error means the field_roles column or the new public_profiles signature is
// not there yet, because migration 0018 has not been applied.
export function fieldRolesMissing(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const text = `${error.code ?? ""} ${error.message ?? ""}`;
  return /field_roles?|PGRST202|PGRST204|42703|42883/.test(text);
}
