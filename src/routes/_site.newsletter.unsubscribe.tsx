import { createFileRoute } from "@tanstack/react-router";
import { NewsletterUnsubscribePage } from "@/pages/village/NewsletterLinks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/newsletter/unsubscribe")({
  head: () => seo({ title: "Unsubscribe | The Village Brief", description: "Unsubscribe from The Village Brief.", path: "/newsletter/unsubscribe", noindex: true }),
  component: NewsletterUnsubscribePage,
});
