import { createFileRoute } from "@tanstack/react-router";
import { NewsletterConfirmPage } from "@/pages/village/NewsletterLinks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/newsletter/confirm")({
  head: () => seo({ title: "Confirm your subscription | The Village Brief", description: "Confirm your subscription to The Village Brief.", path: "/newsletter/confirm", noindex: true }),
  component: NewsletterConfirmPage,
});
