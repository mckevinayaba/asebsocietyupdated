// How the Secretariat names an enquiry. Uses only what the record establishes: an enquiry stored
// before migration 0013 with source '/funders' may have come from /invest or /funders, so it is
// never assigned to either.
export function enquiryCategory(kind: string, source: string, originRecorded: boolean | null | undefined): string {
  if (kind === "country_partner_eoi") return "Country Partner application";
  if (kind === "ambassador_eoi") return "Ambassador application";
  if (kind === "collaboration_eoi") return "Programme collaboration";
  if (kind === "partner_enquiries") {
    if (source === "/invest") return "General institutional investment enquiry";
    if (source === "/funders") return originRecorded === false ? "Funding enquiry (origin not recorded: /invest or /funders)" : "Institutional funder enquiry";
    if (source === "/work-with-us") return "Commissioned work enquiry";
  }
  return "Other enquiry";
}
