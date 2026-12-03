// The ASEB Society Ambassador Programme. Copy for /ambassadors.
// Benefits carry an honest status, shared with the Country Partner page. Nothing proposed or
// dependent on funding is presented as available. Areas are areas of contribution, not ranks.
import type { PartnerStatus } from "@/content/country-partners";

export const ambassadorOpening = {
  eyebrow: "ASEB Society Ambassadors · Your knowledge. Your experience. A wider purpose.",
  question: "What if everything you have learned could help build something beyond your own ecosystem?",
  lede: "Ambassadors are experienced professionals who help knowledge, relationships and opportunity travel across the field. ASEB Society, in turn, helps carry their work, expertise and ambitions into a wider world.",
};

export const quietTragedy = {
  lines: [
    "Somewhere in Africa, someone is trying to solve a problem you encountered five years ago.",
    "They are struggling to build an institution, develop a programme, connect entrepreneurs to capital, influence a policy or establish relationships that you have spent years learning how to navigate.",
    "You may never meet them. They may never discover what you learned.",
    "And they may spend years making the same mistakes, investing the same resources and confronting the same frustrations that someone else has already lived through.",
  ],
  turn: "That is one of the quiet tragedies of ecosystem building.",
  body: "We accumulate knowledge as individuals and institutions, but too much of it remains trapped within our organisations, our networks and our national borders.",
  close: "Imagine what becomes possible when that knowledge begins to travel.",
};

export const peopleBehind = [
  "The investor who understood the opportunity before others did.",
  "The researcher whose work informed a better decision.",
  "The policymaker who removed a barrier.",
  "The corporate leader who opened a market.",
  "The community builder who made an introduction.",
  "The mentor who helped someone believe their idea was worth pursuing.",
];

export const youMayBe = [
  "An investor who understands why promising entrepreneurs struggle to access appropriate capital.",
  "A professor who understands the institutional conditions that make entrepreneurship possible.",
  "A corporate leader who knows that access to customers can matter as much as access to funding.",
  "A professional living outside Africa, with years of relationships that could create opportunities for institutions and entrepreneurs at home.",
  "Someone who has dedicated their work to rural enterprise, climate innovation, accessible entrepreneurship or communities that rarely appear in mainstream ecosystem conversations.",
];

export const ambassadorDefinition = {
  title: "What is an ASEB Society Ambassador?",
  body: [
    "An ASEB Society Ambassador is a professional who voluntarily contributes their knowledge, experience, relationships and influence towards strengthening the field of ecosystem building.",
    "Ambassadors champion the Society's mission within their professional communities, sectors, regions and spheres of influence. They help knowledge travel, relationships grow and new possibilities emerge across institutional and national boundaries.",
    "They keep their own professional identities, organisations, independent activities and relationships. We are not asking you to become somebody else. We are inviting you to bring what you already know, what you have already built and what you believe could become possible through meaningful collaboration.",
  ],
  promise: "The village needs what you know. You deserve what the village can help you become.",
};

export const contributions: { title: string; line: string; more: string }[] = [
  { title: "Connect people who should know one another", line: "Many opportunities are lost simply because the right people never meet.", more: "Help connect practitioners, institutions and communities whose capabilities complement one another, where there is a genuine reason to connect." },
  { title: "Make professional knowledge travel", line: "Your experience should not disappear when you leave an organisation or complete a programme.", more: "Share experiences, lessons, research, practical methods and even failures that could help other ecosystem builders improve their work." },
  { title: "Champion ecosystem building as a profession", line: "Help others understand the work ecosystem builders do and why it deserves professional standing.", more: "Strengthen understanding of why professional capabilities, ethics, learning and institutional continuity matter, within the networks where you already have credibility." },
  { title: "Bring overlooked voices into the conversation", line: "A stronger ecosystem recognises talent beyond its most visible institutions.", more: "Help identify people and communities whose contributions are too often missing from entrepreneurship conversations, including credible nominations for the ASEB Summit & Awards." },
  { title: "Develop opportunities together", line: "Research, learning, advisory work, partnerships and market access rarely begin with one person.", more: "Identify possibilities for research, professional learning, advisory work, institutional partnerships, market access and other initiatives that can strengthen the field and the Society's sustainability." },
  { title: "Help shape the institution", line: "We are building this institution with people who understand the work.", more: "Tell us what we are missing. Challenge us when our approach is not working. Share ideas about what ASEB Society should develop and how it can become more useful and financially sustainable." },
];

