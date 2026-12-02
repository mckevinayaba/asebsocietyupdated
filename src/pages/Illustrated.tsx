import { useState } from "react";
import { Link, useParams } from "@/lib/router";
import { BackLink } from "@/components/BackLink";
import { drawings } from "@/components/illustrated/Drawings";
import { illustratedBySlug, illustratedCredit, illustratedName, illustratedNote, illustratedPieces } from "@/content/illustrated";
import { siteOrigin } from "@/lib/seo";

// The collection: every piece of The Village Illustrated, in one place.
export function IllustratedIndexPage() {
  return (
    <>
      <header className="border-b border-hairline bg-paper">
        <div className="wrap pb-12 pt-12 lg:pb-16 lg:pt-16">
          <p className="eyebrow">{illustratedName}</p>
          <h1 className="mt-6 max-w-[20ch] font-display text-[2.375rem] leading-[1.06] sm:text-[3rem]">Ecosystem building, drawn simply.</h1>
          <p className="mt-6 max-w-prose text-[1.0625rem] leading-relaxed">Short illustrated lessons about how entrepreneurial ecosystems work, why they matter and the people who build them. For anyone meeting the idea for the first time, and for practitioners looking for a better way to explain their work.</p>
        </div>
      </header>
      <section className="section-tight">
        <ul className="wrap grid gap-x-10 gap-y-14 sm:grid-cols-2">
          {illustratedPieces.map((piece) => {
            const Drawing = drawings[piece.slug];
            return (
              <li key={piece.slug}>
                <Link to={`/illustrated/${piece.slug}`} className="group block">
                  <div role="img" aria-label={piece.alt} className="border-t border-hairline pt-6 text-ink [&_svg]:h-auto [&_svg]:w-full">{Drawing && <Drawing />}</div>
                  <p className="mt-4 font-display text-[1.5rem] leading-snug group-hover:text-ember">{piece.title}</p>
                  <p className="mt-1 text-[1rem] text-stone">{piece.caption}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function ShareRow({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${siteOrigin}${path}`;
  const text = `${title}, from ${illustratedName} by ASEB Society`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 2500); } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.9375rem]" aria-label="Share this lesson">
      <span className="text-stone">Share</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener" className="tlink">WhatsApp</a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener" className="tlink">LinkedIn</a>
      <button type="button" onClick={() => void copy()} className="tlink">{copied ? "Link copied" : "Copy link"}</button>
    </div>
  );
}

// One piece and its lesson, with its own address so it can be shared.
export function IllustratedPiecePage() {
  const { slug = "" } = useParams();
  const piece = illustratedBySlug(slug);
  const Drawing = drawings[slug];
  if (!piece || !Drawing) return (
    <div className="wrap max-w-3xl py-20">
      <h1 className="text-display-sm">This illustration is not available.</h1>
      <Link to="/illustrated" className="tlink mt-6">{illustratedName} <span className="arr" aria-hidden="true">→</span></Link>
    </div>
  );
  const others = illustratedPieces.filter((p) => p.slug !== piece.slug).slice(0, 3);
  return (
    <article className="pb-20">
      <div className="wrap max-w-[52rem] pt-10 lg:pt-14">
        <BackLink fallback="/illustrated" label="Back" className="mb-4" />
        <Link to="/illustrated" className="block w-fit text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-umber hover:text-ember">{illustratedName}</Link>
        <h1 className="mt-4 font-display text-[2.25rem] leading-[1.08] lg:text-[3rem]">{piece.title}</h1>
        <figure className="mt-8">
          <div role="img" aria-label={piece.alt} className="border-y border-hairline bg-ivory px-4 py-8 text-ink sm:px-10 [&_svg]:h-auto [&_svg]:w-full">
            <Drawing />
          </div>
          <figcaption className="mt-5 font-display text-[1.5rem] leading-snug lg:text-[1.75rem]">{piece.caption}</figcaption>
        </figure>
        <div className="mt-8 space-y-5 text-[1.0625rem] leading-relaxed">
          {piece.lesson.map((p) => <p key={p}>{p}</p>)}
        </div>
        <ul className="mt-8 space-y-2 border-l-2 border-signal pl-5">
          {piece.links.map((l) => <li key={l.to}><Link to={l.to} className="tlink">{l.label} <span className="arr" aria-hidden="true">→</span></Link></li>)}
          <li><Link to="/the-field" className="tlink">Discuss it in The Field <span className="arr" aria-hidden="true">→</span></Link></li>
        </ul>
        <div className="mt-10 border-t border-hairline pt-6"><ShareRow title={piece.title} path={`/illustrated/${piece.slug}`} /></div>
        <p className="mt-6 text-[0.8125rem] text-stone">{illustratedCredit}. {illustratedNote}</p>
      </div>
      <section className="wrap mt-16" aria-labelledby="more-title">
        <h2 id="more-title" className="font-display text-[1.5rem]">More from {illustratedName}</h2>
        <ul className="mt-6 grid gap-8 sm:grid-cols-3">
          {others.map((o) => {
            const D = drawings[o.slug];
            return (
              <li key={o.slug}>
                <Link to={`/illustrated/${o.slug}`} className="group block">
                  <div aria-hidden="true" className="text-ink [&_svg]:h-auto [&_svg]:w-full">{D && <D />}</div>
                  <p className="mt-3 font-display text-[1.125rem] leading-snug group-hover:text-ember">{o.title}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </article>
  );
}
