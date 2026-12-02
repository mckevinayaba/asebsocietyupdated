import { createFileRoute } from "@tanstack/react-router";
import { policyBySlug } from "@/content/policies";
import { PolicyPage } from "@/pages/legal/Policy";
import { policyHead } from "@/lib/policy-route";

function EditorialPolicyPage() {
  return <PolicyPage policy={policyBySlug("editorial-policy")} />;
}

export const Route = createFileRoute("/_site/editorial-policy")({
  head: () => policyHead("editorial-policy"),
  component: EditorialPolicyPage,
});
