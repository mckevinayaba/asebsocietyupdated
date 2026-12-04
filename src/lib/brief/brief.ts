// The Village Brief: consent wording, validation and the subscription steps. No network access
// here, so every rule can be tested on its own. The server wires the real database and Amazon SES in
// src/lib/brief.functions.ts and src/lib/brief/ses.server.ts.
import { z } from "zod";

// Approved with Privacy Notice 1.1 on 3 December 2026. Changing the wording means a new version,
// so every consent record shows exactly what the person agreed to.
export const BRIEF_CONSENT_VERSION = "1.1";
export const briefConsentText =
  "Every village grows stronger when knowledge travels. By subscribing, I agree to receive The Village Brief and accept the Privacy Notice.";

export const briefDescription = {
  title: "The Village Brief",
  publisher: "ASEB Society",
  cadence: "Every week",
  line: "A weekly letter for the people building the conditions for African entrepreneurship.",
  signature: "It Takes a Village.",
  intro: [
    "Each week, The Village Brief brings together what practitioners are discussing in The Field, new ASEB Voices stories, emerging ideas from the Playbook, and the evidence and opportunities the field should know about.",
    "The Brief is separate from membership and separate from your ASEB Society account. No one is added automatically. You choose to subscribe, confirm by email, and can leave at any time.",
  ],
};

// The subscription card on /newsletter.
export const briefCard = {
  eyebrow: "Join the Village",
  headline: "Get The Village Brief every week",
  line: "Ideas, opportunities, stories and practical insight for the people building entrepreneurial ecosystems across Africa.",
  benefits: ["Weekly insight from the field", "Opportunities worth knowing", "Stories, ideas and evidence that matter"],
  consent: "Every village grows stronger when knowledge travels. By subscribing, I agree to receive The Village Brief and accept the",
  footer: "Free to receive. Unsubscribe at any time.",
};

// How readers subscribe. The Founder chooses the mode in /editorial (migration 0016).
//   embedded, hosted  beehiiv holds the list and sends the Brief.
//   native            the Society's own form and list. Since migration 0019 the Society sends the
//                     confirmation email and every issue itself, through its Amazon SES account.
export const briefModes = ["closed", "embedded", "hosted", "native"] as const;
export const briefOpenModes = ["embedded", "hosted", "native"] as const;
export const briefModeSelectionSchema = z.object({ mode: z.enum(briefOpenModes) });
export type BriefMode = (typeof briefModes)[number];
export const toBriefMode = (value: unknown): BriefMode => (briefModes as readonly unknown[]).includes(value) ? (value as BriefMode) : "closed";

// Public configuration for the embedded and hosted modes. None of it is secret, and none of it
// needs the beehiiv API key.
export const briefChannels = {
  // The official beehiiv embedded form created for The Village Brief.
  embedFormId: "77d6b63b-591b-47a3-8b8d-637031742840",
  embedLoaderSrc: "https://subscribe-forms.beehiiv.com/v3/loader.js",
  // beehiiv's advanced attribution script. OFF until the privacy and tracking review approves it.
  // Turning it on is a code change reviewed in a pull request, never a setting.
  attributionEnabled: false,
  attributionSrc: "https://subscribe-forms.beehiiv.com/attribution.js",
  // beehiiv's hosted subscribe page, for hosted mode and as the fallback if the embed fails.
  // Set when the Founder supplies the address. Until then hosted mode shows nothing to readers.
  hostedUrl: null as string | null,
  // The approved Privacy Notice. No subscription form is shown until this is set.
  privacyNoticePath: "/newsletter/privacy" as string | null,
  // Privacy Notice 1.1, approved by the Founder on 3 December 2026, describes both beehiiv and
  // the Society's own sending through Amazon SES. Changing this approval remains a reviewed code
  // change, never a database setting.
  nativeNoticeApproved: true,
};

// The consent wording customised in beehiiv for the embedded form. beehiiv shows it and keeps the
// evidence. It is recorded here so the Society knows exactly what readers agree to.
export const embeddedConsentText =
  "Every village grows stronger when knowledge travels. By ticking this box, I agree to receive The Village Brief from ASEB Society every week, bringing me stories, ideas, opportunities and clearly identified sponsored content. I can unsubscribe whenever I choose.";

