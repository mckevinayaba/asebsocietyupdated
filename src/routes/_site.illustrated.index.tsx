import { createFileRoute } from "@tanstack/react-router";
import { IllustratedIndexPage } from "@/pages/Illustrated";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/illustrated/")({
  head: () => seo({ title: "The Village Illustrated", description: "Short illustrated lessons about how entrepreneurial ecosystems work, why they matter and the people who build them.", path: "/illustrated", image: "/og/illustrated/same-seeds-different-soil.png" }),
  component: IllustratedIndexPage,
});
