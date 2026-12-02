import { createFileRoute } from "@tanstack/react-router";
import { IllustratedPiecePage } from "@/pages/Illustrated";
import { illustratedBySlug, illustratedName } from "@/content/illustrated";
import { seo } from "@/lib/seo";

// Each piece has its own address and share image, so a shared link shows the illustration itself.
export const Route = createFileRoute("/_site/illustrated/$slug")({
  head: ({ params }) => {
    const piece = illustratedBySlug(params.slug);
    if (!piece) return seo({ title: illustratedName, description: "Illustrated lessons about ecosystem building.", path: `/illustrated/${params.slug}`, noindex: true });
    return seo({ title: `${piece.title} | ${illustratedName}`, description: `${piece.caption} ${piece.lesson[0]!.slice(0, 120)}…`, path: `/illustrated/${piece.slug}`, image: `/og/illustrated/${piece.slug}.png` });
  },
  component: IllustratedPiecePage,
});
