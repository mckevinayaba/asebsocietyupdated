import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@/lib/router";
import { Btn } from "@/components/Arrow";
import { listLexicon, lexiconCredits, lexiconHistory, lexiconSuggestionsOpen, type LexiconTerm } from "@/lib/community-data";
import { useCommunity } from "@/hooks/use-community";
import { lexiconStanding, lexiconStatusLabel, lexiconThemes } from "@/content/lexicon";
import { playbookChapters } from "@/content/products";
import { NotYetLive } from "@/components/village/Primitives";

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");
const chapterTitle = (slug: string) => playbookChapters.find((c) => c.slug === slug)?.title ?? slug;

function useLexicon() {
  const community = useCommunity();
  return useQuery({ queryKey: ["village", "lexicon", "en"], queryFn: () => listLexicon("en"), enabled: community.available, staleTime: 5 * 60_000 });
}

function Standing() {
  return <p className="border-l-2 border-signal pl-4 text-[0.875rem] leading-relaxed text-stone">{lexiconStanding}</p>;
}

// The A to Z of published working references. Only published terms are ever loaded.
export function LexiconPage() {
  const community = useCommunity();
  const terms = useLexicon();
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("");
  const shown = useMemo(() => (terms.data ?? []).filter((t) => (!theme || t.theme === theme) && (!query || `${t.term} ${t.definition}`.toLowerCase().includes(query.toLowerCase()))), [terms.data, query, theme]);
  const letters = [...new Set((terms.data ?? []).map((t) => t.term[0]!.toUpperCase()))].sort();
  const byLetter = (l: string) => shown.filter((t) => t.term[0]!.toUpperCase() === l);
  return (
    <>
      <header className="border-b border-hairline bg-paper">
        <div className="wrap pb-10 pt-12 lg:pb-14 lg:pt-16">
          <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone"><Link to="/playbook" className="underline underline-offset-4">The Playbook</Link> · Lexicon</nav>
          <h1 className="mt-5 text-display-lg">The Lexicon</h1>
          <p className="mt-5 max-w-prose text-[1.0625rem] leading-relaxed">A shared professional language for ecosystem building, part of the African Ecosystem Building Playbook. Each term gives a working definition, what it means in practice, an example and why it matters.</p>
          <div className="mt-6 max-w-prose"><Standing /></div>
        </div>
      </header>
      <section className="section-tight">
        <div className="wrap">
          {!community.available && community.ready ? <NotYetLive what="The Lexicon" /> : terms.isLoading ? <p className="text-stone">Loading…</p> : !terms.data?.length ? (
            <div className="border border-dashed border-hairline p-8">
              <p className="font-display text-[1.5rem]">The first working references are being reviewed.</p>
              <p className="mt-3 max-w-prose text-stone">Fourteen foundational terms are in editorial review, covering professional identity, levels of intervention, collective learning, measurement and institutional effectiveness. They appear here once they are approved for publication.</p>
              <div className="mt-5"><Btn to="/playbook" variant="line">Back to the Playbook</Btn></div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="block flex-1"><span className="field-label">Search the Lexicon</span><input type="search" className="field-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search terms and definitions" /></label>
                <label className="block sm:w-72"><span className="field-label">Theme</span><select className="field-input" value={theme} onChange={(e) => setTheme(e.target.value)}><option value="">All themes</option>{lexiconThemes.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}</select></label>
              </div>
              <nav aria-label="Letters" className="mt-6 flex flex-wrap gap-1">{letters.map((l) => <a key={l} href={`#letter-${l}`} className="grid h-10 w-10 place-items-center border border-hairline font-semibold hover:border-ink">{l}</a>)}</nav>
              <p className="mt-4 text-[0.8125rem] text-stone" aria-live="polite">{shown.length} of {terms.data.length} terms</p>
              <div className="mt-6 border-t border-ink">
                {letters.filter((l) => byLetter(l).length).map((l) => (
                  <section key={l} id={`letter-${l}`} aria-labelledby={`letter-title-${l}`} className="scroll-mt-28 border-b border-hairline py-6">
                    <h2 id={`letter-title-${l}`} className="font-display text-[2rem] leading-none text-ember">{l}</h2>
                    <dl className="mt-4 space-y-5">
                      {byLetter(l).map((t) => (
                        <div key={t.slug}>
                          <dt><Link to={`/playbook/lexicon/${t.slug}`} className="font-display text-[1.375rem] hover:text-ember">{t.term}</Link>{t.status !== "working_reference" && <span className="ml-2 text-[0.8125rem] text-stone">{lexiconStatusLabel[t.status]}</span>}</dt>
                          <dd className="mt-1 max-w-prose text-[0.9875rem] leading-relaxed text-stone">{t.definition}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
      <SuggestPanel />
    </>
  );
}

function SuggestPanel({ term }: { term?: LexiconTerm }) {
  const community = useCommunity();
  const open = useQuery({ queryKey: ["village", "lexicon-open"], queryFn: lexiconSuggestionsOpen, enabled: community.available, staleTime: 5 * 60_000 });
  return (
    <section className="section-tight border-t border-hairline bg-paper" aria-labelledby="suggest-title">
      <div className="wrap max-w-[48rem]">
        <h2 id="suggest-title" className="font-display text-[1.5rem]">Help refine the Lexicon</h2>
        {open.data ? (
          <>
            <p className="mt-3 text-stone">Suggest a new term, a correction, or how a term is used differently in your context. Every suggestion is reviewed by an editor before it shapes a published version, and you are credited as you choose.</p>
            <div className="mt-5"><Btn to={term ? `/contribute?kind=lexicon_suggestion&term=${term.slug}` : "/contribute?kind=lexicon_suggestion"}>Suggest {term ? "a change" : "a term"}</Btn></div>
          </>
        ) : <p className="mt-3 text-stone">Suggestions will open once the Society's privacy arrangements for contributions are approved. Until then, editors are refining the first working references.</p>}
      </div>
    </section>
  );
}

// One term: its published version, history and credits. Unpublished terms are not found.
export function LexiconTermPage() {
  const slug = useParams()["slug"] ?? "";
  const community = useCommunity();
  const terms = useLexicon();
  const term = terms.data?.find((t) => t.slug === slug);
  const history = useQuery({ queryKey: ["village", "lexicon-history", slug], queryFn: () => lexiconHistory(slug), enabled: !!term });
  const credits = useQuery({ queryKey: ["village", "lexicon-credits", slug], queryFn: () => lexiconCredits(slug), enabled: !!term });
  if (!community.available && community.ready) return <div className="wrap py-16"><NotYetLive what="The Lexicon" /></div>;
  if (terms.isLoading) return <p className="wrap py-16 text-stone">Loading…</p>;
  if (!term) return (
    <div className="wrap max-w-3xl py-20">
      <h1 className="text-display-sm">This term is not published.</h1>
      <p className="mt-4 text-stone">It may still be in editorial review, or the address may be wrong.</p>
      <div className="mt-6"><Btn to="/playbook/lexicon" variant="line">The Lexicon</Btn></div>
    </div>
  );
  const related = (terms.data ?? []).filter((t) => term.related_concepts.includes(t.concept));
  const section = (title: string, body: string) => body ? <section className="mt-8"><h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">{title}</h2><p className="mt-2 text-[1.0625rem] leading-relaxed">{body}</p></section> : null;
  return (
    <>
      <article className="wrap max-w-[48rem] pb-12 pt-12 lg:pt-16">
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone"><Link to="/playbook" className="underline underline-offset-4">The Playbook</Link> · <Link to="/playbook/lexicon" className="underline underline-offset-4">Lexicon</Link></nav>
        <p className="mt-6 text-[0.8125rem] text-stone">{lexiconThemes.find((x) => x.key === term.theme)?.label} · {lexiconStatusLabel[term.status]} · Version {term.version}</p>
        <h1 className="mt-2 text-display-lg">{term.term}</h1>
        <p className="mt-6 font-display text-[1.5rem] leading-snug lg:text-[1.75rem]">{term.definition}</p>
        <div className="mt-6"><Standing /></div>
        {section("In plain language", term.explanation)}
        {section("A practical example", term.example)}
        {section("Why it matters", term.why_it_matters)}
        {section("Context and usage", term.usage_note)}
        {related.length > 0 && <section className="mt-8"><h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">Related terms</h2><ul className="mt-2 flex flex-wrap gap-2">{related.map((r) => <li key={r.slug}><Link to={`/playbook/lexicon/${r.slug}`} className="tag hover:border-ink">{r.term}</Link></li>)}</ul></section>}
        {term.chapters.length > 0 && <section className="mt-8"><h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">In the Playbook</h2><ul className="mt-2 space-y-1">{term.chapters.map((c) => <li key={c}><Link to={`/playbook/${c}`} className="underline underline-offset-4">{chapterTitle(c)}</Link></li>)}</ul></section>}
        {term.references_list.length > 0 && <section className="mt-8"><h2 className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">References</h2><ul className="mt-2 space-y-1.5 text-[0.9375rem]">{term.references_list.map((r) => <li key={r.label}>{r.href ? (r.href.startsWith("/") ? <Link to={r.href} className="underline underline-offset-4">{r.label}</Link> : <a href={r.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{r.label}</a>) : r.label}{r.note ? <span className="text-stone">. {r.note}</span> : null}</li>)}</ul></section>}
        <dl className="mt-10 grid gap-x-6 gap-y-2 border-t border-hairline pt-5 text-[0.875rem] sm:grid-cols-[10rem_1fr]">
          <dt className="text-stone">Language</dt><dd>English</dd>
          <dt className="text-stone">Published</dt><dd>{fmt(term.published_at)}</dd>
          {term.last_reviewed_on && <><dt className="text-stone">Last reviewed</dt><dd>{fmt(term.last_reviewed_on)}</dd></>}
          {term.next_review_on && <><dt className="text-stone">Next review</dt><dd>{fmt(term.next_review_on)}</dd></>}
          {(credits.data?.length ?? 0) > 0 && <><dt className="text-stone">With contributions from</dt><dd>{credits.data!.map((c) => c.display_name).join(", ")}</dd></>}
        </dl>
        {(history.data?.length ?? 0) > 1 && (
          <section className="mt-10" aria-labelledby="history-title">
            <h2 id="history-title" className="font-display text-[1.375rem]">Version history</h2>
            <ol className="mt-3 border-t border-hairline">{history.data!.map((h) => <li key={h.version} className="border-b border-hairline py-3 text-[0.9375rem]"><p className="font-semibold">Version {h.version}{h.current ? " (current)" : ""} · <span className="font-normal text-stone">{fmt(h.published_at)}</span></p>{h.change_note && <p className="text-stone">{h.change_note}</p>}{!h.current && <p className="mt-1 text-stone">{h.definition}</p>}</li>)}</ol>
          </section>
        )}
      </article>
      <SuggestPanel term={term} />
    </>
  );
}
