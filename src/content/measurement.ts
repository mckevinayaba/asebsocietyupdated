// How ASEB Society measures ecosystem building. Approved by the Founder & Chief Executive Officer on
// 2 December 2026 (docs/DECISION_REGISTER.md). Written in the Society's own voice: no outside names,
// no quotations and no figures that have not been verified. Browser safe.
//
// This is a working approach, not a standard. It never presents planned measurement as delivered:
// every level separates what the Society measures now from what comes later.

export const measurementApproval = { approvedOn: "2026-12-02", approvedBy: "the Founder & Chief Executive Officer", version: "1.0" };

export const measurementIntro = {
  eyebrow: "State of the Field · How we measure",
  title: "Measure what we can honestly claim.",
  lede: "It Takes a Village is also a rule for measurement. No one in the village gets to claim the harvest alone. ASEB Society counts its own work honestly, describes change as something it contributed to alongside others, and keeps measurement light enough that the people doing the work can afford it.",
};

// What the field rarely says about how it measures itself.
export const uncomfortableTruths = [
  { title: "Choosing strong applicants is not the same as making them strong", body: "Programmes often take credit for growth that came from selecting promising founders in the first place. Without comparing them with similar founders who were not selected, the programme's own effect is unknown." },
  { title: "The same enterprise is counted many times", body: "A single venture can pass through a hub, an accelerator, a competition and a funder's programme, and appear in every one of their reports. Added together, the field's totals describe far more success than exists." },
  { title: "Totals hide who actually benefits", body: "Gains from support are usually concentrated in a small number of ventures. A large total can hide the fact that most participants saw little change." },
  { title: "Activity is reported as impact", body: "Events held, people trained and startups supported are activity. They are worth counting, but they are not evidence that anything changed." },
  { title: "Most African enterprise is invisible to the measures the field relies on", body: "Rankings and funding figures describe mostly formal, urban, venture backed businesses. Most African work happens in informal, township and rural enterprises, and much of it is done by women. They barely appear in the numbers." },
  { title: "The people doing the work carry the cost of measuring it", body: "Small support organisations report the same things in different formats to different funders, on short grants that rarely pay for the time it takes. Reporting crowds out learning." },
] as const;

// The three rules that run through every level.
export const measurementRules = [
  { title: "Activity is reported as activity", body: "We count what we do, and we never present it as proof of change." },
  { title: "Change is reported as a contribution", body: "When something improves, we say how we helped, what the evidence is, and who else made it happen." },
  { title: "Categories are never merged", body: "Registered accounts, approved members, Field Registry records, programme participants, nominations, recognitions, Country Partners and Ambassadors are always counted separately." },
] as const;

export type MeasurementLevel = {
  key: "practitioner" | "institution" | "ecosystem" | "field";
  name: string;
  who: string;
  measure: string[];
  lightly: string[];
  neverClaim: string[];
  now: string[];
  later: string[];
};

