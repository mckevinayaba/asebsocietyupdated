import { isPolicyInForce, policyBySlug, type PolicySlug } from "@/content/policies";
import { seo } from "@/lib/seo";

// Route metadata for a policy. A policy that is not in force is kept out of search engines.
export function policyHead(slug: PolicySlug) {
  const policy = policyBySlug(slug);
  return seo({ title: policy.title, description: policy.description, path: policy.path, noindex: !isPolicyInForce(policy) });
}
