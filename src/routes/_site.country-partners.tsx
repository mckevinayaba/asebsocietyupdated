import { createFileRoute } from "@tanstack/react-router";
import CountryPartners from "@/pages/institution/CountryPartners";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/country-partners")({
  head: () => seo({
    title: "Country Partners",
    description: "Who strengthens the people who spend their lives strengthening others? Build ASEB Society with us in your country: local leadership, continental purpose, shared prosperity.",
    path: "/country-partners",
    image: "/og/illustrated/who-waters-the-gardener.png",
  }),
  component: CountryPartners,
});
