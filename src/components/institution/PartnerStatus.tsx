import { partnerStatusLabel, type PartnerStatus } from "@/content/country-partners";

const statusTone: Record<PartnerStatus, string> = {
  today: "border-teal text-teal",
  developing: "border-umber text-umber",
  proposed: "border-signal text-ember",
  funded: "border-stone text-stone",
};

// How far along a benefit or arrangement is. Shared by the Country Partner and Ambassador pages.
export function StatusBadge({ status }: { status: PartnerStatus }) {
  return <span className={`inline-block border px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] ${statusTone[status]}`}>{partnerStatusLabel[status]}</span>;
}
