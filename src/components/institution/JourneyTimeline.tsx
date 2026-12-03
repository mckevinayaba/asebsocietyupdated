import { journey } from "@/content/country-partners";

// The ASEB Summit & Awards journey as a light, text only timeline. The Country Partner page shows
// the same journey with photographs. Mayotte is the announced next destination, never a country.
export function JourneyTimeline({ className = "" }: { className?: string }) {
  return (
    <ol className={`grid gap-y-6 border-l border-ink pl-6 sm:grid-cols-3 sm:gap-x-6 sm:border-l-0 sm:border-t sm:pl-0 lg:grid-cols-6 ${className}`} aria-label="ASEB Summit & Awards editions">
      {journey.stops.map((stop) => (
        <li key={stop.year} className="relative sm:pt-6">
          <span aria-hidden="true" className="absolute -left-[1.84rem] top-1.5 h-3 w-3 rounded-full bg-ink sm:-top-1.5 sm:left-0" />
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">{stop.year}</p>
          <p className="mt-1 font-display text-[1.375rem] leading-tight">{stop.city}</p>
          <p className="text-[0.875rem] text-stone">{stop.country}</p>
        </li>
      ))}
      <li className="relative sm:pt-6">
        <span aria-hidden="true" className="absolute -left-[1.84rem] top-1.5 h-3 w-3 rounded-full border-2 border-signal bg-paper sm:-top-1.5 sm:left-0" />
        <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-ember">{journey.next.year} · Next destination</p>
        <p className="mt-1 font-display text-[1.375rem] leading-tight">{journey.next.place}</p>
        <p className="text-[0.875rem] text-stone">Indian Ocean</p>
      </li>
    </ol>
  );
}
