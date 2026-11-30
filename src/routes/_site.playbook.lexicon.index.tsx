import { createFileRoute } from "@tanstack/react-router";
import { LexiconPage } from "@/pages/village/Lexicon";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/playbook/lexicon/")({
  head: () => seo({ title: "The Lexicon | The Playbook", description: "Shared professional language for ecosystem building in Africa: evolving working references, part of the African Ecosystem Building Playbook.", path: "/playbook/lexicon", image: "/og/playbook.png" }),
  component: LexiconPage,
});
