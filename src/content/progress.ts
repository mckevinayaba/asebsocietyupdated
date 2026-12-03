// The institutional progress register. One honest status per capability.
// Measured impact is never claimed here; event measures are labelled as such.

export type ProgressStatus = "Operational" | "In development" | "Planned" | "Subject to funding" | "Subject to institutional approval";
export type ProgressItem = { area: string; name: string; status: ProgressStatus; detail: string; to?: string };

export const progressStatuses: { status: ProgressStatus; line: string }[] = [
  { status: "Operational", line: "Live and in use today." },
  { status: "In development", line: "Being built or prepared now." },
  { status: "Planned", line: "Designed and scheduled, not yet started." },
  { status: "Subject to funding", line: "Ready to begin when resourced." },
  { status: "Subject to institutional approval", line: "Awaits a decision by the Board or Secretariat." },
];

// Publishing rows depend on the mode the Secretariat has actually set (platform_settings
// community_mode), so the register never states a mode that is not in force. Until the mode is
// known the rows say so, rather than guessing.
const PUBLISHING = "__publishing__";
const AUTOMATED = "__automated__";
export type PublishingMode = "pre_moderated" | "automated" | null;

const publishingDetail: Record<"pre_moderated" | "automated" | "unknown", { field: string; ask: string; automated: { status: ProgressStatus; detail: string } }> = {
  pre_moderated: {
    field: "Members can publish updates, articles and opportunities. Each contribution is reviewed by a moderator before it appears.",
    ask: "Questions and answers are reviewed by moderators before they appear.",
    automated: { status: "Subject to institutional approval", detail: "Built and tested, and not switched on. Safe contributions would publish after an automated check, with uncertain ones going to a moderator. Activation needs approved Community Guidelines and Privacy Notice and approval of the external moderation service." },
  },
  automated: {
    field: "Members can publish updates, articles and opportunities. Each contribution is checked automatically. Safe contributions appear straight away and uncertain ones go to a moderator first.",
    ask: "Questions and answers are checked automatically. Safe ones appear straight away and uncertain ones go to a moderator first.",
    automated: { status: "Operational", detail: "Switched on. Contributions are checked automatically, with people handling exceptions, reports and review requests. The Privacy Notice, Contributor Terms, Community Guidelines and Moderation Policy that govern it are still awaiting approval." },
  },
  unknown: {
    field: "Members can publish updates, articles and opportunities, under the publishing mode set by the Secretariat.",
    ask: "Questions and answers are published under the publishing mode set by the Secretariat.",
    automated: { status: "Subject to institutional approval", detail: "Automated checking with people handling exceptions is built. Whether it is switched on is shown here once the current setting has loaded." },
  },
};

// The register with its publishing rows resolved for the mode in force.
export function progressRegisterFor(mode: PublishingMode): ProgressItem[] {
  const d = publishingDetail[mode ?? "unknown"];
  return progressRegister.map((item) => {
    if (item.detail !== PUBLISHING && item.detail !== AUTOMATED) return item;
    if (item.detail === AUTOMATED) return { ...item, status: d.automated.status, detail: d.automated.detail };
    return { ...item, detail: item.name === "Ask the Village" ? d.ask : d.field };
  });
}

