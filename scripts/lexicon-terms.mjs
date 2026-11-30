// The 14 foundational Lexicon terms approved for drafting by the Founder & Chief Executive
// Officer on 30 November 2026. This file is the single source for the draft text. It is never
// imported by the website, so draft definitions cannot reach the browser before publication.
// Run `node scripts/lexicon-terms.mjs` to regenerate the seed block in migration 0014 and the
// review document docs/lexicon/FOUNDATIONAL_TERMS.md.
import { readFileSync, writeFileSync } from "node:fs";

const LEVELS_NOTE = "One of three overlapping levels of intervention: entrepreneurship development, ecosystem development and professional field development. They reinforce one another, and none replaces the others.";
const MEASURE_NOTE = "Activity, output, outcome, contribution and impact are kept distinct so that reports do not present delivery as change. Funders and evaluation frameworks use these words in slightly different ways, so a report should say which definition it uses.";
const OECD = { label: "OECD DAC, Glossary of Key Terms in Evaluation and Results Based Management (2002)", note: "For comparison. The working definition here is ASEB Society's own." };

export const terms = [
  { key: "ecosystem-building", term: "Ecosystem building", theme: "professional_identity", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "The deliberate and sustained work of improving the conditions and relationships through which entrepreneurs can start, survive and grow.",
    explanation: "Ecosystem building works on the surroundings of entrepreneurs rather than on any single business: the people, institutions, resources, rules and connections they depend on. Hubs, funders, universities, governments, investors, mentors and many others do it, often without the title.",
    example: "An illustrative example. A hub manager notices that founders in her city lose months finding legal help they can afford. She agrees a referral arrangement with two law firms and a university legal clinic, and checks a year later whether founders reach legal help faster. The workshop she ran is an activity. Lasting, faster access to legal help is the improvement in the ecosystem.",
    why: "Naming the work helps practitioners recognise it as a professional practice with its own methods and evidence, rather than as a series of events and programmes.",
    usage: "Convening, research, finance, policy and institutional development can all contribute to ecosystem building. Their relevance lies in the changes they enable beyond the activity itself. Some practitioners use enterprise development or local economic development for closely related work, and those uses are legitimate in their own contexts.",
    references: [{ label: "ASEB Society, Why We Exist", href: "/why-aseb" }, { label: "The ASEB Society Framework", href: "/framework" }],
    related: ["ecosystem-builder", "ecosystem-development", "activity", "outcome"], chapters: ["understanding-ecosystems"] },
  { key: "ecosystem-builder", term: "Ecosystem builder", theme: "professional_identity", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "A person whose professional work contributes to improving the conditions and relationships through which entrepreneurs can start, survive and grow.",
    explanation: "Ecosystem builders include mentors, coaches and angel investors, the teams of hubs, incubators and accelerators, funders and investment networks, policymakers, researchers, universities and infrastructure builders. Some hold the title. Most do not.",
    example: "A university technology transfer officer who helps researchers license their work to new companies, and a municipal official who simplifies business registration for informal traders, are both ecosystem builders, although neither may use the term.",
    why: "ASEB Society's professional constituency is defined by contribution, not by job title or employer, so practitioners keep their professional identity when they move between institutions.",
    usage: "Being an ecosystem builder is not a credential, a membership status or a form of recognition. No one needs ASEB Society's permission to describe their work this way, and the Society does not decide who may use the term.",
    references: [{ label: "ASEB Society, Why We Exist", href: "/why-aseb" }],
    related: ["ecosystem-building", "profession", "practice"], chapters: ["who-are-ecosystem-builders"] },
  { key: "practice", term: "Practice", theme: "professional_identity", source: "ASEB Society Framework (src/content/framework.ts)",
    definition: "The work itself: the methods, knowledge, competencies, judgement, evidence and tools used to improve entrepreneurial ecosystem conditions.",
    explanation: "The practice is what ecosystem builders do and how they do it. ASEB Society develops, curates and tests approaches with practitioners, respecting differences between African contexts.",
    example: "Two hubs in different countries compare how they choose which founders to support. Writing down what each learned, and testing the method in a third city, develops the practice.",
    why: "Shared, tested methods let practitioners build on each other's experience instead of relearning what the field already knows.",
    usage: "Practice concerns the work. Profession concerns the people doing it. A shared practice does not mean a single method: good practice in a rural cooperative and in a capital city accelerator can look very different.",
    references: [{ label: "The ASEB Society Framework", href: "/framework" }, { label: "Playbook chapter: Building a practice and advancing a profession", href: "/playbook/practice-and-profession" }],
    related: ["profession", "ecosystem-building", "community-of-practice"], chapters: ["practice-and-profession", "tools-and-methods"] },
  { key: "profession", term: "Profession", theme: "professional_identity", source: "ASEB Society Framework (src/content/framework.ts)",
    definition: "The people doing the work of ecosystem building, and their professional identity, recognition, development, ethical responsibilities, credibility, peer support and continuity.",
    explanation: "Advancing the profession means an ecosystem builder should not have to start from zero in professional identity every time a programme ends or an employer changes.",
    example: "A practitioner who moves from a hub to a development agency keeps a public professional profile, peer relationships and a record of contributions to the Playbook.",
    why: "Without professional continuity, experience and relationships leave the field when people change jobs.",
    usage: "ASEB Society seeks to advance ecosystem building as a recognised profession. It offers no accreditation, certification or professional designation today, and any future pathway would need consultation and institutional approval. Recognition through the ASEB Summit & Awards is not professional accreditation.",
    references: [{ label: "The ASEB Society Framework", href: "/framework" }, { label: "Forms of standing", href: "/what-we-build#pathway" }],
    related: ["practice", "ecosystem-builder"], chapters: ["practice-and-profession"] },
  { key: "entrepreneurship-development", term: "Entrepreneurship development", theme: "levels_of_intervention", source: "Founding proposition (src/content/proposition.ts)",
    definition: "Strengthening the capabilities, opportunities and sustainability of individual enterprises.",
    explanation: "Work with founders and their businesses directly, such as training, mentoring, finance and access to markets for particular enterprises.",
    example: "A six-month programme that helps twenty food processors improve their bookkeeping and reach new buyers.",
    why: "It is the level most visible to funders and the public, and the one the other two levels ultimately serve.",
    usage: LEVELS_NOTE,
    references: [{ label: "ASEB Society, Building the field behind the ecosystem", href: "/" }],
    related: ["ecosystem-development", "professional-field-development"], chapters: ["why-entrepreneurship-matters"] },
  { key: "ecosystem-development", term: "Ecosystem development", theme: "levels_of_intervention", source: "Founding proposition (src/content/proposition.ts)",
    definition: "Strengthening the relationships, institutions, resources and conditions that enable entrepreneurs to succeed.",
    explanation: "Work on the system around founders: how support institutions coordinate, whether finance fits local enterprises, and whether rules and infrastructure help or hinder.",
    example: "Several funders in one province agree a shared application process, so founders no longer complete five different forms for similar grants.",
    why: "Improvements at this level can benefit successive cohorts of founders, not one venture.",
    usage: LEVELS_NOTE,
    references: [{ label: "ASEB Society, Building the field behind the ecosystem", href: "/" }],
    related: ["entrepreneurship-development", "professional-field-development", "ecosystem-building"], chapters: ["understanding-ecosystems", "trust-and-coordination"] },
  { key: "professional-field-development", term: "Professional field development", theme: "levels_of_intervention", source: "Founding proposition (src/content/proposition.ts)",
    definition: "Strengthening the professional knowledge, competencies, identity, continuity, ethical principles and collective infrastructure of the people responsible for ecosystem development.",
    explanation: "Work on the field of ecosystem building itself, so that the people doing ecosystem development are better equipped, connected and sustained.",
    example: "Practitioners from several countries document how they hand over relationships when a programme ends, and publish the method in the Playbook for others to use.",
    why: "This is ASEB Society's distinctive focus. When people leave or programmes end, a stronger professional field keeps the knowledge.",
    usage: `${LEVELS_NOTE} ASEB Society does not claim to be the only institution working at this level.`,
    references: [{ label: "ASEB Society, Building the field behind the ecosystem", href: "/" }],
    related: ["entrepreneurship-development", "ecosystem-development", "profession"], chapters: ["practice-and-profession", "sustainability-and-wellbeing"] },
  { key: "community-of-practice", term: "Community of practice", theme: "collective_learning", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "People who share a professional concern and improve their methods through sustained learning and interaction.",
    explanation: "A community of practice is defined by a shared concern and regular learning together, not by membership of an organisation.",
    example: "Hub managers from Portuguese-speaking countries meet each month to work on a shared problem, such as keeping mentors engaged, and record what they try and what happens.",
    why: "Many practical problems have already been solved somewhere on the continent. Communities of practice help that knowledge travel.",
    usage: "ASEB Circles are intended to be facilitated communities of practice, and facilitated Circles are in development. Saving a Circle preference on this platform is an expression of interest, not membership of a community of practice.",
    references: [{ label: "ASEB Circles", href: "/communities" }, { label: "Etienne Wenger, Communities of Practice: Learning, Meaning, and Identity (Cambridge University Press, 1998)", note: "For comparison. The working definition here is ASEB Society's own." }],
    related: ["practice", "profession"], chapters: ["it-takes-a-village", "trust-and-coordination"] },
  { key: "activity", term: "Activity", theme: "measurement_and_accountability", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "Something an organisation or practitioner does.",
    explanation: "Activities are the actions taken, such as running a workshop, organising a conference, publishing a report or signing a partnership.",
    example: "Hosting a two-day investment readiness bootcamp for 30 founders.",
    why: "Activities are easy to count, so they are often reported as if they were results. Naming them clearly keeps them separate from what they achieve.",
    usage: `The activity is not the outcome. An activity can be valuable, and its value lies in the changes it helps create. ${MEASURE_NOTE}`,
    references: [{ label: "ASEB Society, Not every activity builds an ecosystem", href: "/why-aseb" }, OECD],
    related: ["output", "outcome"], chapters: ["measuring-development"] },
  { key: "output", term: "Output", theme: "measurement_and_accountability", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "The immediate product of an activity.",
    explanation: "Outputs are what an activity directly produces, such as people trained, reports published or introductions made.",
    example: "From the bootcamp, 30 founders completed it and 25 produced an investor pitch.",
    why: "Outputs show that work was delivered. They do not yet show that anything changed.",
    usage: `Outputs are usually within the direct control of whoever delivers the activity. Outcomes usually are not. ${MEASURE_NOTE}`,
    references: [OECD],
    related: ["activity", "outcome"], chapters: ["measuring-development"] },
  { key: "outcome", term: "Outcome", theme: "measurement_and_accountability", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "A meaningful change resulting from an intervention.",
    explanation: "Outcomes are changes in behaviour, capability, relationships or conditions that follow from the work.",
    example: "Six months after the bootcamp, eight of the founders have held investor meetings they could not previously secure.",
    why: "Outcomes are what founders, funders and practitioners usually care about, and they need evidence, not assumption.",
    usage: `An outcome usually has many causes. Claiming it as the result of one intervention needs care, which is why contribution is a separate term. ${MEASURE_NOTE}`,
    references: [OECD],
    related: ["output", "contribution", "impact"], chapters: ["measuring-development"] },
  { key: "contribution", term: "Contribution", theme: "measurement_and_accountability", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "The role an intervention played in producing a change.",
    explanation: "Contribution asks how far, and in what way, a piece of work helped bring about an outcome alongside other factors.",
    example: "The founders' investor meetings followed the bootcamp, but also a regional investor fair and a new credit guarantee. A contribution statement explains the part the bootcamp plausibly played.",
    why: "Entrepreneurship outcomes rarely have a single cause. Honest contribution claims protect the credibility of the practitioner and the field.",
    usage: `ASEB Society distinguishes contribution from attribution, the claim that one intervention alone caused a change. ${MEASURE_NOTE}`,
    references: [{ label: "John Mayne, Contribution analysis: An approach to exploring cause and effect, ILAC Brief 16 (2008)", note: "For comparison. The working definition here is ASEB Society's own." }, OECD],
    related: ["outcome", "impact"], chapters: ["measuring-development"] },
  { key: "impact", term: "Impact", theme: "measurement_and_accountability", source: "Founder & Chief Executive Officer, 30 November 2026",
    definition: "Broader and more enduring change supported by appropriate evidence.",
    explanation: "Impact describes deeper and longer lasting change, for example in an ecosystem's conditions or in livelihoods, that can be shown with evidence.",
    example: "Over several years, the share of founders in a region who can reach early stage finance rises, and studies link part of that change to coordinated support.",
    why: "Impact claims carry weight with funders and policymakers, so they must rest on evidence rather than activity counts or reach.",
    usage: `ASEB Society does not report measured impact until evidence exists. Impact is often confused with outcome or with how many people were reached. ${MEASURE_NOTE}`,
    references: [OECD],
    related: ["outcome", "contribution"], chapters: ["measuring-development"] },
  { key: "additionality", term: "Additionality", theme: "institutional_effectiveness", source: "Proposed working definition for editorial review, drawing on Why We Exist (src/content/proposition.ts)",
    definition: "The value an intervention adds beyond what would have happened without it, and beyond what others already provide.",
    explanation: "Additionality asks whether a new programme or service fills a real gap or repeats existing work.",
    example: "Before launching a mentoring scheme, a hub finds that a university already runs one for the same founders. It refers founders to that scheme and puts its own effort into a gap the university does not cover.",
    why: "Resources for ecosystem building are scarce. Additionality keeps institutions, ASEB Society included, from expanding for their own sake.",
    usage: "Before starting a new programme or service, ASEB Society asks who is already doing this work, what important need remains unmet, whether it can contribute meaningful additional value, and whether collaboration, curation or referral would serve the field better. In public finance and evaluation, additionality also has more technical meanings, so say which sense is used.",
    references: [{ label: "ASEB Society, Additionality before expansion", href: "/why-aseb" }],
    related: ["contribution", "outcome"], chapters: [] },
];

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const themeLabel = { professional_identity: "Professional identity", levels_of_intervention: "Levels of intervention", collective_learning: "Collective learning", measurement_and_accountability: "Measurement and accountability", institutional_effectiveness: "Institutional effectiveness" };