export const ambassadorBenefits: { title: string; line: string; status: PartnerStatus; where?: { label: string; to: string } }[] = [
  { title: "A professional profile", line: "A public professional profile that presents your expertise and areas of contribution. A verified Ambassador marker is still to be built.", status: "today", where: { label: "Profiles", to: "/members" } },
  { title: "Publish and preserve what you know", line: "Contribute stories to ASEB Voices, practice to the Playbook and evidence to State of the Field, with editorial review and attribution.", status: "today", where: { label: "ASEB Voices", to: "/voices" } },
  { title: "Conversations and open opportunities", line: "Take part in The Field, ask and answer questions, and see opportunities shared by the community.", status: "today", where: { label: "The Field", to: "/the-field" } },
  { title: "Knowledge resources", line: "The Field Registry, the Evidence Library and the ecosystem mapping workbook, free to use.", status: "today", where: { label: "Field Registry", to: "/registry" } },
  { title: "Peer learning and communities of practice", line: "Facilitated ASEB Circles need facilitators and activity plans before they open. You can register your preferences now.", status: "developing", where: { label: "ASEB Circles", to: "/communities" } },
  { title: "Introductions with a reason", line: "Requested introductions to other Ambassadors, Country Partners, researchers, investors and practitioners, made where there is a genuine reason to connect.", status: "developing" },
  { title: "Structured onboarding and Ambassador consultations", line: "A proper welcome, and regular consultations in which Ambassadors help set the Society's knowledge priorities and direction.", status: "proposed" },
  { title: "A contribution portfolio", line: "A public record of your approved articles, research, speaking and initiatives undertaken through the Society. Over time, worth more than any badge.", status: "proposed" },
  { title: "Speaking and faculty opportunities", line: "Consideration for workshops, webinars, Country Summits and the continental ASEB Summit & Awards, based on expertise and suitability.", status: "funded" },
  { title: "Paid professional assignments", line: "Consideration for funded research, consultancy, advisory work, training and programme delivery, agreed and contracted separately.", status: "funded" },
];

export const voluntaryHonesty = {
  title: "Let us be honest about voluntary service.",
  body: [
    "There is something uncomfortable about celebrating the contribution of professionals while ignoring the economic realities of their lives. Commitment matters. Passion matters. But people also have families, businesses, institutions and responsibilities.",
    "The Ambassador appointment is voluntary and free. It does not create employment, salaries, retainers or guaranteed financial benefits.",
    "We do recognise the difference between contributing a few hours to a professional community and undertaking substantial work that requires specialist expertise, resources and accountability. Where funded professional assignments become available, suitable Ambassadors may take part through separately agreed arrangements covering responsibilities, professional fees, expenses and deliverables.",
  ],
  promise: "We cannot guarantee income. We can commit to developing legitimate professional opportunities and to treating the people who contribute to them fairly.",
  close: "You should not have to become financially weaker because you are committed to helping others become stronger.",
};

export const paidPathways: [string, string][] = [
  ["Academy masterclasses", "Faculty or facilitation fees, once the Academy offers funded learning."],
  ["Commissioned research", "Research and specialist advisory fees, through the Field Lab."],
  ["Country Summits", "Agreed speaking, moderation or delivery fees, set by the host."],
  ["Corporate and institutional programmes", "Programme design, implementation and advisory fees."],
  ["Cross border initiatives", "Market expertise and coordination fees."],
  ["Commissioned publications", "Fees for commissioned content, where a budget exists."],
];

export const safeguards = [
  "No appointment fee, hosting fee, fundraising quota, membership recruitment target or obligation to finance ASEB Society activities.",
  "No automatic commissions or financial entitlements. Paid work is agreed and contracted separately, case by case.",
  "No financial incentive of any kind linked to Awards nominations or outcomes.",
  "Your professional independence, intellectual property and existing relationships remain yours.",
];

export const illustrativeAssignment = {
  title: "How capabilities could combine",
  body: [
    "Imagine an Ambassador in Ghana who has spent ten years researching entrepreneurship support programmes. A government institution elsewhere in Africa asks ASEB Society to evaluate its national incubation programmes.",
    "Instead of beginning from zero, the Society could identify that Ambassador, connect them with a Country Partner who knows the local institutions, and develop a proposal in which each is paid for their contribution.",
  ],
  note: "An illustrative example, not an existing assignment or an approved fee arrangement.",
};

export const areas: { name: string; line: string; proposed?: boolean }[] = [
  { name: "Ecosystem building", line: "Entrepreneurship support practice and institutional collaboration." },
  { name: "Investment and capital", line: "Capital markets, investment readiness and appropriate finance." },
  { name: "Policy and economic development", line: "Enabling environments and evidence informed policy." },
  { name: "Corporate and market access", line: "Corporate participation and enterprise market access." },
  { name: "Academic and research", line: "Evidence, research methods and professional knowledge." },
  { name: "Diaspora and global partnerships", line: "Connecting African ecosystems to international knowledge and opportunity." },
  { name: "Climate and green economy", line: "Entrepreneurial support for sustainable economic activity." },
  { name: "Inclusion and accessibility", line: "Removing barriers to meaningful participation in ecosystems.", proposed: true },
  { name: "Digital economy and technology", line: "Digital capability and technology enabled ecosystems.", proposed: true },
  { name: "Rural and community enterprise", line: "Ecosystems beyond the major urban centres.", proposed: true },
  { name: "Regional and linguistic collaboration", line: "Collaboration across regions and language communities.", proposed: true },
];

