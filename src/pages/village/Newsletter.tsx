import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@/lib/router";
import { BackLink } from "@/components/BackLink";
import { useStaffAccess } from "@/hooks/use-staff-access";
import { BriefSubscription, useBriefOpen } from "@/components/village/BriefSubscribe";
import { NotYetLive, Prose } from "@/components/village/Primitives";
import { IssueShare } from "@/components/village/IssueShare";
import { briefDescription } from "@/lib/brief/brief";
import { getBySlug, listLive } from "@/lib/community-data";
import { excerpt } from "@/lib/community";
import { useCommunity } from "@/hooks/use-community";
import briefPhoto from "@/assets/village-brief-community.webp.asset.json";

const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

// The Village Brief: what it is, how to subscribe once subscriptions open, and every past issue.
// Issues are editorial platform content ('brief_issue'), published by editors after each send.
export function NewsletterPage() {
  const community = useCommunity();
  const open = useBriefOpen();
  const issues = useQuery({ queryKey: ["village", "brief-issues"], queryFn: () => listLive({ kinds: ["brief_issue"], limit: 100 }), enabled: community.available, retry: false });
  return (
    <>
      <StaffBar />
      <header className="border-b border-hairline bg-paper">
        <div className="wrap grid gap-10 pb-12 pt-12 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:gap-y-10 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7 lg:row-start-1">
            <p className="eyebrow">{briefDescription.title} · {briefDescription.cadence} · {briefDescription.publisher}</p>
            <h1 className="mt-6 max-w-[17ch] font-display text-[2.375rem] leading-[1.06] sm:text-[3rem] lg:text-[3.5rem]">{briefDescription.line}</h1>
            {open.data && <a href="#subscribe" className="btn btn-primary mt-7 lg:hidden">Subscribe, free <span className="arr" aria-hidden="true">↓</span></a>}
            <p className="mt-7 max-w-prose text-[1.0625rem] leading-relaxed lg:text-[1.125rem]">{briefDescription.intro[0]}</p>
            <p className="mt-4 max-w-prose text-[0.9375rem] leading-relaxed text-stone">{briefDescription.intro[1]}</p>
          </div>
          <div className="scroll-mt-28 lg:sticky lg:top-28 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1" id="subscribe">
            <BriefSubscription />
          </div>
          <figure className="lg:col-span-7 lg:row-start-2">
            <img src={briefPhoto.url} width={1600} height={1066} loading="lazy" decoding="async" alt="A group of ecosystem builders smiling together in front of ASEB Society banners, one holding an Africa-shaped award" className="aspect-[1600/1066] w-full rounded-sm border border-hairline object-cover" />
            <figcaption className="mt-3 text-[0.8125rem] text-stone">Builders, institutions and partners, together. Photo: ASEB Society</figcaption>
          </figure>
        </div>
      </header>
      {issues.data?.[0] && <FeaturedIssue issue={issues.data[0]} />}
      <section className="section-tight" aria-labelledby="archive-title">
        <div className="wrap max-w-[52rem]">
          <h2 id="archive-title" className="font-display text-[1.75rem]">Issue archive</h2>
          <p className="mt-2 text-[0.9375rem] text-stone">Every edition stays free to read here, without an account or a subscription.</p>
          {!community.available && community.ready ? <div className="mt-6"><NotYetLive what="The archive" /></div>
            : issues.isLoading ? <p className="mt-6 text-stone" role="status">Loading…</p>
            : !issues.data?.length ? <p className="mt-4 text-stone">No issues have been published yet. Each issue appears here when it is published.</p>
            : (
              <ol className="mt-6 border-t border-ink">
                {issues.data.map((issue, index) => (
                  <li key={issue.id} className="border-b border-hairline py-6">
                    <p className="text-[0.8125rem] text-stone">{fmt(issue.published_at)}{index === issues.data.length - 1 ? " · The Founding Edition" : ""}</p>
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
      {issue.status === "draft" && <p role="status" className="bg-ember px-4 py-2 text-center text-[0.875rem] text-ivory">Draft preview. Only you can see this issue until it is published.</p>}
      <header className="bg-forest-sky text-forest-label">
        <div className="wrap max-w-[48rem] pb-12 pt-10 lg:pb-16 lg:pt-14">
          <BackLink fallback="/newsletter" label="Back" className="mb-6 text-forest-label/80" />
          <div className="flex items-end justify-between gap-4 border-b border-forest-glow/40 pb-4">
            <Link to="/newsletter" className="font-display text-[1.5rem] italic text-forest-label lg:text-[1.875rem]">{briefDescription.title}</Link>
            <span className="shrink-0 text-[0.75rem] uppercase tracking-[0.18em] text-forest-glow">ASEB Society</span>
          </div>
          <p className="mt-3 text-[0.8125rem] uppercase tracking-[0.16em] text-forest-label/70">{fmt(issue.published_at)} · It Takes a Village</p>
          <h1 className="mt-10 font-display text-[2.25rem] leading-[1.08] text-ivory lg:text-[3.5rem]">{issue.title}</h1>
          {issue.summary && <p className="mt-6 max-w-[38rem] border-l-2 border-forest-glow pl-5 font-display text-[1.25rem] italic leading-relaxed text-forest-label">{issue.summary}</p>}
        </div>
      </header>
      <div className="wrap max-w-[48rem]">
        <div className="mt-10 text-[1.0625rem] leading-[1.7]"><Prose text={issue.body} /></div>
        <p className="mt-12 font-display text-[1.25rem] italic text-umber">{briefDescription.signature}</p>
        {issue.status === "published" && <IssueShare title={issue.title} slug={issue.slug} />}
        <aside className="mt-12 bg-forest-sky p-6 text-forest-label sm:p-8" aria-labelledby="field-invite-title">
          <p className="text-[0.75rem] uppercase tracking-[0.18em] text-forest-glow">The Field</p>
          <h2 id="field-invite-title" className="mt-3 font-display text-[1.5rem] leading-snug text-ivory">Take this issue into The Field.</h2>
          <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed">Bring what you know from your own ecosystem. Reading is open to everyone. Contributing needs a free account.</p>
          <Link to="/the-field" className="btn btn-primary mt-6">Join the conversation <span className="arr" aria-hidden="true">→</span></Link>
        </aside>
        <div className="mt-8 border-t-2 border-forest-glow pt-6">
          <Link to={open.data ? "/newsletter#subscribe" : "/newsletter"} className="tlink">{open.data ? "Receive the next issue, free" : "Every past issue"} <span className="arr" aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}

// The latest edition, presented first so every visitor can read it in full straight away.
function FeaturedIssue({ issue }: { issue: { slug: string; title: string; summary: string; body: string; published_at: string | null } }) {
  return (
    <section className="bg-forest-sky text-forest-label" aria-labelledby="latest-issue-title">
      <div className="wrap grid gap-8 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
        <div className="lg:col-span-7">
          <p className="text-[0.75rem] uppercase tracking-[0.18em] text-forest-glow">Latest edition · {fmt(issue.published_at)}</p>
          <h2 id="latest-issue-title" className="mt-4 font-display text-[2rem] leading-[1.1] text-ivory lg:text-[2.75rem]">{issue.title}</h2>
          <p className="mt-5 max-w-prose border-l-2 border-forest-glow pl-5 font-display text-[1.125rem] italic leading-relaxed">{issue.summary || excerpt(issue.body, 220)}</p>
          <Link to={`/newsletter/${issue.slug}`} className="btn btn-primary mt-8">Read the complete edition <span className="arr" aria-hidden="true">→</span></Link>
          <p className="mt-3 text-[0.8125rem] text-forest-label/70">Free to read. No account or subscription needed.</p>
        </div>
        <div className="lg:col-span-5">
          <Link to="/the-field" className="block border border-forest-glow/40 p-6 transition-colors hover:border-forest-glow">
            <p className="text-[0.75rem] uppercase tracking-[0.18em] text-forest-glow">Continue on The Field</p>
            <p className="mt-3 font-display text-[1.375rem] leading-snug text-ivory">Every issue opens a conversation among the practitioners building the field.</p>
            <span className="tlink mt-4 text-forest-label">Go to The Field <span className="arr" aria-hidden="true">→</span></span>
          </Link>
        </div>
      </div>
    </section>
  );
}

// Shortcut for editors and the Secretariat. Visitors never see it; access is enforced in the database.
function StaffBar() {
  const staff = useStaffAccess();
  if (!staff.editor && !staff.secretariat) return null;
  return (
    <div className="border-b border-hairline bg-ivory">
      <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-[0.9375rem]">
        <span className="font-semibold">Editor tools</span>
        {staff.editor && <Link to="/contribute?kind=brief_issue" className="text-ember underline-offset-4 hover:underline">Write an issue</Link>}
        <Link to="/editorial" className="text-ember underline-offset-4 hover:underline">Review and send issues</Link>
      </div>
    </div>
  );
}