export const measurementLevels: MeasurementLevel[] = [
  {
    key: "practitioner",
    name: "The practitioner",
    who: "A person who does ecosystem building work, paid or unpaid, inside or outside a formal organisation, and who takes part in the Society's work.",
    measure: [
      "Who takes part in which activity, by country, gender and urban, township or rural setting, where people choose to share it.",
      "What practitioners now do differently, and the evidence for it.",
      "How confident and capable practitioners judge themselves to be, before and after.",
    ],
    lightly: [
      "A short self assessment at the start and end of a Circles or Academy cycle, and one brief follow up later.",
      "A short reflection on one change in practice, in any format, including voice notes.",
      "A few change stories each year, published only with consent and after editorial review.",
    ],
    neverClaim: [
      "That a practitioner's results are the Society's results.",
      "That taking part means competence. Hours of learning are recorded as effort, not proof.",
      "Any certification, accreditation or designation.",
      "Any count of how many ecosystem builders there are in Africa, because no reliable count exists.",
    ],
    now: ["Participation, counted in its separate categories.", "Before and after self assessments, and reflections."],
    later: ["A description of practitioner competence, built with practitioners and consulted on openly.", "Peer review of evidence, and following whole cohorts over several years, including those who stop responding."],
  },
  {
    key: "institution",
    name: "The institution",
    who: "The organisations through which ecosystem building is done: hubs, incubators, accelerators, support organisations, associations and public agencies. The Society applies this level to itself first.",
    measure: [
      "How resilient the organisation is: how much income comes from its largest funder, how much is unrestricted, its reserves, its number of income sources, the length of its grants and how long its people stay.",
      "Whether it practises honest measurement: a written results chain, outputs reported as outputs, whole cohorts followed up and methods published.",
    ],
    lightly: [
      "A facilitated self assessment on a simple four point scale, ending in a plan the organisation owns.",
      "The organisation keeps its own data and chooses what to share.",
      "Existing funder reports are accepted instead of new forms. Report once, use many times. No more than once a year.",
    ],
    neverClaim: [
      "Partner organisations' results as the Society's results.",
      "Rankings or league tables of organisations built on self reported data.",
      "That taking part in a self assessment is accreditation.",
      "Benchmarks for African support organisations before enough organisations have taken part to make them meaningful.",
    ],
    now: ["The Society publishes its own results chain and reports these measures about itself first.", "A small pilot of the self assessment with organisations that choose to take part."],
    later: ["Anonymised benchmarks once enough organisations take part.", "A small shared set of indicators, built with practitioners and offered to funders in place of their own templates."],
  },
  {
    key: "ecosystem",
    name: "The ecosystem",
    who: "The people, organisations, resources and relationships that make entrepreneurship possible in a defined place, from a township to a country, including informal, township, rural and women led enterprise.",
    measure: [
      "The conditions entrepreneurs face, drawn from existing measures, with what each one covers and misses stated plainly.",
      "Who supports whom, mapped the same way more than once, so that change becomes visible.",
      "Who is reached and who is missed, by gender, setting and whether enterprises are formal or informal.",
      "Changes the Society contributed to, such as new collaborations, shared practices or policy shifts, each independently checked, with the other actors named.",
    ],
    lightly: [
      "No new continental index. State of the Field explains honestly what existing measures show and leave out.",
      "Changes are gathered after they happen and then verified with the people involved, which needs no control group.",
      "Where programmes have waiting lists or applicants who were not selected, we encourage comparison with them rather than before and after numbers alone.",
      "Typical results and how they are spread, not totals.",
    ],
    neverClaim: [
      "Jobs, funding, firms or business survival created by ecosystem building work.",
      "Movement in any ranking as the Society's effect.",
      "Totals added up across programmes without removing the enterprises counted more than once.",
      "Continental coverage where the data covers only part of the continent.",
      "Venture funding as a measure of African entrepreneurship as a whole.",
    ],
    now: ["A plain guide to what each measure and map can and cannot tell.", "A small number of verified contribution stories, and attention to where the data is silent."],
    later: ["Mapping repeated in a few places with local partners.", "Shared cohort data with duplicates removed.", "Partnerships that bring informal, township, rural and women led enterprise into view through surveys of people and places, not only business registers."],
  },
  {
    key: "field",
    name: "The field and the profession",
    who: "Ecosystem building as a professional practice across Africa: its shared language, its body of knowledge, its standards of conduct, its routes into the work and its recognition by others.",
    measure: [
      "Which signs of a profession exist, which are emerging and which are absent: a shared language, a body of knowledge, a code of practice, routes into the work, approved members, and recognition in job titles, budgets and terms of reference.",
      "How honestly the field measures itself: how many support organisations publish their results together with the method behind them.",
    ],
    lightly: [
      "A short annual review in State of the Field that describes each sign honestly rather than scoring it.",
      "A practitioner survey only when there is a reason and the means to repeat it.",
    ],
    neverClaim: [
      "That ecosystem building is already a recognised profession.",
      "That the Society alone is making it one. A profession is built by its whole community.",
      "That any sign exists before it is delivered.",
      "Any estimate of how many practitioners there are.",
    ],
    now: ["A first description of which signs exist today.", "A record of what the Society itself has published and convened."],
    later: ["A repeated practitioner survey.", "Tracking recognition by employers, governments and funders over time."],
  },
];

// Level two, applied to the Society first: its own results chain. Intended, not achieved.
export const societyResultsChain = [
  { stage: "What we do", items: ["Convene the field through the Summit & Awards and Circles", "Offer professional learning through the Academy", "Work on shared questions through the Field Lab", "Publish knowledge through the Playbook, ASEB Voices, Ask the Village, The Field and State of the Field", "Recognise contributions to the field"] },
  { stage: "What we can count", items: ["Sessions and gatherings held", "People taking part, in their separate categories", "Contributions reviewed and published", "Resources and tools published"] },
  { stage: "What we look for", items: ["Practitioners changing how they work", "Organisations adopting stronger practice", "New collaborations between people and institutions", "Knowledge kept and reused instead of lost"] },
  { stage: "What we contribute to, alongside many others", items: ["Stronger ecosystems", "Better conditions for entrepreneurs", "Enterprise and economic transformation"] },
] as const;

export const societySelfReport = "The Society will report the institution measures about itself first: how its income is made up, how long its funding lasts, its reserves and how long its people stay. They will appear in its first annual account. Until then, nothing here is a result.";