export const comparison: [string, string, string][] = [
  ["Primary mandate", "Develop the Society's work within a country", "Advance the Society's mission within a professional community, sector, region or network"],
  ["Representation", "Geographical", "Professional, thematic, geographical or linguistic"],
  ["Annual gathering", "A national or collaborative regional Summit, under the proposed model", "May support, take part or collaborate, never required"],
  ["Fees", "A proposed fee applies only to approved Summit hosting rights", "No appointment fee and no hosting fee"],
  ["Commitment", "Broader country coordination", "Agreed areas of professional contribution"],
  ["Professional opportunities", "Events, programmes and professional services", "Specialist expertise, advisory work, introductions and collaborative assignments"],
];

export const weAskAmbassadors: [string, string][] = [
  ["Professional advocacy", "Champion ecosystem building as a professional practice within your networks."],
  ["Knowledge contribution", "Share useful insights, evidence, methods or professional experience."],
  ["Community participation", "Take part in relevant Circles, conversations and peer learning."],
  ["Relationships", "Make appropriate introductions where they are meaningful."],
  ["Opportunities", "Identify relevant professional and institutional opportunities."],
  ["Inclusion", "Help discover and include practitioners who might otherwise be overlooked."],
  ["ASEB Summit & Awards", "Encourage credible nominations and support relevant programme activities."],
  ["Institutional development", "Offer constructive ideas and honest feedback."],
  ["Accountability", "Take part in periodic reviews of the value the relationship creates for both sides."],
];

export const weCommitAmbassadors = [
  "Respect your time and agree a realistic commitment with you.",
  "Recognise your contributions accurately, with attribution.",
  "Protect your professional independence and intellectual property.",
  "Provide the institutional support we agree, and say plainly what we cannot yet provide.",
  "Actively look for ways to create value for you, and ask you whether we have.",
];

export const proposedTerms = [
  "A twelve month renewable appointment, supported by a contribution plan agreed together.",
  "A mutual value review every six months, asking what you have contributed and what ASEB Society has done for you. If we repeatedly have no answer to the second question, the programme needs to change.",
  "An Ambassador Charter and appointment framework for Board consideration.",
];

export const ambassadorTransparency = [
  "An expression of interest is not an appointment. The Secretariat reviews each one, and an appointment is confirmed in writing with an agreed mandate.",
  "We do not select Ambassadors for job titles, audience size or access to senior officials. Some of the most valuable contributors do important work quietly within institutions and communities.",
  "Existing appointments and agreements continue unchanged. Any change to an individual mandate is agreed with that person.",
  "Detailed due diligence, including references, follows during assessment, never before a conversation.",
];

export const ambassadorFaqs: { q: string; a: string }[] = [
  { q: "Is the role paid?", a: "No. The appointment is voluntary and free. Where funded professional work becomes available, suitable Ambassadors may be considered for it under a separate agreement with agreed fees and deliverables. We do not guarantee income." },
  { q: "Do I have to pay anything?", a: "No. There is no appointment fee, no hosting fee, no fundraising quota and no obligation to finance any ASEB Society activity." },
  { q: "How much time does it take?", a: "An indicative three to five hours a month, agreed with you according to your responsibilities and circumstances. We would rather measure meaningful contribution than count hours." },
  { q: "Do I need to live in Africa?", a: "No. Diaspora professionals and international partners with a genuine commitment to African ecosystems are welcome." },
  { q: "Can I contribute to more than one area?", a: "Yes. Professional identities are rarely one thing. Choose every area where you can genuinely contribute." },
  { q: "Is becoming an Ambassador a step towards becoming a Country Partner?", a: "No. The roles are complementary, not levels in a hierarchy. Many Ambassadors will never want to coordinate a national ecosystem, and they do not need to." },
  { q: "Do Ambassadors host Summits?", a: "No. Ambassadors may support or take part in Country Summits and the continental ASEB Summit & Awards, but hosting is never a condition of the role." },
  { q: "Can Ambassadors influence Awards outcomes?", a: "No. Ambassadors can encourage credible nominations. Awards assessment is independent, and no financial or other incentive is linked to nominations or outcomes." },
  { q: "What happens after I express interest?", a: "The Secretariat reviews your submission and contacts you to discuss your contribution and what you hope to gain. If both sides agree, an appointment is confirmed in writing." },
  { q: "Will my details be shared?", a: "No. Your submission is stored privately for Secretariat review and is never published." },
];

export const availability = ["Up to 3 hours a month", "3 to 5 hours a month", "More than 5 hours a month", "It varies, and I would like to discuss it"];
