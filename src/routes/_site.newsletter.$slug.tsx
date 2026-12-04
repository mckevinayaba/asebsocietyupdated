import { createFileRoute } from "@tanstack/react-router";
import { NewsletterIssuePage } from "@/pages/village/Newsletter";
import { getPublicMeta } from "@/lib/community.public";
import { itemSeo } from "@/lib/seo";

export const Route = createFileRoute("/_site/newsletter/$slug")({
  loader: ({ params }) => getPublicMeta({ data: { slug: params.slug } }).catch(() => null),
  head: ({ params, loaderData }) => itemSeo(loaderData?.kind === "brief_issue" ? loaderData : null, { product: "The Village Brief", path: `/newsletter/${params.slug}`, image: "/og/illustrated/same-seeds-different-soil.png", article: true }),
  component: NewsletterIssuePage,
});
