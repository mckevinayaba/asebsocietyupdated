import { PageHero } from "@/components/PageHero";
import { TLink } from "@/components/Arrow";
import { IllustratedCard } from "@/components/illustrated/IllustratedCard";
import { measurementApproval, measurementIntro, measurementLevels, measurementRules, societyResultsChain, societySelfReport, uncomfortableTruths } from "@/content/measurement";

const approvedDate = new Date(`${measurementApproval.approvedOn}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function List({ items, tone = "text-ink" }: { items: readonly string[]; tone?: string }) {
  return (
    <ul className={`mt-3 space-y-2 text-[0.9375rem] leading-relaxed ${tone}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-[0.7em] block h-px w-4 shrink-0 bg-signal" /><span>{item}</span></li>
      ))}
    </ul>
  );
}

const label = "text-[0.75rem] font-semibold uppercase tracking-[0.12em]";

// How ASEB Society measures ecosystem building: the uncomfortable truths, three rules, four levels,
// and the Society's own results chain. Approved by the Founder & Chief Executive Officer.
export function MeasurementPage() {
  return (
    <>
      <PageHero eyebrow={measurementIntro.eyebrow} title={measurementIntro.title} lede={measurementIntro.lede} />

      <section className="section border-b border-hairline bg-paper" aria-labelledby="truths-title">
        <div className="wrap">
          <p className="eyebrow">What the field rarely says</p>
          <h2 id="truths-title" className="mt-5 max-w-3xl text-display-sm">Much of what the field reports about itself would not persuade a fair sceptic.</h2>
          <ul className="mt-10 grid gap-px border border-hairline bg-hairline md:grid-cols-2 lg:grid-cols-3">
            {uncomfortableTruths.map((t) => (
              <li key={t.title} className="bg-ivory p-6">
                <h3 className="font-display text-[1.25rem] leading-snug">{t.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">{t.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="rules-title">
        <div className="wrap">
          <p className="eyebrow">Three rules</p>
          <h2 id="rules-title" className="mt-5 text-display-sm">No one in the village claims the harvest alone.</h2>
          <ul className="mt-10 grid gap-8 border-t border-ink pt-8 md:grid-cols-3">
            {measurementRules.map((r) => (
              <li key={r.title}>
                <h3 className="font-display text-[1.375rem] leading-snug">{r.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section border-t border-hairline" aria-labelledby="levels-title">
        <div className="wrap">
          <p className="eyebrow">Four levels</p>
          <h2 id="levels-title" className="mt-5 max-w-3xl text-display-sm">From the person to the profession.</h2>
          <p className="mt-5 max-w-prose text-[1rem] leading-relaxed text-stone">Each level says what we look at, how we keep it light, what we will never claim, and what we measure now compared with what comes later.</p>
          <div className="mt-12 space-y-16">
            {measurementLevels.map((level) => (
              <article key={level.key} id={level.key} className="grid scroll-mt-28 gap-8 border-t border-ink pt-8 lg:grid-cols-12 lg:gap-10" aria-labelledby={`level-${level.key}`}>
                <div className="lg:col-span-4">
                  <h3 id={`level-${level.key}`} className="font-display text-[1.75rem] leading-tight">{level.name}</h3>
                  <p className="mt-4 text-[0.9375rem] leading-relaxed text-stone">{level.who}</p>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
                  <div><p className={`${label} text-umber`}>What we look at</p><List items={level.measure} /></div>
                  <div><p className={`${label} text-umber`}>How we keep it light</p><List items={level.lightly} /></div>
                  <div className="border border-hairline bg-paper p-5 sm:col-span-2"><p className={`${label} text-ember`}>What we will never claim</p><List items={level.neverClaim} /></div>
                  <div><p className={`${label} text-teal`}>Now</p><List items={level.now} tone="text-stone" /></div>
                  <div><p className={`${label} text-stone`}>Later</p><List items={level.later} tone="text-stone" /></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark section bg-night text-ivory" aria-labelledby="chain-title">
        <div className="wrap">
          <p className="eyebrow text-sand">We start with ourselves</p>
          <h2 id="chain-title" className="mt-5 max-w-3xl text-display-sm">The Society's own results chain.</h2>
          <p className="mt-5 max-w-prose text-[1rem] leading-relaxed text-ivory/75">What we intend, set out before we have results to show. The further along the chain, the more of the work belongs to others.</p>
          <ol className="mt-10 grid gap-px bg-night-line md:grid-cols-2 lg:grid-cols-4">
            {societyResultsChain.map((step) => (
              <li key={step.stage} className="bg-night p-6">
                <h3 className="font-display text-[1.25rem] leading-snug text-ivory">{step.stage}</h3>
                <List items={step.items} tone="text-ivory/80" />
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl border-l-2 border-signal pl-4 text-[0.9375rem] leading-relaxed text-ivory/80">{societySelfReport}</p>
        </div>
      </section>

      <section className="section-tight" aria-label="Measuring different ecosystems">
        <div className="wrap"><IllustratedCard slug="same-ambition-different-starting-points" layout="band" /></div>
      </section>

      <section className="section-tight border-t border-hairline">
        <div className="wrap flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-2xl text-[0.875rem] leading-relaxed text-stone">Version {measurementApproval.version}. Approved by {measurementApproval.approvedBy} on {approvedDate}. A working approach, not a standard, reviewed as the Society learns.</p>
          <div className="flex flex-wrap gap-6"><TLink to="/state-of-the-field">State of the Field</TLink><TLink to="/progress">Our progress</TLink></div>
        </div>
      </section>
    </>
  );
}
