import { createFileRoute } from "@tanstack/react-router";
import Ambassadors from "@/pages/institution/Ambassadors";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/ambassadors")({
  head: () => seo({ title: "Ambassadors", description: "What if everything you have learned could help build something beyond your own ecosystem? Become an ASEB Society Ambassador.", path: "/ambassadors", image: "/og/illustrated/knowledge-should-travel.png" }),
  component: Ambassadors,
});
