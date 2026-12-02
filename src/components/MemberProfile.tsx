import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { africanCountries } from "@/content/countries";
import { FieldRolesPicker } from "@/components/FieldRolesPicker";
import { profileFieldRoles } from "@/lib/field-roles";
import { memberProfileSchema, saveMemberProfile } from "@/lib/member.functions";

type Profile = { name: string; country: string; organisation: string; primary_role: string; field_roles?: string[]; bio: string };
type Form = { name: string; country: string; organisation: string; field_roles: string[]; bio: string };
export function MemberProfile({ profile, close }: { profile: Profile | null; close: () => void }) {
  const [form, setForm] = useState<Form>({ name: profile?.name ?? "", country: profile?.country ?? "", organisation: profile?.organisation ?? "", field_roles: profileFieldRoles(profile ?? {}), bio: profile?.bio ?? "" });
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const save = useServerFn(saveMemberProfile);
  const client = useQueryClient();
  const update = (key: Exclude<keyof Form, "field_roles">, value: string) => setForm((previous) => ({ ...previous, [key]: value }));
  return <section><p className="text-sm font-semibold uppercase text-umber">Your account</p><h1 className="mt-3 font-display text-[2rem]">Your member profile.</h1><form className="mt-8 grid gap-6" onSubmit={async (event) => { event.preventDefault(); if (saving) return; setError(""); const parsed = memberProfileSchema.safeParse(form); if (!parsed.success) { setError(parsed.error.issues[0]?.message || "Check your details."); return; } setSaving(true); try { const result = await save({ data: parsed.data }); await client.invalidateQueries({ queryKey: ["member-data"] }); if (result.onlyMainRole) { setNotice("Saved. For now only your main role is kept. Your other roles can be saved once this feature is switched on."); return; } close(); } catch { setError("Your profile could not be saved. Please try again."); } finally { setSaving(false); } }}>
    <label><span className="field-label">Full name</span><input required minLength={2} maxLength={200} className="field-input" autoComplete="name" value={form.name} onChange={(event) => update("name", event.target.value)} /></label>
    <label><span className="field-label">Country</span><select required className="field-input" value={form.country} onChange={(event) => update("country", event.target.value)}><option value="">Select a country</option>{africanCountries.map((country) => <option key={country}>{country}</option>)}<option>Diaspora, outside Africa</option></select></label>
    <FieldRolesPicker required value={form.field_roles} onChange={(next) => setForm((previous) => ({ ...previous, field_roles: next }))} />
    <label><span className="field-label">Organisation (optional)</span><input maxLength={200} autoComplete="organization" className="field-input" value={form.organisation} onChange={(event) => update("organisation", event.target.value)} /></label>
    <label><span className="field-label">Bio (optional)</span><textarea maxLength={3000} rows={5} className="field-input py-3" value={form.bio} onChange={(event) => update("bio", event.target.value)} /></label>
    {error && <p role="alert" className="text-sm text-ember">{error}</p>}
    {notice && <p role="status" className="text-sm text-teal">{notice}</p>}
    <div className="flex flex-wrap justify-between gap-4"><Button variant="ghost" disabled={saving} onClick={close}>← Back</Button><Button type="submit" className="btn btn-primary h-auto" disabled={saving}>{saving ? "Saving…" : "Save profile"} →</Button></div>
  </form></section>;
}