import { useQuery } from "@tanstack/react-query";
import { BriefInvite } from "@/components/village/BriefSubscribe";
import { Link, useParams } from "@/lib/router";
import { getChapter, listChapters, listLexicon, listLive } from "@/lib/community-data";
import { playbookChapters, products, tagline } from "@/content/products";
import { useCommunity, useEngagement, EngagementProvider } from "@/hooks/use-community";
import { ContentCard } from "@/components/village/ContentCard";
import { NotYetLive, Prose, timeAgo } from "@/components/village/Primitives";
import { Btn, TLink } from "@/components/Arrow";
import { productProblems } from "@/content/proposition";
import { ContributionPrompts } from "@/components/proposition/ContributionPrompts";
import { IllustratedCard } from "@/components/illustrated/IllustratedCard";
import { PracticeNote } from "@/components/PracticeNote";
import { principlesNote, workingPrinciples } from "@/content/principles";

const statusText: Record<string, string> = {
  proposed: "Proposed topic", open: "Open for contributions", drafting: "Being drafted", in_review: "In editorial review", published: "Published edition", archived: "Archived",
};

// The African Ecosystem Building Playbook: a living publication Africa writes together.
export function PlaybookPage() {
  const community = useCommunity();
  const chapters = useQuery({ queryKey: ["village", "chapters"], queryFn: listChapters, enabled: community.available });
  const list = chapters.data?.length ? chapters.data.map((c) => ({ slug: c.slug, title: c.title, call: c.contribution_call, status: c.status, version: c.current_version }))
    : playbookChapters.map((c) => ({ ...c, status: "proposed", version: 0 }));
  return (
    <>
      <header className="on-dark relative isolate overflow-hidden bg-night text-ivory">
        <div className="wrap grid gap-10 pb-14 pt-14 lg:grid-cols-12 lg:pb-20 lg:pt-20">
          <div className="lg:col-span-7">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-sand">A living, collaborative publication</p>
            <h1 className="mt-5 font-display text-hero">The African Ecosystem Building Playbook</h1>
            <p className="mt-4 font-display text-[1.5rem] italic text-sand">{tagline}</p>
          </div>
          <div className="flex flex-col justify-end lg:col-span-5">
            <p className="text-[1.0625rem] leading-relaxed text-ivory/85">{products.playbook.line} Practitioners, founders, researchers and institutions contribute what they know. Editors weave it into chapters, with every contributor credited and every source kept.</p>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-ivory/70">{productProblems.playbook}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><Btn to="/contribute?kind=playbook_contribution" variant="signal">Contribute to a chapter</Btn><a href="#chapters" className="btn btn-line">Read the chapters <span className="arr" aria-hidden="true">↓</span></a></div>
          </div>
        </div>
      </header>
      <section id="chapters" className="section scroll-mt-24">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="eyebrow">How it works</p>
            <ol className="mt-6 space-y-5 text-[0.9875rem] leading-relaxed text-stone">
              <li><span className="block font-semibold text-ink">You contribute</span>Your experience, a case, a method or evidence, against a chapter's open call.</li>
              <li><span className="block font-semibold text-ink">Editors review</span>They may ask for evidence or clarification. Your original contribution is always preserved.</li>
              <li><span className="block font-semibold text-ink">Chapters evolve</span>Approved material informs versioned chapter drafts, with contributors credited and sources cited.</li>
            </ol>
            <p className="mt-6 border-l-2 border-signal pl-4 text-[0.875rem] text-stone">These are proposed editorial topics. No chapter is an institutional standard until it is published as one. The Playbook is written from African practice, by the people who do the work.</p>
            <IllustratedCard slug="the-dusty-report" className="mt-12 hidden lg:block" />
            <PracticeNote id="knowledge" className="mt-12 hidden lg:block" />
          </div>
          <ol className="border-t border-ink lg:col-span-7 lg:col-start-6">
            {list.map((c) => (
              <li key={c.slug} className="border-b border-hairline">
                <Link to={`/playbook/${c.slug}`} className="group grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline">
                  <span><span className="block font-display text-[1.375rem] leading-snug group-hover:text-ember">{c.title}</span><span className="mt-1 block text-[0.875rem] text-stone">{c.call}</span></span>
                  <span className="flex items-center gap-2 whitespace-nowrap text-[0.8125rem]"><span className={`status-dot ${c.status === "published" ? "bg-teal" : c.status === "open" ? "bg-signal" : "border border-stone/50"}`} aria-hidden="true" />{statusText[c.status] ?? c.status}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        {!community.available && community.ready && <div className="wrap mt-10"><NotYetLive what="Playbook contributions" /></div>}
      </section>
      <section className="section border-t border-hairline bg-paper" aria-labelledby="principles-title">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <p className="eyebrow">Working principles</p>
              <h2 id="principles-title" className="mt-5 text-display-sm">Six principles for ecosystem builders.</h2>
            </div>
            <p className="text-[1rem] leading-relaxed text-stone lg:col-span-5 lg:col-start-8 lg:self-end">{principlesNote}</p>
          </div>
          <ul className="mt-10 grid gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {workingPrinciples.map((p) => (
              <li key={p.title} className="flex flex-col justify-between gap-6 bg-ivory p-6">
                <div>
                  <h3 className="font-display text-[1.375rem] leading-snug">{p.title}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">{p.line}</p>
                </div>
                <TLink to={p.to}>{p.label}</TLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section-tight border-t border-hairline" aria-labelledby="lexicon-title">
        <div className="wrap grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="eyebrow">Part of the Playbook</p>
            <h2 id="lexicon-title" className="mt-4 text-display-sm">The Lexicon: a shared professional language.</h2>
            <p className="mt-4 max-w-prose text-[1rem] leading-relaxed text-stone">Working definitions of the terms ecosystem builders use, from ecosystem building and communities of practice to the difference between an output, an outcome and impact. Evolving working references, not standards.</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9"><Btn to="/playbook/lexicon" variant="line">Open the Lexicon</Btn></div>
        </div>
      </section>
      <section className="section border-t border-hairline bg-paper" aria-labelledby="calls-title">
        <div className="wrap">
          <p className="eyebrow">Open calls for knowledge</p>
          <h2 id="calls-title" className="mt-5 max-w-[24ch] text-display-sm">Questions the field is asking itself.</h2>
          <p className="mt-4 max-w-prose text-[1rem] leading-relaxed text-stone">Prompts for contributors, not quotations from anyone. Answer one in the product that suits it, or pass it to someone who should.</p>
          <div className="mt-10"><ContributionPrompts sharePath="/playbook" /></div>
        </div>
      </section>
    </>
  );
}

export function PlaybookChapterPage() {
  const { slug = "" } = useParams();
  const community = useCommunity();
  const fallback = playbookChapters.find((c) => c.slug === slug);
  const chapter = useQuery({ queryKey: ["village", "chapter", slug], queryFn: () => getChapter(slug), enabled: community.available });
  // Published working references linked to this chapter. Unpublished terms are never returned.
  const lexicon = useQuery({ queryKey: ["village", "lexicon", "en"], queryFn: () => listLexicon("en"), enabled: community.available, staleTime: 5 * 60_000 });
  const chapterTerms = (lexicon.data ?? []).filter((t) => t.chapters.includes(slug));
  const contributions = useQuery({ queryKey: ["village", "chapter-contributions", chapter.data?.chapter.id], queryFn: () => listLive({ kinds: ["playbook_contribution"], chapterId: chapter.data!.chapter.id, limit: 50 }), enabled: !!chapter.data?.chapter.id });
  const engagement = useEngagement([]);
  const data = chapter.data?.chapter;
  const title = data?.title ?? fallback?.title;
  if (!title) return <div className="wrap py-20"><h1 className="text-display-sm">Chapter not found.</h1><Link to="/playbook" className="tlink mt-6">The Playbook <span className="arr" aria-hidden="true">→</span></Link></div>;
  const call = data?.contribution_call ?? fallback?.call ?? "";
  const status = data?.status ?? "proposed";
  const version = chapter.data?.version;
  const following = data ? engagement.following("chapter", data.slug) : false;
  return (
    <div className="pb-20">
      <header className="border-b border-hairline bg-paper">
        <div className="wrap max-w-[52rem] pb-10 pt-10 lg:pt-16">
          <Link to="/playbook" className="text-[0.875rem] text-stone hover:text-ink">← The African Ecosystem Building Playbook</Link>
          <p className="mt-8 flex items-center gap-2 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-umber"><span className={`status-dot ${status === "published" ? "bg-teal" : "bg-signal"}`} aria-hidden="true" />{statusText[status]}{version ? ` · Version ${version.version}` : ""}</p>
          <h1 className="mt-4 font-display text-[2.25rem] leading-tight lg:text-[3.25rem]">{title}</h1>
          {data?.introduction && <div className="mt-6 text-[1.0625rem] leading-relaxed text-stone"><Prose text={data.introduction} /></div>}
          <div className="mt-8 border-l-2 border-signal bg-ivory p-5">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-ember">Open contribution call</p>
            <p className="mt-2 font-display text-[1.375rem] leading-snug">{call}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Btn to={`/contribute?kind=playbook_contribution&chapter=${slug}`}>Contribute to this chapter</Btn>
              {engagement.signedIn && data && <button type="button" className="btn btn-line" aria-pressed={following} onClick={() => void engagement.toggleFollow("chapter", data.slug, !following)}>{following ? "Following" : "Follow this chapter"}</button>}
            </div>
          </div>
        </div>
      </header>
      <div className="wrap max-w-[52rem]">
        <section className="mt-12" aria-labelledby="draft-title">
          <h2 id="draft-title" className="font-display text-[1.75rem]">Current text</h2>
          {version ? (<><p className="mt-2 text-[0.875rem] text-stone">Version {version.version}, published {timeAgo(version.created_at)}{version.note ? `. ${version.note}` : ""}</p><div className="mt-6 text-[1.0625rem] leading-relaxed"><Prose text={version.body} /></div></>)
            : <p className="mt-3 text-stone">No version of this chapter has been published yet. It is built from the contributions below as editors review them.</p>}
        </section>
        {chapterTerms.length > 0 && (
          <section className="mt-12" aria-labelledby="chapter-terms-title">
            <h2 id="chapter-terms-title" className="font-display text-[1.375rem]">Terms used in this chapter</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{chapterTerms.map((t) => <li key={t.slug}><Link to={`/playbook/lexicon/${t.slug}`} className="tag hover:border-ink">{t.term}</Link></li>)}</ul>
          </section>
        )}
        <div className="mt-12"><BriefInvite /></div>
        <section className="mt-14" aria-labelledby="contributions-title">
          <h2 id="contributions-title" className="font-display text-[1.75rem]">Published contributions</h2>
          {!community.available ? <div className="mt-4"><NotYetLive what="Playbook contributions" /></div>
            : contributions.data?.length ? <EngagementProvider ids={contributions.data.map((c) => c.id)}><div className="mt-2">{contributions.data.map((c) => <ContentCard key={c.id} item={c} />)}</div></EngagementProvider>
            : <p className="mt-3 text-stone">No contributions have been published for this chapter yet.</p>}
        </section>
      </div>
    </div>
  );
}
