import { PageHero, SectionHead } from "@/components/PageHero";
import { Btn } from "@/components/Arrow";
import { EoiForm } from "@/components/EoiForm";
import { serviceLines, readiness, tenderSources } from "@/content/institution";

// A proposed way of organising commissioned work. None of these steps is operating yet.
const steps = [
  { k: "Enquiry", v: "A contracting authority or lead bidder describes the work through the form below." },
  { k: "Fit", v: "The Secretariat checks whether the Society has the capacity and the right practitioners to contribute." },
  { k: "Team", v: "Where it does, a team is proposed from practitioners and partners, with roles agreed in writing." },
  { k: "Integrity check", v: "Conflicts of interest are screened under the Code of Practice before any commitment." },
  { k: "Delivery and record", v: "Work is delivered under an agreed scope, and lessons are shared with the field where permitted." },
];

export default function WorkWithUs() {
  return (
    <>
      <PageHero
        eyebrow="Work with us"
        title="Commission the field, not a single consultant."
        lede="Governments, development finance institutions, foundations and corporates can discuss commissioned work with ASEB Society: research, design, convening and evaluation of entrepreneurship and ecosystem building across Africa. Capacity is still being built, so each request is assessed on what the Society can responsibly deliver."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href="#request" className="btn btn-primary">Describe the work <span className="arr" aria-hidden="true">↓</span></a>
          <Btn to="/funders" variant="line">For funders and DFIs</Btn>
        </div>
      </PageHero>

      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Areas of work" title="Nine areas the Society can discuss." lede="Each area uses the language procurement teams use, with an honest note of what exists today." />
          <div className="mt-12 border-t border-ink">
            <div className="hidden grid-cols-12 gap-10 border-b border-hairline py-3 text-eyebrow font-semibold uppercase text-stone lg:grid">
              <span className="col-span-1">No.</span><span className="col-span-4">Service line</span><span className="col-span-4">Typical tender titles</span><span className="col-span-3">Today</span>
            </div>
            {serviceLines.map((s, i) => (
              <div key={s.name} className="grid gap-2 border-b border-hairline py-6 lg:grid-cols-12 lg:gap-10">
                <span aria-hidden="true" className="mt-3 block h-[2px] w-6 bg-signal" />
                <h3 className="font-display text-[1.375rem] leading-tight lg:col-span-4">{s.name}</h3>
                <p className="text-[0.9375rem] leading-relaxed lg:col-span-4">{s.titles}</p>
                <p className="text-[0.875rem] leading-relaxed text-stone lg:col-span-3">{s.evidence}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark section bg-ink text-ivory">
        <div className="wrap">
          <SectionHead eyebrow="Proposed" title="How commissioned work could be organised." lede="Most African support organisations are too small to win large funder tenders alone. A Society-led approach could help. It is not operating yet: there is no tenders desk, no member alert service, no practitioner bench and no agreed fee or management share." />
          <ol className="mt-14 grid gap-px bg-hairline-dark sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.k} className="bg-ink py-7 sm:pr-6">
                <span aria-hidden="true" className="mt-3 block h-[2px] w-6 bg-signal" />
                <h3 className="mt-4 font-display text-[1.375rem]">{s.k}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone-light">{s.v}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow">Procurement requirements</p>
            <h2 className="mt-5 text-display-sm">What contracting authorities usually ask for.</h2>
            <ul className="mt-8 border-t border-ink">
              {readiness.map((r, i) => (
                <li key={r} className="grid grid-cols-[2.5rem_1fr] border-b border-hairline py-4 text-[1rem] leading-relaxed">
                  <span aria-hidden="true" className="mt-3 block h-[2px] w-6 bg-signal" />{r}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[0.8125rem] text-stone">The Society is preparing these. Which documents are available is confirmed in writing on request. None is assumed here, and the Society's legal registration details are confirmed directly.</p>
          </div>
          <div>
            <p className="eyebrow">Where funders publish opportunities</p>
            <h2 className="mt-5 text-display-sm">Funder procurement channels.</h2>
            <ul className="mt-8 border-t border-ink">
              {tenderSources.map((t) => (
                <li key={t.name} className="border-b border-hairline py-5">
                  <a href={t.href} target="_blank" rel="noreferrer" className="font-display text-[1.25rem] hover:text-ember">{t.name} <span className="arr" aria-hidden="true">↗</span></a>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-stone">{t.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="request" className="section scroll-mt-24 border-t border-hairline bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="eyebrow">Commission or invite to tender</p>
            <h2 className="mt-5 text-display-sm">Tell us about the work.</h2>
            <p className="mt-5 text-[1rem] leading-relaxed text-stone">The Secretariat replies by email with what the Society can offer and which documents are available.</p>
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <EoiForm
              source="/work-with-us"
              submitLabel="Send request"
              consent="I agree that ASEB Society may contact me about this request."
              done={{ title: "Thank you. Your request is with the Secretariat.", body: "The Secretariat reviews each request and replies by email from aseb@asebsociety.org." }}
              fields={[
                { name: "requestType", label: "Request", type: "choice", options: ["Information on what the Society can offer", "Invitation to tender", "Consortium partnership", "Direct commission"], required: true },
                { name: "organisation", label: "Organisation", required: true },
                { name: "contact", label: "Your name and title", required: true },
                { name: "email", label: "Email", type: "email", required: true },
                { name: "service", label: "Service line", type: "select", options: serviceLines.map((s) => s.name) },
                { name: "deadline", label: "Submission deadline, if any" },
                { name: "message", label: "About the opportunity", type: "textarea", required: true },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