export type BriefChannel =
  | { kind: "closed" }
  | { kind: "embedded"; formId: string; loaderSrc: string; attributionSrc: string | null; fallbackUrl: string | null }
  | { kind: "hosted"; url: string }
  | { kind: "native" };

// What the newsletter page offers in each mode. Anything not ready reads as closed, so a reader
// never meets a form without an accessible Privacy Notice.
export function briefChannel(mode: BriefMode, config: typeof briefChannels = briefChannels): BriefChannel {
  if (mode === "closed" || !config.privacyNoticePath) return { kind: "closed" };
  if (mode === "embedded") return { kind: "embedded", formId: config.embedFormId, loaderSrc: config.embedLoaderSrc, attributionSrc: config.attributionEnabled ? config.attributionSrc : null, fallbackUrl: config.hostedUrl };
  if (mode === "hosted") return config.hostedUrl ? { kind: "hosted", url: config.hostedUrl } : { kind: "closed" };
  return config.nativeNoticeApproved ? { kind: "native" } : { kind: "closed" };
}

// Pages that may carry the form. Anything else is recorded as the newsletter page.
const sourcePattern = /^\/(newsletter|the-field|voices|playbook)(\/[A-Za-z0-9_-]{1,120}){0,2}$/;

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  consent: z.literal(true, { errorMap: () => ({ message: "Please confirm you would like to receive the Brief." }) }),
  source: z.string().max(200).transform((s) => (sourcePattern.test(s) ? s : "/newsletter")),
  // A field people never see. Automated sign-ups tend to fill it in.
  website: z.string().max(200).optional().default(""),
});
export type SubscribeInput = z.input<typeof subscribeSchema>;

// What beehiiv receives: the address and where it came from, nothing else. Double opt in is on,
// so beehiiv asks the person to confirm before anything is sent.
export function beehiivSubscriptionBody(email: string, source: string) {
  return {
    email,
    reactivate_existing: false,
    send_welcome_email: false,
    double_opt_in_override: "on" as const,
    utm_source: "asebsociety.org",
    utm_medium: "website",
    referring_site: `https://asebsociety.org${source}`,
  };
}

export type SubscribeOutcome =
  | { state: "subscribed" }
  | { state: "closed" }
  | { state: "unavailable" }
  | { state: "limited"; message: string }
  | { state: "failed" };

export type SubscribeDeps = {
  gateOpen: () => Promise<boolean>;
  providerConfigured: () => boolean;
  recordConsent: (email: string, version: string, source: string) => Promise<{ id: string } | { closed: true } | { limited: string }>;
  // In native mode this sends the confirmation email for the consent record just created.
  createSubscription: (email: string, source: string, consentId: string) => Promise<{ ok: true; reference: string | null } | { ok: false }>;
  recordResult: (id: string, status: "sent" | "failed", reference: string | null) => Promise<void>;
};

// The order matters. Nothing is stored while the gate is closed or while beehiiv is not set up,
// and nothing reaches beehiiv unless the consent was recorded first.
export async function runSubscription(input: z.output<typeof subscribeSchema>, deps: SubscribeDeps): Promise<SubscribeOutcome> {
  // Looks like an automated sign-up. Answer as if it worked, and store nothing.
  if (input.website) return { state: "subscribed" };
  if (!(await deps.gateOpen())) return { state: "closed" };
  if (!deps.providerConfigured()) return { state: "unavailable" };
  const recorded = await deps.recordConsent(input.email, BRIEF_CONSENT_VERSION, input.source);
  if ("closed" in recorded) return { state: "closed" };
  if ("limited" in recorded) return { state: "limited", message: recorded.limited };
  const sent = await deps.createSubscription(input.email, input.source, recorded.id);
  await deps.recordResult(recorded.id, sent.ok ? "sent" : "failed", sent.ok ? sent.reference : null);
  return sent.ok ? { state: "subscribed" } : { state: "failed" };
}

// Splits a pasted list from beehiiv's export into addresses for the monthly withdrawal check.
export function parseAddressList(text: string): string[] {
  const found = text.toLowerCase().match(/[^\s,;"'<>]+@[^\s,;"'<>]+\.[^\s,;"'<>]+/g) ?? [];
  return [...new Set(found)].slice(0, 20000);
}