function seedSql() {
  const lines = ["-- Generated by scripts/lexicon-terms.mjs. Do not edit by hand."];
  terms.forEach((t, i) => {
    lines.push(`INSERT INTO public.lexicon_concepts (key, theme, position) VALUES (${q(t.key)}, ${q(t.theme)}, ${i + 1});`);
    lines.push(`INSERT INTO public.lexicon_terms (concept_id, language, slug, term, status) SELECT id, 'en', ${q(t.key)}, ${q(t.term)}, 'draft' FROM public.lexicon_concepts WHERE key = ${q(t.key)};`);
    lines.push(`INSERT INTO public.lexicon_term_versions (term_id, version, state, definition, explanation, example, why_it_matters, usage_note, references_list, related_concepts, change_note, editorial_note) SELECT id, 1, 'ready', ${q(t.definition)}, ${q(t.explanation)}, ${q(t.example)}, ${q(t.why)}, ${q(t.usage)}, ${q(JSON.stringify(t.references))}::jsonb, ARRAY[${t.related.map(q).join(", ")}]::text[], 'First working reference.', ${q(`Proposed for review. Source: ${t.source}.`)} FROM public.lexicon_terms WHERE slug = ${q(t.key)};`);
    for (const ch of t.chapters) lines.push(`INSERT INTO public.lexicon_term_chapters (term_id, chapter_id) SELECT t.id, c.id FROM public.lexicon_terms t, public.playbook_chapters c WHERE t.slug = ${q(t.key)} AND c.slug = ${q(ch)};`);
  });
  return lines.join("\n");
}

