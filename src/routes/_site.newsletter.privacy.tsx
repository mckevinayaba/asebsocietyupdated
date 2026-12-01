import { createFileRoute } from "@tanstack/react-router";
import { NewsletterPrivacyPage } from "@/pages/village/NewsletterPrivacy";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/newsletter/privacy")({
  head: () => seo({ title: "Privacy Notice | The Village Brief", description: "How ASEB Society and beehiiv use your email address for The Village Brief, and how to unsubscribe or make a request.", path: "/newsletter/privacy" }),
  component: NewsletterPrivacyPage,
});
