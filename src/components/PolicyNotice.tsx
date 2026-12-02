import { Link } from "@/lib/router";
import { isPolicyInForce, policiesInForce, policyBySlug } from "@/content/policies";

// A short pointer to the Privacy Notice for forms that collect personal information. It renders
// nothing until the Privacy Notice is in force, so no form links to an unapproved policy.
export function PrivacyNotice({ className = "" }: { className?: string }) {
  const privacy = policyBySlug("privacy");
  if (!isPolicyInForce(privacy)) return null;
  return <p className={`text-[0.8125rem] text-stone ${className}`}>Read how we handle your information in our <Link to={privacy.path} className="underline underline-offset-4 hover:text-ink">Privacy Notice</Link>.</p>;
}

// The footer's policy links. Only policies in force are listed.
export function PolicyLinks({ className = "" }: { className?: string }) {
  const list = policiesInForce();
  if (list.length === 0) return null;
  return (
    <nav aria-label="Policies" className={className}>
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {list.map((p) => <li key={p.slug}><Link to={p.path} className="underline underline-offset-4 hover:text-ivory">{p.title}</Link></li>)}
      </ul>
    </nav>
  );
}
