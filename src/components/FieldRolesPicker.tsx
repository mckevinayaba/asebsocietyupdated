import { constituencies, roles } from "@/content/field";
import { MAX_FIELD_ROLES } from "@/lib/field-roles";

// Choose a main role in the field and up to four more. People in an ecosystem rarely hold one
// role: the same person can be an ecosystem builder, a mentor and an angel investor at once.
export function FieldRolesPicker({ value, onChange, required = false }: { value: string[]; onChange: (next: string[]) => void; required?: boolean }) {
  const main = value[0] ?? "";
  const others = value.slice(1);
  const full = others.length >= MAX_FIELD_ROLES - 1;
  const setMain = (slug: string) => onChange(slug ? [slug, ...others.filter((s) => s !== slug)] : others);
  const toggle = (slug: string) => onChange(others.includes(slug) ? [main, ...others.filter((s) => s !== slug)].filter(Boolean) : [main, ...others, slug].filter(Boolean));
  return (
    <fieldset className="space-y-5">
      <legend className="field-label">Your roles in the field</legend>
      <p className="-mt-1 text-[0.875rem] text-stone">Most people in an ecosystem hold more than one role. Choose your main role, then any others you also hold.</p>
      <label className="block">
        <span className="field-label">Main role</span>
        <select required={required} className="field-input" value={main} onChange={(e) => setMain(e.target.value)}>
          <option value="">Select a role</option>
          {constituencies.map((c) => (
            <optgroup key={c.slug} label={c.name}>
              {roles.filter((r) => r.constituency === c.slug).map((r) => <option key={r.slug} value={r.slug}>{r.role}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <div>
        <p className="field-label">Other roles you also hold <span className="font-normal text-stone">(up to {MAX_FIELD_ROLES - 1})</span></p>
        {!main ? <p className="mt-2 text-[0.875rem] text-stone">Choose your main role first.</p> : (
          <div className="mt-3 space-y-4">
            {constituencies.map((c) => (
              <div key={c.slug}>
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-stone">{c.name}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {roles.filter((r) => r.constituency === c.slug && r.slug !== main).map((r) => {
                    const on = others.includes(r.slug);
                    return (
                      <label key={r.slug} className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 border px-3 text-[0.875rem] transition-colors ${on ? "border-ink bg-paper font-semibold" : "border-hairline hover:border-ink"} ${!on && full ? "cursor-not-allowed opacity-50" : ""}`}>
                        <input type="checkbox" className="h-4 w-4" checked={on} disabled={!on && full} onChange={() => toggle(r.slug)} />
                        {r.role}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </fieldset>
  );
}

// Role labels for display, linking to each role's page in the field.
export function fieldRoleLabel(slug: string): string {
  return roles.find((r) => r.slug === slug)?.role ?? slug;
}
