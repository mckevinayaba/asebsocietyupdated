import { Link } from "@/lib/router";
import { illustratedBySlug, illustratedName } from "@/content/illustrated";
import { drawings } from "./Drawings";

// One piece of The Village Illustrated, placed in a section whose message it matches. The drawing
// carries its own accessible description, and the caption leads to the full lesson.
export function IllustratedCard({ slug, dark = false, className = "", layout = "stacked" }: { slug: string; dark?: boolean; className?: string; layout?: "stacked" | "band" }) {
  const piece = illustratedBySlug(slug);
  const Drawing = drawings[slug];
  if (!piece || !Drawing) return null;
  // Side by side across a whole section, so it never leaves a void in one column.
  if (layout === "band") return (
    <figure className={`grid gap-8 border-t border-hairline pt-10 lg:grid-cols-12 lg:items-center lg:gap-10 ${className}`}>
      <div role="img" aria-label={piece.alt} className="text-ink lg:col-span-6 [&_svg]:h-auto [&_svg]:w-full">
        <Drawing />
      </div>
      <figcaption className="lg:col-span-5 lg:col-start-8">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-umber">{illustratedName}</p>
        <p className="mt-3 font-display text-[1.5rem] leading-snug lg:text-[1.75rem]">{piece.caption}</p>
        <p className="mt-4 text-[1rem] leading-relaxed text-stone">{piece.lesson[0]}</p>
        <Link to={`/illustrated/${piece.slug}`} className="tlink mt-5 text-[0.875rem]">The lesson behind it <span className="arr" aria-hidden="true">→</span></Link>
      </figcaption>
    </figure>
  );
  return (
    <figure className={`${className}`}>
      <div role="img" aria-label={piece.alt} className={`${dark ? "text-ivory" : "text-ink"} border-t ${dark ? "border-night-line" : "border-hairline"} pt-6 [&_svg]:h-auto [&_svg]:w-full`}>
        <Drawing />
      </div>
      <figcaption className="mt-4">
        <p className={`text-[0.6875rem] font-semibold uppercase tracking-[0.16em] ${dark ? "text-sand" : "text-umber"}`}>{illustratedName}</p>
        <p className={`mt-2 font-display text-[1.25rem] leading-snug lg:text-[1.375rem] ${dark ? "text-ivory" : "text-ink"}`}>{piece.caption}</p>
        <Link to={`/illustrated/${piece.slug}`} className={`tlink mt-3 text-[0.875rem] ${dark ? "text-ivory" : ""}`}>The lesson behind it <span className="arr" aria-hidden="true">→</span></Link>
      </figcaption>
    </figure>
  );
}
