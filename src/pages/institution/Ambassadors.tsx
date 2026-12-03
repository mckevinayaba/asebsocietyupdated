import type { ReactNode } from "react";
import { Link } from "@/lib/router";
import { Btn } from "@/components/Arrow";
import { EoiForm } from "@/components/EoiForm";
import { Photo } from "@/components/Photo";
import { IllustratedCard } from "@/components/illustrated/IllustratedCard";
import { drawings } from "@/components/illustrated/Drawings";
import { StatusBadge } from "@/components/institution/PartnerStatus";
import { JourneyTimeline } from "@/components/institution/JourneyTimeline";
import { illustratedBySlug } from "@/content/illustrated";
import { cumulativeFigures, nextSummit } from "@/content/case";
import { photo, assignments, type PhotoKey } from "@/content/photography";
import { asset } from "@/lib/asset";
import {
  ambassadorBenefits, ambassadorDefinition, ambassadorFaqs, ambassadorOpening, ambassadorTransparency, areas, availability, comparison,
  contributions, illustrativeAssignment, paidPathways, peopleBehind, proposedTerms, quietTragedy, safeguards, voluntaryHonesty,
  weAskAmbassadors, weCommitAmbassadors, youMayBe,
} from "@/content/ambassadors";

function Eyebrow({ children, dark = false }: { children: string; dark?: boolean }) {
  return <p className={`eyebrow ${dark ? "text-sand" : ""}`}>{children}</p>;
}

function Fold({ title, line, children }: { title: string; line?: string; children: ReactNode }) {
  return (
    <details className="group border-b border-hairline">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
        <span><span className="block font-display text-[1.25rem] leading-snug lg:text-[1.375rem]">{title}</span>{line && <span className="mt-1 block text-[0.9375rem] leading-relaxed text-stone">{line}</span>}</span>
        <span aria-hidden="true" className="mt-1 shrink-0 text-[1.25rem] text-ember transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 text-[1rem] leading-relaxed">{children}</div>
    </details>
  );
}

const editionPhoto = (year: string) => photo(assignments.story.editions[year as keyof typeof assignments.story.editions] as PhotoKey);

