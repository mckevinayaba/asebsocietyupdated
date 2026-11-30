import { PageHero, SectionHead } from "@/components/PageHero";
import { Btn, TLink } from "@/components/Arrow";
import { EoiForm } from "@/components/EoiForm";
import { SponsorshipDistinction } from "@/components/SponsorshipDistinction";
import { accountability, fundingMechanisms, investmentAreas } from "@/content/case";
import { partnerTypes } from "@/content/institution";
import { progressRegisterFor } from "@/content/progress";
import { proof } from "@/content/site";
import { useCommunity } from "@/hooks/use-community";

// For foundations, development finance institutions and institutional funders. Shares its
// investment areas with /invest, and shows what exists today straight from the Progress register,
// so this page can never claim more than the platform states elsewhere.
export default function Funders() {
  const community = useCommunity();
  const register = progressRegisterFor(community.ready && community.available ? community.mode : null);
  const statusOf = (name: string) => register.find((r) => r.name === name);
  return (
    <>
      <PageHero
        eyebrow="For funders and DFIs"
        title="Fund the infrastructure, not merely the activity."
        lede="Investment in entrepreneurship depends on the capabilities, coordination and sustainability of the people and institutions who deliver support. ASEB Society is building that professional infrastructure across Africa. This page sets out where institutional investment would go, what exists today and what is still being developed."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href="#enquire" className="btn btn-primary">Start a funder conversation <span className="arr" aria-hidden="true">↓</span></a>
          <Btn to="/invest" variant="line">Invest in Our Mission</Btn>
        </div>
      </PageHero>

      <section className="border-b border-hairline" aria-label="Verified figures from the ASEB Summit & Awards">
        <div className="wrap grid grid-cols-2 lg:grid-cols-4">
          {proof.map((p, i) => (
            <div key={p.label} className={`py-10 ${i % 2 ? "border-l border-hairline pl-5 lg:pl-8" : ""} ${i === 2 ? "lg:border-l lg:pl-8" : ""} ${i > 1 ? "border-t border-hairline lg:border-t-0" : ""}`}>
              <p className="numeral text-[2.5rem] leading-none">{p.value}</p>
              <p className="mt-3 text-[0.9375rem]">{p.label}</p>
              <p className="mt-1 text-[0.8125rem] text-stone">{p.note}</p>
            </div>
          ))}
        </div>
        <p className="wrap pb-6 text-[0.8125rem] text-stone">Figures from the ASEB Summit &amp; Awards and its archive. They are not ASEB Society membership, programme beneficiaries or measured impact.</p>
      </section>

      <section id="areas" className="section scroll-mt-24" aria-labelledby="areas-title">
        <div className="wrap">
          <SectionHead
            eyebrow="Six institutional investment areas"
            title={<span id="areas-title">Where institutional investment would go.</span>}
            lede="Investment requirements are being developed. No costs, targets or financial commitments are published until the Board approves them. Beside each area is what exists today, taken from the Progress register."
          />
          <ol className="mt-12 border-t border-ink">
            {investmentAreas.map((area) => (
              <li key={area.slug} id={area.slug} className="grid scroll-mt-28 gap-4 border-b border-hairline py-8 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <h3 className="font-display text-[1.5rem] leading-tight">{area.name}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone">{area.purpose}</p>
                </div>
                <p className="text-[0.9375rem] leading-relaxed lg:col-span-3"><span className="block text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-teal">Intended outcome</span>{area.outcome}</p>
                <dl className="space-y-3 text-[0.875rem] lg:col-span-5">
                  <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-umber">What exists today</dt>
                  {area.progress.map((name) => { const row = statusOf(name); return row ? (
                    <dd key={name} className="border-l-2 border-hairline pl-3"><span className="font-semibold">{row.name}</span> · {row.status}<span className="block text-stone">{row.detail}</span></dd>
                  ) : null; })}
                </dl>
              </li>
            ))}
          </ol>
          <div className="mt-6"><TLink to="/progress">The full Progress register</TLink></div>
        </div>
      </section>

      <section className="section border-t border-hairline bg-paper" aria-labelledby="mechanisms-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow">Funding mechanisms</p>
            <h2 id="mechanisms-title" className="mt-5 text-display-sm">How support could be provided.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">A mechanism is how support arrives. An investment area is what it pays for. None of these mechanisms is described here as an existing revenue stream or a confirmed commitment.</p>
          </div>
          <dl className="grid gap-px self-start border border-hairline bg-hairline sm:grid-cols-2 lg:col-span-7">
            {fundingMechanisms.map((m) => <div key={m.name} className="bg-ivory p-6"><dt className="font-display text-[1.25rem]">{m.name}</dt><dd className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{m.line}</dd></div>)}
          </dl>
        </div>
      </section>

      <SponsorshipDistinction />

      <section className="section border-t border-hairline" aria-labelledby="accountability-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5"><p className="eyebrow">Accountability</p><h2 id="accountability-title" className="mt-5 text-display-sm">How the Society answers for investment.</h2></div>
          <dl className="grid gap-px self-start border border-hairline bg-hairline sm:grid-cols-2 lg:col-span-7">{accountability.map((a) => <div key={a.k} className="bg-ivory p-6"><dt className="font-display text-[1.25rem]">{a.k}</dt><dd className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{a.v}</dd></div>)}</dl>
        </div>
      </section>

      <section id="enquire" className="section scroll-mt-24 border-t border-hairline bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="eyebrow">Institutional funder enquiry</p>
            <h2 className="mt-5 text-display-sm">Partnership is not logo placement.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">Tell us which investment area matters to you and what you want the field to be able to do. The Secretariat reads every enquiry and replies by email. Institutional documents are shared once approved for release.</p>
            <p className="mt-4 text-[0.875rem] text-stone">Sponsoring a Summit edition instead? <a className="underline underline-offset-4" href="https://www.asebs.com" target="_blank" rel="noreferrer">Visit asebs.com</a>.</p>
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <EoiForm
              source="/funders"
              submitLabel="Send enquiry"
              consent="I agree that ASEB Society may contact me about this enquiry."
              done={{ title: "Thank you. Your enquiry is with the Secretariat.", body: "The Secretariat reviews every funder enquiry and replies by email." }}
              fields={[
                { name: "partnerType", label: "Type of institution", type: "select", options: partnerTypes.map((p) => p.name), required: true },
                { name: "organisation", label: "Institution", required: true },
                { name: "contact", label: "Your name and title", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "interest", label: "Investment area of interest", type: "select", options: [...investmentAreas.map((a) => a.name), "More than one area", "Commissioned research or services"], required: true },
                { name: "geography", label: "Countries or regions of focus" },
                { name: "message", label: "What would you like the field to be able to do?", type: "textarea", required: true },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
