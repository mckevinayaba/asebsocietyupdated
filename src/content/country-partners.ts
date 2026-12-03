// The Country Partner Programme: public copy for /country-partners. Editorial foundation supplied
// by the Founder & Chief Executive Officer, December 2026. Every benefit and arrangement carries a
// status so the page never presents planned work as delivered. Hosting fees and other commercial
// arrangements are PROPOSED and subject to institutional approval.

export type PartnerStatus = "today" | "developing" | "proposed" | "funded";

export const partnerStatusLabel: Record<PartnerStatus, string> = {
  today: "Available today",
  developing: "In development",
  proposed: "Proposed, subject to approval",
  funded: "Depends on funded opportunities",
};

export const opening = {
  eyebrow: "Country Partners · Local leadership. Continental purpose. Shared prosperity.",
  question: "Who strengthens the people who spend their lives strengthening others?",
  lede: "ASEB Society is building a permanent professional home for the people who make entrepreneurship possible across Africa. Country Partners are the experienced builders and institutions who help us build it, country by country.",
};

export const recognition = [
  "You have spent years connecting entrepreneurs to opportunities, introducing people to investors and opening doors for people who might otherwise never have found them.",
  "You have sat in meetings where everyone spoke passionately about collaboration, then returned to an environment where institutions compete for the same limited resources.",
  "You have seen programmes disappear when funding ended, experienced practitioners leave the field, and valuable knowledge leave with them.",
  "Perhaps you have organised events with your own money, or introduced people to opportunities from which everyone benefited except you.",
];

export const workBehind = [
  "The incubator manager who opened the first door.",
  "The university researcher who shared knowledge.",
  "The community builder who made the introduction.",
  "The policymaker who removed an unnecessary barrier.",
  "The mentor who invested time when there was nothing to gain.",
  "The institution that helped an entrepreneur find their first customer.",
];

export const journey = {
  title: "The village has been growing.",
  intro: "What began as a gathering of ecosystem builders in Johannesburg has travelled across Africa, connecting people whose work is essential to entrepreneurship but whose contributions are too often invisible.",
  stops: [
    { year: "2022", city: "Johannesburg", country: "South Africa", line: "Where the journey began. Making the people behind entrepreneurship visible." },
    { year: "2023", city: "Nairobi", country: "Kenya", line: "The conversation grew, and so did the realisation that ecosystem builders needed more than an annual gathering." },
    { year: "2024", city: "Accra", country: "Ghana", line: "A growing continental movement, and a clearer ambition for permanent professional infrastructure." },
    { year: "2025", city: "Addis Ababa", country: "Ethiopia", line: "Deeper relationships, and the ambition to build an institution that serves the field throughout the year." },
    { year: "2026", city: "Johannesburg", country: "South Africa", line: "The fifth edition homecoming, and the launch of ASEB Society as a permanent professional institution." },
  ],
  next: {
    year: "2027",
    place: "Mayotte",
    where: "A French department in the Indian Ocean, off the coast of East Africa",
    line: "The continental Summit journey continues across the Indian Ocean, opening new connections between African and island ecosystems. Dates and programme are published on asebs.com when confirmed.",
  },
  reflection: [
    "Across those editions we met people in different countries struggling with remarkably similar problems. Institutions trying to sustain themselves. Practitioners carrying years of experience with nowhere meaningful to preserve and share it. People who had helped hundreds of entrepreneurs but were struggling to sustain their own work.",
    "We also found extraordinary knowledge and solutions that could benefit other ecosystems, yet often stayed within national borders. Recognition was necessary, but it was not enough. A trophy cannot replace professional infrastructure, and a conference cannot sustain a community for a whole year.",
  ],
  close: "We have spent five editions bringing the village together. Now we want to help the village build together, throughout the year.",
};

export const definition = {
  title: "What is an ASEB Society Country Partner?",
  body: "An experienced ecosystem builder or credible institution working with ASEB Society under an agreed written mandate to strengthen the professional community in their country, connect it to continental opportunities and help develop the institution itself.",
  notList: ["An event organiser", "A brand promoter", "A title to carry", "Employment with ASEB Society", "Exclusive control of a country", "Authority to bind ASEB Society"],
  keeps: "Country Partners keep their own professional identity, institutional independence and existing relationships. We are not asking you to abandon what you have spent years building.",
};

export const tiers = [
  { label: "Primary purpose", title: "Build the professional field", line: "Strengthen practitioners, institutions, knowledge, professional relationships and entrepreneurial ecosystems in your country." },
  { label: "Reciprocal value", title: "Grow professionally and commercially", line: "Create meaningful opportunities that strengthen you and the organisation you already lead." },
  { label: "One annual mechanism", title: "Convene your country's ecosystem", line: "Bring the local field together once a year, mobilise nominations and connect local conversations to the continent." },
];

