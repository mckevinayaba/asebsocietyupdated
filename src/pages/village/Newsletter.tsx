import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@/lib/router";
import { BackLink } from "@/components/BackLink";
import { BriefSubscribeForm, useBriefOpen } from "@/components/village/BriefSubscribe";
import { NotYetLive, Prose } from "@/components/village/Primitives";
import { briefDescription } from "@/lib/brief/brief";
import { getBySlug, listLive } from "@/lib/community-data";
import { excerpt } from "@/lib/community";
import { useCommunity } from "@/hooks/use-community";

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

// The Village Brief: what it is, how to subscribe once subscriptions open, and every past issue.
// Issues are editorial platform content ('brief_issue'), published by editors after each send.
export function NewsletterPage() {
  const community = useCommunity();
  const open = useBriefOpen();
  const issues = useQuery({ queryKey: ["village", "brief-issues"], queryFn: () => listLive({ kinds: ["brief_issue"], limit: 100 }), enabled: community.available, retry: false });
  return (
    <>
      <header className="border-b border-hairline bg-paper">
        <div className="wrap grid gap-10 pb-12 pt-12 lg:grid-cols-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">Newsletter · {briefDescription.cadence}</p>
            <h1 className="mt-5 text-display-lg">{briefDescription.title}</h1>
            <p className="mt-6 max-w-prose text-[1.125rem] leading-relaxed">A short letter from ASEB Society every two weeks: what practitioners are sharing in The Field, new ASEB Voices stories, chapters and terms taking shape in the Playbook, and the evidence and opportunities the field should know about.</p>
            <p className="mt-4 max-w-prose text-[0.9375rem] leading-relaxed text-stone">The Brief is separate from membership and from your account. Nobody is added to it automatically, including members, nominees and Summit contacts. You subscribe yourself, confirm by email, and can leave from any issue.</p>
          </div>
          <div className="lg:col-span-5" id="subscribe">
            {open.isLoading ? null : open.data ? (
              <div className="border border-hairline bg-ivory p-6"><h2 className="font-display text-[1.5rem]">Subscribe</h2><div className="mt-4"><BriefSubscribeForm /></div></div>
            ) : (
              <div className="border border-dashed border-hairline p-6">
                <h2 className="font-display text-[1.375rem]">Subscriptions are not open yet.</h2>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">They open once the Society's Privacy Notice is approved and an Information Officer is appointed. Until then, no email addresses are collected for the Brief.</p>
              </div>
            )}
          </div>
        </div>
      </header>
      <section className="section-tight" aria-labelledby="archive-title">
        <div className="wrap max-w-[52rem]">
          <h2 id="archive-title" className="font-display text-[1.75rem]">Past issues</h2>
          {!community.available && community.ready ? <div className="mt-6"><NotYetLive what="The archive" /></div>
            : issues.isLoading ? <p className="mt-6 text-stone" role="status">Loading…</p>
            : !issues.data?.length ? <p className="mt-4 text-stone">No issues have been published yet. Each issue appears here after it is sent.</p>
            : (
              <ol className="mt-6 border-t border-ink">
                {issues.data.map((issue) => (
                  <li key={issue.id} className="border-b border-hairline py-6">
                    <p className="text-[0.8125rem] text-stone">{fmt(issue.published_at)}</p>
                    <Link to={`/newsletter/${issue.slug}`} className="mt-1 block font-display text-[1.5rem] leading-snug hover:text-ember">{issue.title}</Link>
                    <p className="mt-2 max-w-prose text-[0.9375rem] leading-relaxed text-stone">{issue.summary || excerpt(issue.body, 200)}</p>
                  </li>
                ))}
              </ol>
            )}
        </div>
      </section>
    </>
  );
}

export function NewsletterIssuePage() {
  const { slug = "" } = useParams();
  const community = useCommunity();
  const open = useBriefOpen();
  const item = useQuery({ queryKey: ["village", "item", slug], queryFn: () => getBySlug(slug), enabled: community.available, retry: false });
  if (!community.ready || item.isLoading) return <div className="wrap py-20 text-stone" role="status">Loading…</div>;
  if (!community.available) return <div className="wrap max-w-3xl py-16"><NotYetLive what="The Village Brief" /></div>;
  const issue = item.data;
  if (!issue || issue.kind !== "brief_issue") return (
    <div className="wrap max-w-3xl py-20">
      <h1 className="text-display-sm">This issue is not available.</h1>
      <p className="mt-4 text-stone">It may not be published yet, or the address may be wrong.</p>
      <Link to="/newsletter" className="tlink mt-6">The Village Brief <span className="arr" aria-hidden="true">→</span></Link>
    </div>
  );
  return (
    <article className="pb-20">
      <header className="border-b border-hairline bg-paper">
        <div className="wrap max-w-[48rem] pb-10 pt-12 lg:pt-16">
          <BackLink fallback="/newsletter" label="Back" className="mb-4" />
          <Link to="/newsletter" className="block font-display text-[1.25rem] italic">{briefDescription.title}</Link>
          <h1 className="mt-6 font-display text-[2.25rem] leading-[1.1] lg:text-[3.25rem]">{issue.title}</h1>
          {issue.summary && <p className="mt-5 text-[1.1875rem] leading-relaxed text-stone">{issue.summary}</p>}
          <p className="mt-6 text-[0.875rem] text-stone">Sent {fmt(issue.published_at)} · ASEB Society</p>
        </div>
      </header>
      <div className="wrap max-w-[48rem]">
        <div className="mt-10 text-[1.0625rem] leading-[1.7]"><Prose text={issue.body} /></div>
        <div className="mt-12 border-t border-hairline pt-6">
          {open.data ? <><p className="font-display text-[1.375rem]">Receive the next issue</p><div className="mt-4"><BriefSubscribeForm compact /></div></> : <Link to="/newsletter" className="tlink">Every past issue <span className="arr" aria-hidden="true">→</span></Link>}
        </div>
      </div>
    </article>
  );
}
