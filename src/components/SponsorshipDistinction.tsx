// Institutional funding is not Summit sponsorship. Shared by /invest and /funders so both say the same.
export function SponsorshipDistinction() {
  return (
        <section className="section border-t border-hairline bg-paper" aria-labelledby="sponsor-title">
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className="eyebrow">Two different opportunities</p>
              <h2 id="sponsor-title" className="mt-5 text-title">Funding the Society is not sponsoring the Summit.</h2>
            </div>
            <dl className="grid gap-px self-start border border-hairline bg-hairline sm:grid-cols-2 lg:col-span-7">
              <div className="bg-ivory p-6 lg:p-7"><dt className="font-display text-[1.375rem]">Institutional funding</dt><dd className="mt-3 text-[0.9375rem] leading-relaxed text-stone">Supports ASEB Society's year-round professional and institutional mandate: the Secretariat, the platform, the knowledge products, the country network and the work of Circles, the Academy and the Field Lab.</dd><dd className="mt-4"><a href="#enquire" className="tlink text-[0.9375rem]">Start an institutional conversation <span className="arr" aria-hidden="true">↓</span></a></dd></div>
              <div className="bg-ivory p-6 lg:p-7"><dt className="font-display text-[1.375rem]">Summit sponsorship</dt><dd className="mt-3 text-[0.9375rem] leading-relaxed text-stone">Supports an individual edition of the Africa Startup Ecosystem Builders Summit &amp; Awards, the Society's flagship convening and recognition programme. How the Summit may contribute to the Society's sustainability is decided under approved financial and governance arrangements.</dd><dd className="mt-4"><a href="https://www.asebs.com" target="_blank" rel="noreferrer" className="tlink text-[0.9375rem]">Summit partnership on asebs.com <span className="arr" aria-hidden="true">↗</span></a></dd></div>
            </dl>
          </div>
        </section>
  );
}
