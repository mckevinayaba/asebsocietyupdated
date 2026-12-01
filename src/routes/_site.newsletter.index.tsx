import { createFileRoute } from "@tanstack/react-router";
import { NewsletterPage } from "@/pages/village/Newsletter";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/newsletter/")({
  head: () => seo({ title: "The Village Brief", description: "ASEB Society's newsletter, every two weeks: notes from Africa's ecosystem building field, with an archive of every past issue.", path: "/newsletter", image: "/og/field.png" }),
  component: NewsletterPage,
});
