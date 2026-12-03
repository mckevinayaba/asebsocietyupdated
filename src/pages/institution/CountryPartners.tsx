import { Link } from "@/lib/router";
import { Btn } from "@/components/Arrow";
import { EoiForm } from "@/components/EoiForm";
import { Photo } from "@/components/Photo";
import { IllustratedCard } from "@/components/illustrated/IllustratedCard";
import { drawings } from "@/components/illustrated/Drawings";
import { illustratedBySlug } from "@/content/illustrated";
import { cumulativeFigures, nextSummit } from "@/content/case";
import { photo, assignments, type PhotoKey } from "@/content/photography";
import { asset } from "@/lib/asset";
import {
  appointmentSteps, benefits, buildAreas, definition, faqs, hosting, journey, money, opening, partnerStatusLabel, recognition,
  tiers, transparency, weAsk, weCommit, whoWeWelcome, workBehind, type PartnerStatus,
} from "@/content/country-partners";

const statusTone: Record<PartnerStatus, string> = {
  today: "border-teal text-teal",
  developing: "border-umber text-umber",
  proposed: "border-signal text-ember",
  funded: "border-stone text-stone",
};

function Status({ status }: { status: PartnerStatus }) {
  return <span className={`inline-block border px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] ${statusTone[status]}`}>{partnerStatusLabel[status]}</span>;
}

// A drawing from The Village Illustrated, sized for a column, with its caption and lesson link.
function Drawing({ slug, dark = false }: { slug: string; dark?: boolean }) {
  return <IllustratedCard slug={slug} dark={dark} />;
}

function Eyebrow({ children, dark = false }: { children: string; dark?: boolean }) {
  return <p className={`eyebrow ${dark ? "text-sand" : ""}`}>{children}</p>;
}

const editionPhoto = (year: string) => photo(assignments.story.editions[year as keyof typeof assignments.story.editions] as PhotoKey);

