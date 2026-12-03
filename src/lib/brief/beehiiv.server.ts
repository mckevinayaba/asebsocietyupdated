// beehiiv's create subscription endpoint. Server only (".server.ts"): the API key is read from the
// server environment and never reaches a browser. Only the email address and the page it came from
// are sent, never account, profile or membership data.
//
// Secrets (set by the project owner, never shared in chat):
//   BEEHIIV_API_KEY          an API key from beehiiv's settings
//   BEEHIIV_PUBLICATION_ID   the publication's ID, which starts with "pub_"
import { beehiivSubscriptionBody } from "./brief";

const API = "https://api.beehiiv.com/v2";

export function beehiivConfigured(): boolean {
  return Boolean(process.env["BEEHIIV_API_KEY"]) && /^pub_[A-Za-z0-9-]+$/.test(process.env["BEEHIIV_PUBLICATION_ID"] ?? "");
}

export async function createBeehiivSubscription(email: string, source: string): Promise<{ ok: true; reference: string | null } | { ok: false }> {
  const key = process.env["BEEHIIV_API_KEY"];
  const publication = process.env["BEEHIIV_PUBLICATION_ID"];
  if (!key || !publication || !beehiivConfigured()) return { ok: false };
  try {
    const response = await fetch(`${API}/publications/${publication}/subscriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(beehiivSubscriptionBody(email, source)),
      signal: AbortSignal.timeout(10_000),
      redirect: "manual",
    });
    if (!response.ok) return { ok: false };
    const json = (await response.json().catch(() => ({}))) as { data?: { id?: unknown } };
    return { ok: true, reference: typeof json.data?.id === "string" ? json.data.id.slice(0, 120) : null };
  } catch {
    return { ok: false };
  }
}
