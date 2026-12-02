import { createFileRoute } from "@tanstack/react-router";
import { policyBySlug } from "@/content/policies";
import { PolicyPage } from "@/pages/legal/Policy";
import { policyHead } from "@/lib/policy-route";

function PrivacyPage() {
  return <PolicyPage policy={policyBySlug("privacy")} />;
}

export const Route = createFileRoute("/_site/privacy")({
  head: () => policyHead("privacy"),
  component: PrivacyPage,
});