export const buildAreas = [
  { title: "A stronger professional community", line: "A national community of practice through ASEB Circles.", more: "Many ecosystem builders know the entrepreneurs they support better than they know the other institutions working on the same challenges. You would help practitioners learn from one another, share experience and address common problems. The aim is not to replace existing networks, but to strengthen connections, reduce unnecessary duplication and create collaboration where it adds value." },
  { title: "Stronger relationships between institutions", line: "Map how governments, universities, investors and support organisations connect.", more: "You would help us understand how these relationships function in your country, where important connections are missing and where institutions could work together more effectively." },
  { title: "A stronger voice for your country", line: "Bring local knowledge into continental conversations.", more: "Through The Field, ASEB Voices, the African Ecosystem Building Playbook, State of the Field and The Village Brief, your country's experiences, achievements and challenges can reach the continent. Your country should not have to wait for an international publication to decide whether its ecosystem is worth talking about." },
  { title: "Better professional knowledge and practice", line: "Identify learning needs and share what works.", more: "Somewhere in another country, someone may already have met the challenge your institution is trying to solve. Country Partners help identify learning needs, develop relevant resources and explore collaborative research and capacity development, so builders spend less time solving the same problems in isolation." },
  { title: "A more inclusive ecosystem", line: "Notice who participates, who benefits and who is left out.", more: "Country Partners help us recognise entrepreneurs and builders who are often underrepresented because of geography, language, gender, disability, economic circumstances, age, sector or limited access to established networks." },
  { title: "Opportunities across borders", line: "Professional exchanges, research and partnerships beyond national boundaries.", more: "You would help identify cross border professional exchanges, research collaboration, institutional partnerships and market access initiatives, and help your local community discover opportunities that might otherwise stay out of reach." },
  { title: "A sustainable ASEB Society", line: "Help us think, not only implement.", more: "What professional services does your country need? What knowledge is missing? Which institutions could collaborate? What could generate sustainable income while strengthening the field? Your experience should shape the institution we are building together." },
];

export const benefits: { title: string; line: string; status: PartnerStatus; note: string }[] = [
  { title: "Extend your professional reach", line: "Connect with ecosystem builders, institutions and researchers across African countries.", status: "today", note: "Professional profiles, The Field and country pages are live. The wider network is still growing." },
  { title: "Build your professional visibility", line: "Publish insights and contribute to continental conversations, with your work properly credited.", status: "today", note: "ASEB Voices, The Field and Playbook contributions are open, with attribution as you choose." },
  { title: "Use shared digital infrastructure", line: "Country pages, profiles, The Field and Opportunities, so you do not start from scratch.", status: "today", note: "Facilitated Country Circles are still in development." },
  { title: "Strengthen the institution you already lead", line: "Professional resources, shared methods and peer learning that make your organisation stronger, not hidden behind ours.", status: "developing", note: "The Playbook and Lexicon are taking shape. Templates and shared methods are in development." },
  { title: "Develop new commercial opportunities", line: "Training, commissioned research, ecosystem mapping, advisory work and other funded assignments.", status: "funded", note: "Offered only where funded work exists, through separate written agreements." },
  { title: "Convene your country's ecosystem", line: "An annual national or regional gathering that can also become a sustainable local activity.", status: "proposed", note: "The hosting model below is proposed and needs institutional approval." },
  { title: "Help shape an African institution", line: "Take part in Country Partner consultations and challenge how we work.", status: "proposed", note: "Consultation arrangements will be agreed with the first Country Partners." },
];

export const money = {
  title: "You should not have to choose between strengthening your ecosystem and sustaining your livelihood.",
  paragraphs: [
    "There is something uncomfortable about asking people to build stronger entrepreneurial economies while expecting them to survive on goodwill. We cannot preach sustainability to ecosystem builders while offering them a partnership that makes their own work unsustainable.",
    "A Country Partner appointment is a voluntary institutional commitment. There is no fee to become a Country Partner, and the appointment does not create employment, a salary, a retainer or any guaranteed income.",
    "But voluntary service should not mean unlimited unpaid professional labour. Substantive funded work requires a separate written agreement on responsibilities, professional fees, expenses and deliverables before it begins. We cannot promise every Country Partner an income. We can commit to recognising legitimate economic opportunities, discussing them openly and developing them fairly.",
  ],
};

export const hosting = {
  title: "Convene your country's ecosystem, once a year.",
  intro: "Each Country Partner would coordinate one annual Country gathering, or join an approved Regional gathering with neighbouring Country Partners. Together they form the Road to ASEB, connecting national conversations to the continental Africa Startup Ecosystem Builders Summit & Awards.",
  facts: [
    ["Frequency", "One Country gathering, or one approved joint Regional gathering, each year."],
    ["Length", "One, two or three days, depending on local objectives, resources and commercial viability."],
    ["Size", "At least 70 relevant participants, with 100 or more recommended for a national gathering."],
    ["Timing", "Two to three months before the continental ASEB Summit & Awards."],
    ["Hosting fee", "A proposed annual hosting fee of US$2,000 to US$5,000, depending on the hosting package. It covers hosting rights and institutional services, not the Country Partner appointment."],
    ["Local revenue", "The host keeps locally generated event revenue, such as sponsorship, tickets and exhibitions, subject to expenses, taxes, refunds and contractual obligations. ASEB Society does not take a percentage of each sponsorship or ticket."],
    ["Representative", "The host covers agreed travel and accommodation for one authorised ASEB Society representative, whose institutional keynote is included in the package."],
    ["Event website", "A dedicated event website on asebs.com, built and maintained by ASEB Society once a specific event is formally approved. These websites do not exist yet."],
    ["Package", "Proposed to include approved branding, planning resources, sponsorship templates, relevant introductions, nomination resources and agreed continental promotion, confirmed in writing before each event."],
  ] as [string, string][],
  awards: "Country Partners help mobilise credible nominations for the continental ASEB Awards, including builders working outside established networks. Nomination, evaluation and judging stay independent of hosting arrangements, fees and sponsorship. No fee buys an appointment, recognition or influence over Awards decisions.",
  legacy: "Every gathering should leave something more valuable than photographs and attendance figures: lessons, relationships, opportunities and agreed actions that strengthen the local ecosystem and inform continental work. The gathering is one part of the work. The work continues all year.",
};

