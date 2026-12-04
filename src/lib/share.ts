import { siteOrigin } from "@/lib/seo";

export type ShareLink = { label: "LinkedIn" | "Facebook" | "X" | "WhatsApp" | "Email"; href: string; external: boolean };

// Canonical, untracked sharing addresses. The article URL always belongs to the public site,
// regardless of the browser or app in which the reader opened the email.
export function issueShareUrl(slug: string): string {
  return `${siteOrigin}/newsletter/${slug}`;
}

export function issueShareLinks(title: string, slug: string): ShareLink[] {
  const url = issueShareUrl(slug);
  const text = `${title}. The Village Brief, ASEB Society.`;
  return [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, external: true },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, external: true },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, external: true },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, external: true },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\nRead the complete issue: ${url}`)}`, external: false },
  ];
}
