import { Link } from "@/lib/router";
import { isPolicyInForce, policies, policyContact, type Policy } from "@/content/policies";

const formatDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// One layout for every Society policy. A policy that is not yet in force says so plainly at the
// top, so the text can be reviewed on a preview without being presented as the Society's policy.
export function PolicyPage({ policy }: { policy: Policy }) {
  const inForce = isPolicyInForce(policy);
  const others = policies.filter((p) => p.slug !== policy.slug && (isPolicyInForce(p) || !inForce));
  return (
    <article className="wrap max-w-[48rem] pb-20 pt-12 lg:pt-16">
      {!inForce && (
        <div role="note" className="mb-10 border border-signal bg-paper p-5">
          <p className="font-semibold">Draft for review. This policy is not yet in force.</p>
          <p className="mt-1 text-[0.9375rem] text-stone">It has not been approved by ASEB Society and does not yet govern the platform. It is shared so that it can be reviewed before it is adopted.</p>
          {import.meta.env.DEV && policy.openItems.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[0.875rem] text-stone">
              {policy.openItems.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
        </div>
      )}
      <p className="eyebrow">ASEB Society</p>
      <h1 className="mt-5 text-display-md">{policy.title}</h1>
      <p className="mt-4 text-[0.9375rem] text-stone">
        Version {policy.version} · Last updated {policy.updated}
        {inForce && policy.approvedOn ? ` · In force from ${formatDate(policy.approvedOn)}` : ""}
      </p>
      <div className="mt-10 space-y-8">
        {policy.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-[1.375rem]">{section.title}</h2>
            {section.body.map((p) => <p key={p} className="mt-2 text-[1.0625rem] leading-relaxed">{p}</p>)}
            {section.list && (
              <ul className="mt-3 space-y-2">
                {section.list.map((item) => (
                  <li key={item} className="flex gap-3 text-[1.0625rem] leading-relaxed">
                    <span aria-hidden="true" className="mt-[0.75em] block h-px w-4 shrink-0 bg-signal" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <div className="mt-12 border-t border-hairline pt-5 text-[0.9375rem]">
        <p>Questions about this policy: <a href={`mailto:${policyContact}`} className="underline underline-offset-4">{policyContact}</a></p>
        {others.length > 0 && (
          <p className="mt-3 text-stone">Also read: {others.map((p, i) => <span key={p.slug}>{i > 0 && ", "}<Link to={p.path} className="underline underline-offset-4 hover:text-ink">{p.title}</Link></span>)}</p>
        )}
      </div>
    </article>
  );
}