export const weAsk = [
  "Develop and coordinate a local professional community of practice.",
  "Build relevant institutional relationships.",
  "Coordinate an annual approved Country or Regional gathering.",
  "Support credible national and regional Awards nominations.",
  "Contribute knowledge, professional insight and country intelligence.",
  "Identify collaborative and funded opportunities.",
  "Promote inclusive participation.",
  "Support the Society's institutional development and financial sustainability.",
  "Uphold the ASEB Society Code of Practice.",
  "Take part in agreed planning, reporting and mutual value reviews.",
];

export const weCommit = [
  "Clarity about your mandate, in writing.",
  "Transparent commercial arrangements.",
  "Appropriate recognition and attribution of your contributions.",
  "Respect for your existing relationships and independence.",
  "The institutional support agreed in your partnership.",
  "Regular review of what ASEB Society has contributed to you, not only what you have contributed to it.",
];

export const whoWeWelcome = ["Entrepreneurship support organisations", "Innovation hubs", "Incubators and accelerators", "Universities and research institutions", "Professional associations", "Ecosystem networks", "Independent practitioners"];

export const appointmentSteps = [
  { title: "Express interest", line: "Tell us about your work, what you would contribute and what you need." },
  { title: "A first conversation", line: "We explore mutual alignment, your country's context and what could be built." },
  { title: "Mutual assessment", line: "References, conflicts of interest and due diligence, in both directions." },
  { title: "Written agreement", line: "A mandate, responsibilities, support, review and renewal, agreed before anything begins." },
  { title: "Appointment", line: "Often starting with an interim twelve month period and a first year plan." },
];

export const transparency = [
  "ASEB Society is a developing institution. We have an established history of continental convening and recognition, a growing professional platform and a clear purpose.",
  "We are still developing the operational resources, commercial partnerships and professional infrastructure needed to serve the field at scale. Some opportunities on this page are available on our platform today. Others depend on programme development, funding, institutional approval and the people building with us.",
  "We will not pretend that everything is already in place. What we offer is the chance to help build an institution that Africa's ecosystem builders can shape, strengthen and sustain together.",
];

export const faqs: { q: string; a: string }[] = [
  { q: "Do I have to leave my organisation or work under the ASEB Society brand?", a: "No. Country Partners keep their professional identity, institutional independence, existing relationships and their own work. The partnership should make your organisation stronger, not hide it." },
  { q: "Is a Country Partner paid?", a: "The appointment is voluntary and does not create employment, a salary or guaranteed income. Substantive funded assignments, where they exist, are agreed separately in writing with professional fees, expenses and deliverables before work begins." },
  { q: "Do I have to pay to become a Country Partner?", a: "No. There is no appointment fee. The proposed annual hosting fee applies only to the rights and institutional services for hosting an approved Country or Regional gathering, and is still subject to institutional approval." },
  { q: "Can neighbouring countries host one gathering together?", a: "Yes. Country Partners may propose a joint Regional gathering, sharing resources, relationships and commercial opportunities, subject to approval." },
  { q: "Who builds the event website?", a: "Under the proposed package, ASEB Society would build and maintain a dedicated website on asebs.com for each formally approved event. No country event websites exist yet, and none is built before an event is approved." },
  { q: "Does a Country Partner influence the Awards?", a: "No. Country Partners help mobilise credible nominations, but nomination review, evaluation and judging remain independent of hosting arrangements, fees and sponsorship." },
  { q: "Do I represent every institution in my country?", a: "No. A Country Partner coordinates the Society's work in a country under an agreed mandate. It does not speak for every ecosystem institution there, and it does not give exclusive control of the country." },
  { q: "How are Country Partners appointed?", a: "Through a conversation, a mutual assessment and a written agreement. An expression of interest does not confer an appointment or any authority to represent ASEB Society." },
  { q: "How long does an appointment last?", a: "The term, review points and renewal are set in each written agreement. Appointments often begin with an interim twelve month period." },
  { q: "What happens to the information I share?", a: "It is stored privately for Secretariat review, is not published and confers no role. You can ask us what we hold about you at any time." },
];