export default function Ambassadors() {
  const lantern = illustratedBySlug("knowledge-should-travel");
  const Lantern = drawings["knowledge-should-travel"];
  const homecoming = editionPhoto("2026");
  return (
    <>
      {/* 1. The opening question */}
      <header className="border-b border-hairline bg-paper">
        <div className="wrap grid gap-10 pb-14 pt-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-20 lg:pt-16">
          <div className="lg:col-span-7">
            <Eyebrow>{ambassadorOpening.eyebrow}</Eyebrow>
            <h1 className="mt-6 max-w-[20ch] font-display text-[2.25rem] leading-[1.08] sm:text-[2.875rem] lg:text-[3.25rem]">{ambassadorOpening.question}</h1>
            <p className="mt-6 max-w-prose text-[1.125rem] leading-relaxed">{ambassadorOpening.lede}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#express" className="btn btn-primary">Express interest <span className="arr" aria-hidden="true">↓</span></a>
              <a href="#role" className="btn btn-line">What an Ambassador is</a>
            </div>
          </div>
          {lantern && Lantern && (
            <figure className="lg:col-span-5">
              <div role="img" aria-label={lantern.alt} className="text-ink [&_svg]:h-auto [&_svg]:w-full"><Lantern /></div>
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
                <span className="font-display text-[1.25rem] leading-snug">{lantern.caption}</span>
                <Link to="/illustrated/knowledge-should-travel" className="shrink-0 text-[0.8125rem] text-stone underline underline-offset-4 hover:text-ink">The lesson</Link>
              </figcaption>
            </figure>
          )}
        </div>
      </header>

      {/* The quiet tragedy */}
      <section className="on-dark bg-night text-ivory" aria-labelledby="tragedy-title">
        <div className="wrap section grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 lg:col-span-7">
            {quietTragedy.lines.map((line) => <p key={line} className="reveal text-[1.125rem] leading-relaxed text-ivory/85 lg:text-[1.25rem]">{line}</p>)}
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <p id="tragedy-title" className="font-display text-[1.875rem] italic leading-tight lg:text-[2.25rem]">{quietTragedy.turn}</p>
            <p className="mt-5 text-[1rem] leading-relaxed text-ivory/75">{quietTragedy.body}</p>
            <p className="mt-8 font-display text-[1.5rem] leading-snug text-sand">{quietTragedy.close}</p>
          </div>
        </div>
      </section>

      {/* 2. The people behind entrepreneurship, and ASEB Society */}
      <section className="section" aria-labelledby="behind-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow>The people behind entrepreneurship</Eyebrow>
            <h2 id="behind-title" className="mt-5 text-display-sm">When entrepreneurs are celebrated, we rarely see everyone who made the journey possible.</h2>
            <p className="mt-6 text-[1rem] leading-relaxed text-stone">These contributions matter. Yet the people strengthening entrepreneurial ecosystems often work without professional infrastructure, institutional continuity or any way to share their experience beyond their immediate communities.</p>
            <p className="mt-5 text-[1rem] leading-relaxed">ASEB Society exists to strengthen the people, institutions and systems that make entrepreneurship possible. We are building a permanent continental institution that advances ecosystem building as a professional practice and a recognised profession.</p>
          </div>
          <ul className="border-t border-ink lg:col-span-6 lg:col-start-7">
            {peopleBehind.map((line) => <li key={line} className="reveal border-b border-hairline py-4 font-display text-[1.25rem] leading-snug lg:text-[1.375rem]">{line}</li>)}
          </ul>
        </div>
      </section>

      {/* 3. We did not start yesterday */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="history-title">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>Our journey across Africa</Eyebrow>
              <h2 id="history-title" className="mt-5 text-title">We did not start yesterday.</h2>
              <p className="mt-6 text-[1.0625rem] leading-relaxed">Our journey began in Johannesburg in 2022 through the Africa Startup Ecosystem Builders Summit &amp; Awards, and continued through Nairobi, Accra, Addis Ababa and Johannesburg again. The deeper purpose has always reached beyond the annual gathering. The knowledge, relationships and professional capabilities of Africa's ecosystem builders deserve a permanent home. That is what ASEB Society is becoming.</p>
            </div>
            <figure className="lg:col-span-5 lg:col-start-8">
              <Photo src={homecoming.src} alt={homecoming.alt} ratio="aspect-[3/2]" credit={false} />
              <figcaption className="mt-2 text-[0.8125rem] text-stone">Johannesburg, 2026, the fifth edition. Photo: ASEB Society.</figcaption>
            </figure>
          </div>
          <JourneyTimeline className="mt-14" />
          <div className="mt-14 grid gap-10 border-t border-ink pt-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
                {[...cumulativeFigures.items.filter((f) => f.value !== "5"), { value: "52", label: "Countries submitting nominations in 2026" }].map((f) => (
                  <div key={f.label} className="flex flex-col-reverse"><dt className="mt-2 text-[0.875rem] leading-snug">{f.label}</dt><dd className="numeral text-[2.125rem] leading-none text-ember lg:text-[2.25rem]">{f.value}</dd></div>
                ))}
              </dl>
              <p className="mt-6 text-[0.75rem] leading-relaxed text-stone">{cumulativeFigures.provenance} Nominations are not unique individuals, Society members or appointed Ambassadors.</p>
            </div>
            <div className="space-y-5 text-[1.0625rem] leading-relaxed lg:col-span-5 lg:col-start-8">
              <p>In 2027 the continental Summit journey continues to Mayotte, in the Indian Ocean. Dates and programme are published on asebs.com when confirmed.</p>
              <a href={nextSummit.href} target="_blank" rel="noopener" className="tlink">Discover the Africa Startup Ecosystem Builders Summit &amp; Awards on asebs.com <span className="arr" aria-hidden="true">↗</span></a>
              <p><Link to="/country-partners" className="tlink">The journey in photographs, on the Country Partners page <span className="arr" aria-hidden="true">→</span></Link></p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Influence creates opportunity for others */}
      <section className="section" aria-labelledby="influence-title">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <Eyebrow>Why knowledge and relationships must travel</Eyebrow>
              <h2 id="influence-title" className="mt-5 text-display-sm">Influence is more valuable when it creates opportunity for others.</h2>
              <p className="mt-6 text-[1.0625rem] leading-relaxed">You do not have to run an innovation hub to contribute to ecosystem building.</p>
            </div>
            <ul className="border-t border-ink lg:col-span-6 lg:col-start-7">
              {youMayBe.map((line) => <li key={line} className="border-b border-hairline py-4 text-[1.0625rem] leading-relaxed"><span className="text-stone">You may be </span>{line.charAt(0).toLowerCase() + line.slice(1)}</li>)}
              <li className="py-5 font-display text-[1.375rem] leading-snug">The field needs different kinds of knowledge. The village needs different kinds of people.</li>
            </ul>
          </div>
          <IllustratedCard slug="the-missing-relationship" layout="band" className="mt-16" />
        </div>
      </section>

      {/* 5. Definition */}
      <section id="role" className="section scroll-mt-24 border-t border-hairline bg-paper" aria-labelledby="role-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Eyebrow>The role</Eyebrow>
            <h2 id="role-title" className="mt-5 text-display-sm">{ambassadorDefinition.title}</h2>
            <div className="mt-6 space-y-5 text-[1.0625rem] leading-relaxed">{ambassadorDefinition.body.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
          <blockquote className="self-center border-l-4 border-signal pl-6 lg:col-span-5 lg:col-start-8">
            <p className="font-display text-[1.875rem] leading-snug lg:text-[2.375rem]">{ambassadorDefinition.promise}</p>
            <p className="mt-5 text-[0.9375rem] font-semibold uppercase tracking-[0.14em] text-umber">It Takes a Village.</p>
          </blockquote>
        </div>
      </section>

      {/* 6. What you can contribute */}
      <section className="section" aria-labelledby="contribute-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Eyebrow>Responsibilities</Eyebrow>
            <h2 id="contribute-title" className="mt-5 text-display-sm">What you can contribute.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">You contribute within the areas you agree with us, in ways that fit your work. Open any of them to read more.</p>
            <IllustratedCard slug="a-candle-loses-nothing" className="mt-10" />
          </div>
          <div className="border-t border-ink lg:col-span-6 lg:col-start-7">
            {contributions.map((c) => <Fold key={c.title} title={c.title} line={c.line}><p>{c.more}</p></Fold>)}
          </div>
        </div>
      </section>

      {/* 7. What ASEB Society brings to you */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="brings-title">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>Reciprocal value</Eyebrow>
              <h2 id="brings-title" className="mt-5 text-display-sm">What ASEB Society brings to you.</h2>
              <p className="mt-6 text-[1.0625rem] leading-relaxed">Your time, knowledge, relationships and credibility have value. A meaningful Ambassador programme cannot ask people to give indefinitely without creating opportunities for them to grow. Our aim is an environment where contributing to the growth of others also contributes to your own.</p>
              <p className="mt-5 text-[1rem] leading-relaxed text-stone">Each item says honestly where it stands. We will never recruit you with a benefit we cannot provide.</p>
            </div>
            <IllustratedCard slug="experience-has-roots" className="lg:col-span-5 lg:col-start-8" />
          </div>
          <ul className="mt-12 grid border-t border-ink sm:grid-cols-2 sm:gap-x-10">
            {ambassadorBenefits.map((b) => (
              <li key={b.title} className="border-b border-hairline py-6">
                <StatusBadge status={b.status} />
                <h3 className="mt-3 font-display text-[1.25rem] leading-snug">{b.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{b.line}</p>
                {b.where && <Link to={b.where.to} className="tlink mt-3 text-[0.875rem]">{b.where.label} <span className="arr" aria-hidden="true">→</span></Link>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Voluntary service and funded professional opportunities */}
      <section className="on-dark bg-ink text-ivory" aria-labelledby="honest-title">
        <div className="wrap section grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <Eyebrow dark>Voluntary service</Eyebrow>
            <h2 id="honest-title" className="mt-5 text-display-sm">{voluntaryHonesty.title}</h2>
            <div className="mt-6 space-y-5 text-[1.0625rem] leading-relaxed text-ivory/85">{voluntaryHonesty.body.map((p) => <p key={p}>{p}</p>)}</div>
            <p className="mt-8 border-l-2 border-signal pl-5 text-[1.0625rem] leading-relaxed">{voluntaryHonesty.promise}</p>
            <p className="mt-8 font-display text-[1.5rem] leading-snug text-sand lg:text-[1.75rem]">{voluntaryHonesty.close}</p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-sand">Where paid professional work could come from</p>
            <dl className="mt-4 border-t border-night-line">
              {paidPathways.map(([k, v]) => <div key={k} className="border-b border-night-line py-4"><dt className="font-semibold">{k}</dt><dd className="mt-1 text-[0.9375rem] leading-relaxed text-ivory/75">{v}</dd></div>)}
            </dl>
            <p className="mt-3 text-[0.8125rem] text-ivory/70">Each depends on funded opportunities. None is guaranteed.</p>
            <p className="mt-10 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-sand">Safeguards</p>
            <ul className="mt-4 space-y-3">{safeguards.map((s) => <li key={s} className="border-l-2 border-night-line pl-4 text-[0.9375rem] leading-relaxed text-ivory/85">{s}</li>)}</ul>
          </div>
        </div>
      </section>

      {/* How capabilities could combine */}
      <section className="section-tight border-b border-hairline" aria-labelledby="combine-title">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Eyebrow>An illustration</Eyebrow>
            <h2 id="combine-title" className="mt-5 font-display text-[1.75rem] leading-snug">{illustrativeAssignment.title}</h2>
          </div>
          <div className="space-y-4 text-[1.0625rem] leading-relaxed lg:col-span-7 lg:col-start-6">
            {illustrativeAssignment.body.map((p) => <p key={p}>{p}</p>)}
            <p className="font-display text-[1.375rem] text-ember">Everyone contributes. Everyone receives value.</p>
            <p className="text-[0.8125rem] text-stone">{illustrativeAssignment.note}</p>
          </div>
        </div>
      </section>

      {/* 9. Areas of contribution */}
      <section className="section" aria-labelledby="areas-title">
        <div className="wrap">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <Eyebrow>Areas of contribution</Eyebrow>
              <h2 id="areas-title" className="mt-5 text-display-sm">Different expertise. One shared purpose.</h2>
              <p className="mt-6 text-[1.0625rem] leading-relaxed">These are areas of contribution, not rigid categories. Professional identities are rarely one thing, so you may choose more than one. What matters is the knowledge you bring, your integrity, the quality of your contribution and your willingness to collaborate.</p>
            </div>
            <IllustratedCard slug="nobody-carries-the-whole-solution" className="lg:col-span-5 lg:col-start-8" />
          </div>
          <ul className="mt-12 grid border-t border-ink sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {areas.map((a) => (
              <li key={a.name} className="border-b border-hairline py-5">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-display text-[1.1875rem] leading-snug">{a.name}{a.proposed && <span className="font-sans text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ember">Proposed addition</span>}</p>
                <p className="mt-1 text-[0.9375rem] leading-relaxed text-stone">{a.line}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10. Ambassadors and Country Partners */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="partners-title">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <Eyebrow>Ambassadors and Country Partners</Eyebrow>
              <h2 id="partners-title" className="mt-5 text-display-sm">Complementary roles, not levels in a hierarchy.</h2>
            </div>
            <div className="space-y-4 text-[1.0625rem] leading-relaxed lg:col-span-6 lg:col-start-7">
              <p>Country Partners build geographical depth. Ambassadors build professional and intellectual depth. A Country Partner may understand the needs of a local ecosystem but need specialist expertise that exists elsewhere. An Ambassador may hold that expertise but need trusted local relationships to apply it well.</p>
              <p>ASEB Society helps create the conditions for those capabilities to come together. An Ambassador never needs to aspire to become a Country Partner.</p>
            </div>
          </div>
          <div className="mt-12 border-t border-ink" role="table" aria-label="Country Partners and Ambassadors compared">
            <div role="row" className="hidden border-b border-hairline py-4 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber sm:grid sm:grid-cols-[11rem_1fr_1fr] sm:gap-8">
              <span role="columnheader">Dimension</span><span role="columnheader">Country Partner</span><span role="columnheader">Ambassador</span>
            </div>
            {comparison.map(([k, cp, am]) => (
              <div role="row" key={k} className="grid gap-2 border-b border-hairline py-5 sm:grid-cols-[11rem_1fr_1fr] sm:gap-8">
                <span role="rowheader" className="font-semibold">{k}</span>
                <span role="cell" className="text-[0.9375rem] leading-relaxed text-stone"><span className="font-semibold text-ink sm:hidden">Country Partner: </span>{cp}</span>
                <span role="cell" className="text-[0.9375rem] leading-relaxed"><span className="font-semibold sm:hidden">Ambassador: </span>{am}</span>
              </div>
            ))}
          </div>
          <p className="mt-6"><Link to="/country-partners" className="tlink">Become a Country Partner <span className="arr" aria-hidden="true">→</span></Link></p>
        </div>
      </section>

      {/* What we expect from each other */}
      <section className="section" aria-labelledby="expect-title">
        <div className="wrap">
          <Eyebrow>Mutual accountability</Eyebrow>
          <h2 id="expect-title" className="mt-5 max-w-[24ch] text-display-sm">What we expect from each other.</h2>
          <p className="mt-5 max-w-prose text-[1.0625rem] leading-relaxed">An indicative commitment of three to five hours a month, agreed according to your responsibilities and circumstances. We would rather measure meaningful contribution than count hours. Accountability must work in both directions.</p>
          <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">What we ask of you</p>
              <dl className="mt-4 border-t border-ink">
                {weAskAmbassadors.map(([k, v]) => <div key={k} className="grid gap-1 border-b border-hairline py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"><dt className="font-semibold">{k}</dt><dd className="text-[0.9375rem] leading-relaxed text-stone">{v}</dd></div>)}
              </dl>
            </div>
            <div>
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">What you should expect from us</p>
              <ul className="mt-4 border-t border-ink">{weCommitAmbassadors.map((w) => <li key={w} className="border-b border-hairline py-4 text-[1rem] leading-relaxed">{w}</li>)}</ul>
              <div className="mt-10 border border-hairline bg-paper p-6">
                <StatusBadge status="proposed" />
                <p className="mt-3 font-display text-[1.25rem]">The proposed appointment terms</p>
                <ul className="mt-4 space-y-3">{proposedTerms.map((t) => <li key={t} className="border-l-2 border-signal pl-4 text-[0.9375rem] leading-relaxed">{t}</li>)}</ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Confirmed Ambassadors */}
      <section className="section border-t border-hairline bg-paper" aria-labelledby="confirmed-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="photo aspect-square max-w-[320px]"><img src={asset("images/people/haymee-perez-cogle.jpg")} alt="Haymée I. Pérez Cogle, Regional Ambassador for Lusophone Africa" loading="lazy" /></div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Eyebrow>Our Ambassadors</Eyebrow>
            <h2 id="confirmed-title" className="mt-5 text-display-sm">Lusophone Africa.</h2>
            <p className="mt-5 text-[1.0625rem] leading-relaxed">Haymée I. Pérez Cogle serves as Regional Ambassador for Lusophone Africa and as Country Partner for Angola. Her regional mandate brings the experience of Portuguese speaking ecosystems into continental conversations.</p>
            <p className="mt-4"><Link to="/people#haymee-perez-cogle" className="tlink">Read her professional profile <span className="arr" aria-hidden="true">→</span></Link></p>
            <p className="mt-10 border-t border-hairline pt-6 text-[1rem] leading-relaxed text-stone">We announce Ambassadors only once an appointment is confirmed in writing. Expressions of interest, conversations and nominations for the Awards are not appointments.</p>
          </div>
        </div>
      </section>

      {/* 12 and 13. Transparency and expression of interest */}
      <section id="express" className="section scroll-mt-24" aria-labelledby="express-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Eyebrow>Expression of interest</Eyebrow>
            <h2 id="express-title" className="mt-5 text-display-sm">Tell us what you know, and what you hope to gain.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">This is the beginning of a conversation, not an examination. Tell us what you know, what you believe needs to change, what you would like to contribute, and what you hope to gain from being part of this community.</p>
            <p className="mt-10 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">Transparency</p>
            <ul className="mt-4 space-y-4">{ambassadorTransparency.map((t) => <li key={t} className="border-l-2 border-hairline pl-4 text-[0.9375rem] leading-relaxed text-stone">{t}</li>)}</ul>
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <EoiForm
              source="/ambassadors"
              submitLabel="Submit expression of interest"
              consent="I understand that this is an expression of interest in a voluntary appointment, that it creates no employment or guaranteed income, and that any paid work would be agreed separately. I will contribute with professional integrity."
              done={{ title: "Thank you. Your expression of interest is with the Secretariat.", body: "The Secretariat will review it and contact you to discuss your contribution and what you hope to gain. Submission does not confer an appointment." }}
              fields={[
                { name: "type", label: "Areas you would contribute to", type: "multiple", options: areas.map((a) => a.name), required: true, hint: "Choose every area that fits." },
                { name: "name", label: "Full name", required: true },
                { name: "email", label: "Email address", type: "email", required: true },
                { name: "country", label: "Country", type: "country", required: true },
                { name: "city", label: "City", required: true },
                { name: "organisation", label: "Organisation", hint: "Leave blank if you work independently." },
                { name: "linkedin", label: "Professional profile or website", type: "url", full: true },
                { name: "reach", label: "Which regions, languages and professional communities do you reach?", type: "textarea", required: true, full: true },
                { name: "experience", label: "Tell us about work you have already done in the field.", type: "textarea", required: true, full: true },
                { name: "motivation", label: "What would you like to contribute?", type: "textarea", required: true, full: true },
                { name: "gain", label: "What would you like to gain from being part of this community?", type: "textarea", required: true, full: true },
                { name: "plan", label: "What challenge would you like to help address?", type: "textarea", required: true, full: true },
                { name: "availability", label: "Realistic availability", type: "select", options: availability, required: true },
              ]}
            />
          </div>
        </div>
      </section>

      {/* We are building something permanent */}
      <section className="section-tight border-t border-hairline bg-paper" aria-labelledby="permanent-title">
        <div className="wrap grid gap-8 lg:grid-cols-12 lg:gap-10">
          <h2 id="permanent-title" className="font-display text-[1.75rem] leading-snug lg:col-span-4">We are building something permanent.</h2>
          <p className="text-[1.0625rem] leading-relaxed lg:col-span-7 lg:col-start-6">ASEB Society is still developing its professional infrastructure, programmes and commercial opportunities. Some benefits are available through the platform today. Others depend on programme development, institutional capacity, funding and collective contribution. We will not pretend that every opportunity already exists. We are inviting you to help build an institution that can make more of them possible.</p>
        </div>
      </section>

      {/* 14. FAQ */}
      <section className="section" aria-labelledby="faq-title">
        <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Eyebrow>Questions</Eyebrow>
            <h2 id="faq-title" className="mt-5 text-display-sm">Frequently asked questions.</h2>
          </div>
          <div className="border-t border-ink lg:col-span-7 lg:col-start-6">
            {ambassadorFaqs.map((f) => <Fold key={f.q} title={f.q}><p className="text-stone">{f.a}</p></Fold>)}
          </div>
        </div>
      </section>

      <section className="on-dark bg-night text-ivory">
        <div className="wrap section-tight flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="max-w-[30ch] font-display text-[1.75rem] leading-snug lg:text-[2.25rem]">What could your experience make possible for someone else?</p>
            <p className="mt-4 max-w-prose text-[1rem] leading-relaxed text-ivory/75">The village becomes stronger when the people building it become stronger too.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#express" className="btn btn-signal">Express interest</a>
            <Btn to="/country-partners" variant="line">Country Partners</Btn>
          </div>
        </div>
        <p className="wrap pb-10 text-[0.875rem] text-ivory/70">It Takes a Village. Stronger ecosystems. Stronger economies.</p>
      </section>
    </>
  );
}