// Raw rows. Read through progressRegisterFor(), never directly, so placeholders are resolved.
export const progressRegister: ProgressItem[] = [
  { area: "Summit & Awards", name: "Annual Summit and Awards", status: "Operational", detail: "Five editions held since 2022. The 2027 edition is announced for Mayotte.", to: "/summit" },
  { area: "Membership", name: "Membership applications", status: "Operational", detail: "Applications are stored privately and are pending Secretariat review.", to: "/join" },
  { area: "Membership", name: "Member accounts and profiles", status: "Operational", detail: "Email and password accounts with private, editable professional profiles.", to: "/auth" },
  { area: "Membership", name: "Membership approval decisions", status: "Subject to institutional approval", detail: "The authority to approve or decline applications has not yet been formally established." },
  { area: "Membership", name: "Membership fees", status: "Subject to institutional approval", detail: "No fee is charged. Any fee requires explicit institutional approval." },
  { area: "Secretariat", name: "Secretariat membership workspace", status: "Operational", detail: "Live for authorised Secretariat staff. Approval decisions await an approved authority." },
  { area: "Secretariat", name: "Privacy Notice, Terms and platform policies", status: "Subject to institutional approval", detail: "The Privacy Notice, Terms of Use, Contributor Terms and Editorial and Moderation Policy are written and checked against how the platform works. They come into force once they are approved and legally reviewed, and only then are they linked from the footer and forms." },
  { area: "ASEB Circles", name: "Circle preferences", status: "Operational", detail: "Preferences are saved to member accounts. A saved preference is an expression of interest, not membership of a facilitated Circle.", to: "/communities" },
  { area: "ASEB Circles", name: "Facilitated Circles and discussion", status: "In development", detail: "Requires facilitators, moderation arrangements and activity plans before launch." },
  { area: "ASEB Academy", name: "Learning priorities intake", status: "Operational", detail: "Practitioners can register learning priorities and preferred formats.", to: "/learning" },
  { area: "ASEB Academy", name: "Courses and professional credentials", status: "Subject to funding", detail: "No courses or credentials are offered yet. They need curriculum, faculty and assessment." },
  { area: "ASEB Field Lab", name: "Research and policy collaboration intake", status: "Operational", detail: "Organisations can propose collaborations with defined scope and partners.", to: "/field-lab" },
  { area: "ASEB Field Lab", name: "Field Lab projects", status: "Subject to funding", detail: "Projects begin when scope, partners and resources are agreed." },
  { area: "Continental network", name: "Country Partner and Ambassador applications", status: "Operational", detail: "Applications are stored for Secretariat review. One Country Partner is confirmed, for Angola.", to: "/countries" },
  { area: "Continental network", name: "Country network activation", status: "Subject to funding", detail: "Recruiting, onboarding and supporting representation across more countries." },
  { area: "Knowledge", name: "Field Registry and Evidence Library", status: "Operational", detail: "180 archive records and research summarised for practice.", to: "/registry" },
  { area: "Knowledge products", name: "The Field community", status: "Operational", detail: PUBLISHING, to: "/the-field" },
  { area: "Knowledge products", name: "ASEB Voices", status: "Operational", detail: "Stories are submitted, reviewed by an editor and published with the contributor's consent.", to: "/voices" },
  { area: "Knowledge products", name: "The African Ecosystem Building Playbook", status: "Operational", detail: "Fourteen chapters are open for contributions. No chapter is published as a standard yet.", to: "/playbook" },
  { area: "Knowledge products", name: "The Lexicon", status: "In development", detail: "Fourteen foundational terms are drafted for editorial review. None is published yet, and member suggestions stay closed until the privacy arrangements are approved.", to: "/playbook/lexicon" },
  { area: "Knowledge products", name: "Ask the Village", status: "Operational", detail: PUBLISHING, to: "/ask" },
  { area: "Knowledge products", name: "State of the Field", status: "Operational", detail: "Evidence can be submitted with its method and coverage and is reviewed by an editor. The first continental report is subject to funding.", to: "/state-of-the-field" },
  { area: "Knowledge products", name: "Automated community publishing", status: "Subject to institutional approval", detail: AUTOMATED },
  { area: "Knowledge", name: "How we measure", status: "Operational", detail: "The Society's measurement approach is published: three rules and four levels, from the practitioner to the profession, with what it will never claim.", to: "/state-of-the-field/how-we-measure" },
  { area: "Secretariat", name: "First annual account of the Society's own results", status: "Planned", detail: "The Society will report its own activities, outputs and observed outcomes, and its institutional health, before asking the same of others." },
  { area: "Knowledge", name: "Ecosystem mapping template", status: "Operational", detail: "A free workbook for mapping the participants in an ecosystem, the relationships between them and where support breaks down. Download it from the Field Registry.", to: "/registry" },
  { area: "Knowledge", name: "Saved content", status: "Operational", detail: "Members save contributions to their account. Visitors can save on their device." },
  { area: "Communications", name: "In-app notifications", status: "Operational", detail: "Activity on your contributions appears inside the platform." },
  { area: "Communications", name: "Account emails", status: "Operational", detail: "Sign-up confirmation and password reset emails are sent as ASEB Society." },
  { area: "Communications", name: "The Village Brief", status: "Operational", detail: "Readers can subscribe through the Society's own form and must confirm by email before receiving an issue. The newsletter page, archive and Privacy Notice are live. No issue has been sent yet.", to: "/newsletter" },
  { area: "Communications", name: "Email acknowledgement of enquiries and submissions", status: "Planned", detail: "Form submissions are stored and acknowledged on screen. Email receipts are not sent yet." },
  { area: "Digital", name: "Installable application", status: "Operational", detail: "The platform can be added to a phone's home screen where the browser supports it." },
  { area: "Digital", name: "French language edition", status: "Planned", detail: "Follows professional translation. No automated translations are published." },
];
