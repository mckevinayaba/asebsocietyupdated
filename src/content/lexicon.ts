// The Lexicon inside the African Ecosystem Building Playbook: names and structure only.
// Definitions live in the database and reach the browser only once published, through the public
// projections in migration 0014. Draft text is never bundled with the website.
// Keep the slugs in step with scripts/lexicon-terms.mjs (a test checks this).

export const lexiconThemes = [
  { key: "professional_identity", label: "Professional identity" },
  { key: "levels_of_intervention", label: "Levels of intervention" },
  { key: "collective_learning", label: "Collective learning" },
  { key: "measurement_and_accountability", label: "Measurement and accountability" },
  { key: "institutional_effectiveness", label: "Institutional effectiveness" },
] as const;

export const foundationalSlugs = [
  "ecosystem-building", "ecosystem-builder", "practice", "profession",
  "entrepreneurship-development", "ecosystem-development", "professional-field-development",
  "community-of-practice",
  "activity", "output", "outcome", "contribution", "impact",
  "additionality",
] as const;

export const lexiconLanguages = [{ key: "en", label: "English" }, { key: "fr", label: "Français" }, { key: "pt", label: "Português" }] as const;

export const lexiconStatusLabel: Record<string, string> = {
  working_reference: "Working reference",
  under_review: "Under review",
  retired: "Retired",
  draft: "Draft",
};

// Shown wherever Lexicon definitions appear.
export const lexiconStanding =
  "These are evolving professional working references, refined with practitioners. They are not universally agreed definitions, accredited standards or compulsory professional requirements, and they do not claim continental consensus. Contextual variations are legitimate.";