function reviewDoc() {
  const out = ["# The 14 foundational Lexicon terms: proposed working references for review", "",
    "Status: **draft, not published.** Prepared for the Founder & Chief Executive Officer on 30 November 2026. These are evolving professional working references, not universally agreed definitions, accredited standards or compulsory requirements, and they do not claim continental consensus. Contextual variations are legitimate and are noted where known.", "",
    "Each term is seeded in migration 0014 as a draft with version 1 marked ready. Nothing is public until an editor publishes the version and changes the term's status in `/editorial`.", "",
    "References marked \"for comparison\" are well-known publications listed so readers can compare usage. They should be checked against the original publications before publication. Internal references point to existing pages on the platform.", ""];
  let theme = "";
  for (const t of terms) {
    if (t.theme !== theme) { theme = t.theme; out.push(`## ${themeLabel[theme]}`, ""); }
    out.push(`### ${t.term}`, "", `**Working definition.** ${t.definition}`, "", `**In plain language.** ${t.explanation}`, "", `**Practical example.** ${t.example}`, "", `**Why it matters.** ${t.why}`, "", `**Context and usage.** ${t.usage}`, "",
      `**Related terms.** ${t.related.map((r) => terms.find((x) => x.key === r)?.term ?? r).join(", ")}`, "", `**Related Playbook chapters.** ${t.chapters.length ? t.chapters.join(", ") : "None yet"}`, "",
      `**References.** ${t.references.map((r) => r.href ? `${r.label} (${r.href})` : `${r.label}${r.note ? `. ${r.note}` : ""}`).join("; ")}`, "", `**Source of the wording.** ${t.source}.`, "");
  }
  out.push("## Proposed open licence (for institutional approval, not applied)", "",
    "Proposed: ASEB Society's own Lexicon text would be published under the Creative Commons Attribution 4.0 International licence (CC BY 4.0), so others can reuse and adapt it with credit to ASEB Society and the named contributors. The licence would not cover third-party material quoted or cited in references, whose rights stay with their owners, or contributions made before the Contributor Terms are approved. No licence is applied until the Board or the Founder & Chief Executive Officer approves it.", "");
  return out.join("\n");
}

if (process.argv[1] && process.argv[1].endsWith("lexicon-terms.mjs")) {
  const mig = "drizzle/migrations/0014_playbook_lexicon.sql";
  const sql = readFileSync(mig, "utf8");
  const start = sql.indexOf("-- @seed-start"), end = sql.indexOf("-- @seed-end");
  writeFileSync(mig, `${sql.slice(0, start)}-- @seed-start\n${seedSql()}\n${sql.slice(end)}`);
  writeFileSync("docs/lexicon/FOUNDATIONAL_TERMS.md", reviewDoc());
  console.log(`Seeded ${terms.length} terms.`);
}
