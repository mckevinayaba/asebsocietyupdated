import { createFileRoute } from "@tanstack/react-router";
import { policyBySlug } from "@/content/policies";
import { PolicyPage } from "@/pages/legal/Policy";
import { policyHead } from "@/lib/policy-route";

function TermsPage() {
  return <PolicyPage policy={policyBySlug("terms")} />;
}

export const Route = createFileRoute("/_site/terms")({
  head: () => policyHead("terms"),
  component: TermsPage,
});
