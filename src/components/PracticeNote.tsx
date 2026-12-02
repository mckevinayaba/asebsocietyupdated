import { practiceNotes, type PracticeNoteId } from "@/content/practice-notes";

// One of the Society's own positions, set beside the argument it supports.
export function PracticeNote({ id, dark = false, className = "" }: { id: PracticeNoteId; dark?: boolean; className?: string }) {
  return (
    <aside className={`border-l-2 border-signal pl-5 ${className}`}>
      <p className={`text-[0.6875rem] font-semibold uppercase tracking-[0.16em] ${dark ? "text-sand" : "text-umber"}`}>How we see it</p>
      <p className={`mt-3 font-display text-[1.25rem] leading-snug ${dark ? "text-ivory" : "text-ink"}`}>{practiceNotes[id]}</p>
    </aside>
  );
}
