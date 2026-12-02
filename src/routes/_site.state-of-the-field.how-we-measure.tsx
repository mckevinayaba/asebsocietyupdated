import { createFileRoute } from "@tanstack/react-router";
import { MeasurementPage } from "@/pages/village/Measurement";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/state-of-the-field/how-we-measure")({
  head: () => seo({ title: "How we measure", description: "How ASEB Society measures ecosystem building: what we count, what we look for, and what we will never claim.", path: "/state-of-the-field/how-we-measure", image: "/og/illustrated/same-ambition-different-starting-points.png" }),
  component: MeasurementPage,
});
