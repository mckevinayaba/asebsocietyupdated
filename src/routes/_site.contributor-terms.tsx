import { createFileRoute } from "@tanstack/react-router";
import { policyBySlug } from "@/content/policies";
import { PolicyPage } from "@/pages/legal/Policy";
import { policyHead } from "@/lib/policy-route";

function ContributorTermsPage() {
  return <PolicyPage policy={policyBySlug("contributor-terms")} />;
}

export const Route = createFileRoute("/_site/contributor-terms")({
  head: () => policyHead("contributor-terms"),
  component: ContributorTermsPage,
});