export default function CountryPartners() {
  const gardener = illustratedBySlug("who-waters-the-gardener");
  const Gardener = drawings["who-waters-the-gardener"];
  return (
    <>
      {/* A. The opening question */}
      <header className="border-b border-hairline bg-paper">
        <div className="wrap grid gap-10 pb-14 pt-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-7">
            <Eyebrow>{opening.eyebrow}</Eyebrow>
            <h1 className="mt-6 max-w-[18ch] font-display text-[2.375rem] leading-[1.06] sm:text-[3rem] lg:text-[3.5rem]">{opening.question}</h1>
            <p className="mt-6 max-w-prose text-[1.125rem] leading-relaxed">{opening.lede}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#express" className="btn btn-primary">Build with us <span className="arr" aria-hidden="true">↓</span></a>
              <a href="#role" className="btn btn-line">What a Country Partner is</a>
            </div>
          </div>
          {gardener && Gardener && (
            <figure className="lg:col-span-5">
              <div role="img" aria-label={gardener.alt} className="text-ink [&_svg]:h-auto [&_svg]:w-full"><Gardener /></div>
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                <span className="font-display text-[1.25rem]">{gardener.caption}</span>
                <Link to="/illustrated/who-waters-the-gardener" className="shrink-0 text-[0.8125rem] text-stone underline underline-offset-4 hover:text-ink">The lesson</Link>
              </figcaption>
            </figure>
          )}
        </div>
      </header>

      {/* Recognition of the work */}
      <section className="on-dark bg-night text-ivory" aria-labelledby="continued-title">
        <div className="wrap section grid gap-12 lg:grid-cols-12 lg:gap-10">
          <ul className="space-y-6 lg:col-span-7">
            {recognition.map((line) => <li key={line} className="reveal border-l-2 border-night-line pl-5 text-[1.0625rem] leading-relaxed text-ivory/80 lg:text-[1.125rem]">{line}</li>)}
          </ul>
          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <p id="continued-title" className="font-display text-[2rem] italic leading-tight lg:text-[2.5rem]">And yet, you continued.</p>
            <p className="mt-5 text-[1rem] leading-relaxed text-ivory/75">Because building businesses requires more than supporting individual entrepreneurs. It requires building the conditions in which entrepreneurship can succeed.</p>
            <p className="mt-8 font-display text-[1.5rem] leading-snug text-sand">Who is building the ecosystem for the ecosystem builders?</p>
          </div>
        </div>
      </section>

      {/* B. The work behind the businesses */}
      <section className="section" aria-labelledby="behind-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow>The work behind the businesses we celebrate</Eyebrow>
            <h2 id="behind-title" className="mt-5 text-display-sm">When an entrepreneur succeeds, we see the business. We rarely see the village.</h2>
            <p className="mt-6 text-[1rem] leading-relaxed text-stone">These people form the invisible infrastructure of entrepreneurial economies. Yet the field responsible for that infrastructure remains fragmented, often without shared professional resources, institutional continuity or sustainable pathways for growth.</p>
            <p className="mt-5 text-[1rem] leading-relaxed">ASEB Society is building a continental professional institution that advances ecosystem building as a professional practice and a recognised profession, strengthening the people, institutions and systems that make entrepreneurship possible.</p>
          </div>
          <ul className="border-t border-ink lg:col-span-6 lg:col-start-7">
            {workBehind.map((line) => <li key={line} className="reveal border-b border-hairline py-4 font-display text-[1.25rem] leading-snug lg:text-[1.375rem]">{line}</li>)}
          </ul>
        </div>
      </section>

      {/* C. The village has been growing */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="journey-title">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>Our journey across Africa</Eyebrow>
              <h2 id="journey-title" className="mt-5 text-title">{journey.title}</h2>
            </div>
            <p className="text-[1.0625rem] leading-relaxed text-stone lg:col-span-5 lg:col-start-8 lg:pt-12">{journey.intro}</p>
          </div>
          <ol className="mt-12 grid snap-x snap-mandatory auto-cols-[78%] grid-flow-col gap-5 overflow-x-auto pb-4 sm:auto-cols-[46%] lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible xl:grid-cols-6" aria-label="ASEB Summit & Awards editions">
            {journey.stops.map((stop) => {
              const p = editionPhoto(stop.year);
              return (
                <li key={stop.year} className="snap-start">
                  <Photo src={p.src} alt={p.alt} ratio="aspect-[4/5]" credit={false} />
                  <p className="mt-4 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">{stop.year} · {stop.country}</p>
                  <p className="mt-1 font-display text-[1.5rem] leading-tight">{stop.city}</p>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{stop.line}</p>
                </li>
              );
            })}
            <li className="snap-start">
              <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden border border-dashed border-signal bg-ivory p-5">
                <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full text-ink" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden="true">
                  {[150, 170, 190, 210].map((y) => <path key={y} d={`M0 ${y} q25 -8 50 0 t50 0 t50 0 t50 0`} stroke="var(--color-teal)" opacity="0.35" />)}
                  <path d="M78 146 C82 120 96 104 112 108 C128 112 134 128 126 146 Z" fill="var(--color-sand)" fillOpacity="0.6" />
                  <circle cx="150" cy="60" r="16" fill="var(--color-signal)" stroke="none" opacity="0.85" />
                </svg>
                <p className="relative text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-ember">Next destination</p>
                <span className="relative" />
              </div>
              <p className="mt-4 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-ember">{journey.next.year} · Indian Ocean</p>
              <p className="mt-1 font-display text-[1.5rem] leading-tight">{journey.next.place}</p>
              <p className="mt-1 text-[0.8125rem] text-stone">{journey.next.where}</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{journey.next.line}</p>
            </li>
          </ol>
          <p className="mt-2 text-[0.8125rem] text-stone">Photographs from each completed edition. Photo: ASEB Society. The Mayotte panel is an illustration, not a photograph.</p>

          <div className="mt-14 grid gap-10 border-t border-ink pt-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5"><dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
              {[...cumulativeFigures.items.filter((f) => f.value !== "5"), { value: "52", label: "Countries submitting nominations in 2026" }].map((f) => (
                <div key={f.label} className="flex flex-col-reverse"><dt className="mt-2 text-[0.875rem] leading-snug">{f.label}</dt><dd className="numeral text-[2.125rem] leading-none text-ember lg:text-[2.25rem]">{f.value}</dd></div>
              ))}
            </dl>
              <p className="mt-6 text-[0.75rem] leading-relaxed text-stone">{cumulativeFigures.provenance} Nominations are not unique individuals, Society members or appointed representatives.</p>
            </div>
            <div className="space-y-5 text-[1.0625rem] leading-relaxed lg:col-span-6 lg:col-start-7">
              {journey.reflection.map((p) => <p key={p}>{p}</p>)}
              <p className="font-display text-[1.5rem] leading-snug text-ember">{journey.close}</p>
              <a href={nextSummit.href} target="_blank" rel="noopener" className="tlink">Discover the Africa Startup Ecosystem Builders Summit &amp; Awards on asebs.com <span className="arr" aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      </section>

      {/* D. Africa cannot be built from one office */}
      <section className="section" aria-labelledby="local-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-6">
            <Eyebrow>Why local leadership matters</Eyebrow>
            <h2 id="local-title" className="mt-5 text-display-sm">Africa cannot be built from one office.</h2>
            <p className="mt-6 text-[1.0625rem] leading-relaxed">What an entrepreneur experiences in Luanda may be very different from Nairobi, Dakar, Douala or Kigali. The languages are different. So are the institutions, and access to finance, infrastructure, markets and networks. Even within one country, building a business in a capital city can be fundamentally different from building one in a rural community.</p>
            <p className="mt-5 text-[1.0625rem] leading-relaxed">So we need people already deeply connected to their local ecosystems, who understand their history, relationships, challenges and possibilities.</p>
            <p className="mt-6 border-l-2 border-signal pl-5 font-display text-[1.375rem] leading-snug">Local knowledge should shape continental decisions. Continental decisions should never be imposed on local realities.</p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8"><Drawing slug="local-ecosystem-wider-opportunities" /></div>
        </div>
      </section>

      {/* E. What a Country Partner is */}
      <section id="role" className="section scroll-mt-24 border-t border-hairline bg-paper" aria-labelledby="role-title">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>The role</Eyebrow>
              <h2 id="role-title" className="mt-5 text-display-sm">{definition.title}</h2>
              <p className="mt-6 text-[1.125rem] leading-relaxed">{definition.body}</p>
              <p className="mt-6 text-[0.9375rem] font-semibold">A Country Partner is not</p>
              <ul className="mt-3 flex flex-wrap gap-2">{definition.notList.map((n) => <li key={n} className="tag bg-ivory text-[0.875rem]">{n}</li>)}</ul>
              <p className="mt-6 text-[1rem] leading-relaxed text-stone">{definition.keeps}</p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8"><Drawing slug="different-threads-one-fabric" /></div>
          </div>
          {/* The three elements, in order of weight */}
          <div className="mt-16 grid gap-px border border-hairline bg-hairline lg:grid-cols-[1.6fr_1.2fr_1fr]">
            {tiers.map((t, i) => (
              <div key={t.label} className={`bg-ivory ${i === 0 ? "p-8 lg:p-10" : "p-7 lg:p-8"}`}>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-umber">{t.label}</p>
                <p className={`mt-3 font-display leading-tight ${i === 0 ? "text-[2rem] lg:text-[2.25rem]" : i === 1 ? "text-[1.625rem]" : "text-[1.375rem]"}`}>{t.title}</p>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">{t.line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. What you will help build */}
      <section className="section" aria-labelledby="build-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Eyebrow>What you will help us build</Eyebrow>
            <h2 id="build-title" className="mt-5 text-display-sm">Seven things a country can build together.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">Open any of them to read more.</p>
          </div>
          <div className="border-t border-ink lg:col-span-7 lg:col-start-6">
            {buildAreas.map((a) => (
              <details key={a.title} className="group border-b border-hairline">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                  <span><span className="block font-display text-[1.375rem] leading-snug group-open:text-ember">{a.title}</span><span className="mt-1 block text-[0.9375rem] text-stone">{a.line}</span></span>
                  <span aria-hidden="true" className="shrink-0 text-[1.25rem] text-ember transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-6 text-[1rem] leading-relaxed">{a.more}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* G. What ASEB Society can do for you */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="gain-title">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>What ASEB Society can do for you</Eyebrow>
              <h2 id="gain-title" className="mt-5 text-display-sm">A partnership cannot last if one side always gives and the other always receives.</h2>
              <p className="mt-6 text-[1rem] leading-relaxed text-stone">Your knowledge, time, relationships and reputation have value. Each benefit below is marked honestly: what exists today, what is being built, and what depends on approval or funding.</p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8"><Drawing slug="we-grow-together" /></div>
          </div>
          <ul className="mt-14 border-t border-ink">
            {benefits.map((b) => (
              <li key={b.title} className="grid gap-3 border-b border-hairline py-6 lg:grid-cols-12 lg:gap-10">
                <p className="font-display text-[1.375rem] leading-snug lg:col-span-4">{b.title}</p>
                <p className="text-[1rem] leading-relaxed lg:col-span-5">{b.line}</p>
                <div className="lg:col-span-3"><Status status={b.status} /><p className="mt-2 text-[0.8125rem] leading-relaxed text-stone">{b.note}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* H. Let us talk about money */}
      <section className="on-dark bg-night text-ivory" aria-labelledby="money-title">
        <div className="wrap section grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Eyebrow dark>Voluntary commitment. Sustainable work.</Eyebrow>
            <h2 id="money-title" className="mt-5 font-display text-[2rem] leading-tight lg:text-[2.75rem]">{money.title}</h2>
          </div>
          <div className="space-y-5 text-[1.0625rem] leading-relaxed text-ivory/80 lg:col-span-5 lg:col-start-8">
            {money.paragraphs.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      </section>

      {/* I. Convening, once a year */}
      <section className="section" aria-labelledby="host-title">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>One part of the work</Eyebrow>
              <h2 id="host-title" className="mt-5 text-display-sm">{hosting.title}</h2>
              <p className="mt-6 text-[1.0625rem] leading-relaxed">{hosting.intro}</p>
              <p className="mt-5"><Status status="proposed" /></p>
              <p className="mt-3 text-[0.875rem] leading-relaxed text-stone">The hosting model below is the Society's proposed direction. Fees, packages and obligations need institutional approval and are confirmed in writing before any event is authorised. No payments are taken on this platform.</p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8"><Drawing slug="many-conversations-one-ambition" /></div>
          </div>
          <details className="group mt-12 border-y border-ink">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <span><span className="block font-display text-[1.375rem]">The proposed hosting model in detail</span><span className="mt-1 block text-[0.9375rem] text-stone">Frequency, size, timing, the proposed fee, local revenue, the event website and the package.</span></span>
              <span aria-hidden="true" className="shrink-0 text-[1.25rem] text-ember transition-transform group-open:rotate-45">+</span>
            </summary>
            <dl className="border-t border-hairline">
              {hosting.facts.map(([k, v]) => (
                <div key={k} className="grid gap-1 border-b border-hairline py-5 last:border-b-0 sm:grid-cols-[12rem_1fr] sm:gap-8">
                  <dt className="font-semibold">{k}</dt><dd className="text-[1rem] leading-relaxed text-stone">{v}</dd>
                </div>
              ))}
            </dl>
          </details>
          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="border-l-2 border-signal pl-5"><p className="font-semibold">Independent Awards</p><p className="mt-2 text-[1rem] leading-relaxed text-stone">{hosting.awards}</p></div>
            <div className="border-l-2 border-teal pl-5"><p className="font-semibold">Leave something behind</p><p className="mt-2 text-[1rem] leading-relaxed text-stone">{hosting.legacy}</p></div>
          </div>
        </div>
      </section>

      {/* J. Both directions */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="both-title">
        <div className="wrap">
          <Eyebrow>A partnership works in both directions</Eyebrow>
          <h2 id="both-title" className="mt-5 max-w-[24ch] text-display-sm">Accountability that runs both ways.</h2>
          <div className="mt-10"><IllustratedCard slug="a-bridge-built-from-both-sides" layout="band" /></div>
          <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">What we ask of Country Partners</p>
              <ul className="mt-4 border-t border-ink">{weAsk.map((w) => <li key={w} className="border-b border-hairline py-3.5 text-[1rem] leading-relaxed">{w}</li>)}</ul>
              <p className="mt-4 text-[0.875rem] leading-relaxed text-stone">Responsibilities are proportionate to the agreed mandate, resources and local capacity. We do not expect anyone to carry unlimited responsibilities or to finance institutional activities from personal resources.</p>
            </div>
            <div>
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-teal">What you should expect from us</p>
              <ul className="mt-4 border-t border-ink">{weCommit.map((w) => <li key={w} className="border-b border-hairline py-3.5 text-[1rem] leading-relaxed">{w}</li>)}</ul>
              <p className="mt-4 text-[0.875rem] leading-relaxed text-stone">A successful partnership should strengthen both parties.</p>
            </div>
          </div>
        </div>
      </section>

      {/* K. Our Country Partners */}
      <section className="section" aria-labelledby="partners-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="photo aspect-square max-w-[320px]"><img src={asset("images/people/haymee-perez-cogle.jpg")} alt="Haymée I. Pérez Cogle, Country Partner for Angola" loading="lazy" /></div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Eyebrow>Meet our Country Partners</Eyebrow>
            <h2 id="partners-title" className="mt-5 text-display-sm">Angola, and Lusophone Africa.</h2>
            <p className="mt-5 text-[1.0625rem] leading-relaxed">Haymée I. Pérez Cogle serves as Country Partner for Angola and Regional Ambassador for Lusophone Africa. Her appointment reflects the knowledge and capability already present in African ecosystems, including the Portuguese speaking communities whose experience must be part of continental conversations.</p>
            <p className="mt-4"><Link to="/people#haymee-perez-cogle" className="tlink">Read her professional profile <span className="arr" aria-hidden="true">→</span></Link></p>
            <p className="mt-10 border-t border-hairline pt-6 text-[1rem] leading-relaxed text-stone">Our ambition is credible representation across Africa's 54 countries. We are building it deliberately, through confirmed partnerships, not by announcing representation that does not yet exist. Applications, conversations and the countries that nominate for the Awards are not appointments.</p>
            <p className="mt-3"><Link to="/countries" className="tlink">Representation country by country <span className="arr" aria-hidden="true">→</span></Link></p>
          </div>
        </div>
      </section>

      {/* L. Who, and how */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="who-title">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>Who can become a Country Partner</Eyebrow>
            <h2 id="who-title" className="mt-5 text-display-sm">Value created, not size or title.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">We welcome experienced ecosystem builders and credible institutions with a demonstrated commitment to entrepreneurship, including those outside capital cities and large institutions. We value relevant experience, trusted relationships, integrity, professional capability and a willingness to collaborate.</p>
            <ul className="mt-6 flex flex-wrap gap-2">{whoWeWelcome.map((w) => <li key={w} className="tag bg-ivory text-[0.875rem]">{w}</li>)}</ul>
          </div>
          <div>
            <Eyebrow>How appointment works</Eyebrow>
            <ol className="mt-6 border-t border-ink">
              {appointmentSteps.map((s) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] border-b border-hairline py-4">
                  <span aria-hidden="true" className="mt-3 block h-[2px] w-6 bg-signal" />
                  <span><span className="block font-display text-[1.25rem]">{s.title}</span><span className="mt-1 block text-[0.9375rem] text-stone">{s.line}</span></span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[0.875rem] text-stone">An expression of interest does not confer an appointment or authority to represent ASEB Society.</p>
          </div>
        </div>
      </section>

      {/* M. Transparency and the invitation */}
      <section id="express" className="section scroll-mt-24" aria-labelledby="express-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow>We are still building</Eyebrow>
            <div className="mt-5 space-y-4 text-[1rem] leading-relaxed text-stone">{transparency.map((p) => <p key={p}>{p}</p>)}</div>
            <h2 id="express-title" className="mt-12 font-display text-[2rem] leading-tight lg:text-[2.5rem]">What could we build together?</h2>
            <p className="mt-5 text-[1.0625rem] leading-relaxed">Tell us about your country, your work and what you would like to contribute. Just as importantly, tell us what you need from us. This is the start of a conversation, not an application for an unpaid job.</p>
            <p className="mt-5 text-[0.875rem] leading-relaxed text-stone">References, conflict declarations and any due diligence come later, once we have found mutual alignment.</p>
          </div>
          <div className="min-w-0 lg:col-span-6 lg:col-start-7">
            <EoiForm
              source="/country-partners"
              submitLabel="Express interest"
              consent="I understand that this is an expression of interest in a voluntary institutional partnership, with any commercial opportunities and responsibilities agreed separately."
              done={{ title: "Thank you. Your expression of interest is with the Secretariat.", body: "We read every expression of interest and will be in touch to begin a conversation. Submitting does not confer an appointment." }}
              fields={[
                { name: "applicantType", label: "How are you expressing interest?", type: "choice", options: ["An individual practitioner", "On behalf of an institution"], required: true },
                { name: "name", label: "Full name", required: true },
                { name: "email", label: "Email address", type: "email", required: true },
                { name: "country", label: "Country", type: "country", required: true },
                { name: "city", label: "City", required: true },
                { name: "organisation", label: "Organisation", required: true, hint: "If you work independently, write Independent." },
                { name: "years", label: "Years in ecosystem building", type: "select", options: ["Under 5", "5 to 9", "10 to 14", "15 or more"], required: true },
                { name: "currentWork", label: "Tell us about the ecosystem work you already do.", type: "textarea", required: true, full: true },
                { name: "motivation", label: "What would you like to contribute to ASEB Society?", type: "textarea", required: true, full: true },
                { name: "support", label: "What would you like ASEB Society to help you achieve?", type: "textarea", required: true, full: true },
                { name: "plan", label: "What do you believe we could build together in your country?", type: "textarea", required: true, full: true },
                { name: "referees", label: "One person who knows your work", required: true, full: true, hint: "Name and organisation only. We would contact them later, and only with your agreement." },
              ]}
            />
          </div>
        </div>
      </section>

      {/* N. Questions */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="faq-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Eyebrow>Questions</Eyebrow>
            <h2 id="faq-title" className="mt-5 text-display-sm">What people ask before they begin.</h2>
          </div>
          <div className="border-t border-ink lg:col-span-7 lg:col-start-6">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-hairline">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                  <span className="text-[1.0625rem] leading-snug group-open:text-ember">{f.q}</span>
                  <span aria-hidden="true" className="shrink-0 text-[1.25rem] text-ember transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-6 text-[1rem] leading-relaxed text-stone">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark bg-night text-ivory">
        <div className="wrap section-tight flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[34ch] font-display text-[1.75rem] leading-snug lg:text-[2.25rem]">We are building a village where the people who help it grow can grow too.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#express" className="btn btn-signal">Express interest</a>
            <Btn to="/ambassadors" variant="line">Or become an Ambassador</Btn>
          </div>
        </div>
        <p className="wrap pb-10 text-[0.875rem] text-ivory/70">It Takes a Village. Stronger ecosystems. Stronger economies.</p>
      </section>
    </>
  );
}
