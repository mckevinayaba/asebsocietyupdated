import { Link } from "@/lib/router";
import { evidenceNotes } from "@/content/evidence";

// A short quotation from the Evidence Library, set beside the argument it supports. It always
// names its source and links to the library, where the full summary and link to the paper live.
export function EvidenceNote({ id, dark = false, className = "" }: { id: keyof typeof evidenceNotes; dark?: boolean; className?: string }) {
  const note = evidenceNotes[id];
  return (
    <figure className={`border-l-2 border-signal pl-5 ${className}`}>
      <p className={`text-[0.6875rem] font-semibold uppercase tracking-[0.16em] ${dark ? "text-sand" : "text-umber"}`}>From the evidence</p>
      <blockquote className={`mt-3 font-display text-[1.25rem] leading-snug ${dark ? "text-ivory" : "text-ink"}`}>
        <p>“{note.quote}”</p>
      </blockquote>
      <figcaption className={`mt-3 text-[0.8125rem] leading-relaxed ${dark ? "text-ivory/70" : "text-stone"}`}>
        {note.source}. <Link to="/evidence" className={`underline underline-offset-4 ${dark ? "hover:text-ivory" : "hover:text-ink"}`}>Evidence Library</Link>
      </figcaption>
    </figure>
  );
}
