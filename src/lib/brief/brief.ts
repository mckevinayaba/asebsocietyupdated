// The Village Brief: consent wording, validation and the subscription steps. No network access
// here, so every rule can be tested on its own. The server wires the real database and beehiiv in
// src/lib/brief.functions.ts and src/lib/brief/beehiiv.server.ts.
import { z } from "zod";

// PROPOSED wording, awaiting approval with the Privacy Notice. Changing the wording means a new
// version, so every consent record shows exactly what the person agreed to.
export const BRIEF_CONSENT_VERSION = "draft-2026-12";
export const briefConsentText =
  "I would like to receive The Village Brief from ASEB Society by email, about every two weeks. I understand that my email address is shared with beehiiv, the service that sends the Brief, that I will be asked to confirm by email, and that I can unsubscribe at any time from any issue.";

export const briefDescription = {
  title: "The Village Brief",
  cadence: "Every two weeks",
  line: "Notes from Africa's ecosystem building field, sent every two weeks.",
};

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
  createSubscription: (email: string, source: string) => Promise<{ ok: true; reference: string | null } | { ok: false }>;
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
  const sent = await deps.createSubscription(input.email, input.source);
  await deps.recordResult(recorded.id, sent.ok ? "sent" : "failed", sent.ok ? sent.reference : null);
  return sent.ok ? { state: "subscribed" } : { state: "failed" };
}

// Splits a pasted list from beehiiv's export into addresses for the monthly withdrawal check.
export function parseAddressList(text: string): string[] {
  const found = text.toLowerCase().match(/[^\s,;"'<>]+@[^\s,;"'<>]+\.[^\s,;"'<>]+/g) ?? [];
  return [...new Set(found)].slice(0, 20000);
}
