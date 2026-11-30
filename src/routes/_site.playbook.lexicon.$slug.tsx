import { createFileRoute } from "@tanstack/react-router";
import { LexiconTermPage } from "@/pages/village/Lexicon";
import { seo } from "@/lib/seo";

// Metadata is deliberately generic. It never reads a definition, so an unpublished term cannot
// leak through page titles, descriptions or social previews.
export const Route = createFileRoute("/_site/playbook/lexicon/$slug")({
  head: ({ params }) => seo({ title: "Lexicon | The Playbook", description: "A working reference in the Lexicon of the African Ecosystem Building Playbook.", path: `/playbook/lexicon/${params.slug}`, image: "/og/playbook.png" }),
  component: LexiconTermPage,
});
