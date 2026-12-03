// The Village Brief on the server (migrations 0015, 0016 and 0019). The browser never talks to
// Amazon SES, beehiiv or the consent record directly: subscribing goes through subscribeToBrief,
// links are checked here before the database is asked, and the Secretariat's tools run with the
// signed-in person's own token, so the database checks every role.
import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isMissingBackend } from "@/lib/community";
import { briefChannels, briefModes, parseAddressList, runSubscription, subscribeSchema, toBriefMode, type BriefMode, type SubscribeOutcome } from "@/lib/brief/brief";
import { briefSender, confirmationEmail, issueEmail, unsubscribeHeaders, type IssueContent, type IssueEmailEdition } from "@/lib/brief/email";
import { linkToken, verifyLinkToken } from "@/lib/brief/sigv4";
import { siteOrigin } from "@/lib/seo";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const untyped = (client: unknown) => client as SupabaseClient<any>;
type DbError = { code?: string; message?: string } | null;
const permissionMessage = (error: DbError, fallback: string) =>
  error?.code === "42501" && error.message && !/row-level security|permission denied/i.test(error.message) ? error.message : fallback;

const confirmUrl = async (secret: string, id: string) => `${siteOrigin}/newsletter/confirm?id=${id}&t=${await linkToken(secret, "confirm", id)}`;
const unsubscribeUrl = async (secret: string, id: string) => `${siteOrigin}/newsletter/unsubscribe?id=${id}&t=${await linkToken(secret, "unsubscribe", id)}`;
const oneClickUrl = async (secret: string, id: string) => `${siteOrigin}/api/brief/unsubscribe?id=${id}&t=${await linkToken(secret, "unsubscribe", id)}`;

// Public. Anyone may subscribe once the Founder has opened the gate. Nobody else is ever subscribed.
export const subscribeToBrief = createServerFn({ method: "POST" })
  .inputValidator((input) => subscribeSchema.parse(input))
  .handler(async ({ data }): Promise<SubscribeOutcome> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ses = await import("@/lib/brief/ses.server");
    const admin = untyped(supabaseAdmin);
    return runSubscription(data, {
      gateOpen: async () => {
        const r = await admin.rpc("village_brief_open");
        return !r.error && r.data === true;
      },
      // Refused until the Amazon SES keys are set and the Privacy Notice that describes them is approved.
      providerConfigured: () => ses.sesConfigured() && briefChannels.nativeNoticeApproved,
      recordConsent: async (email, version, source) => {
        const r = await admin.rpc("village_brief_record_consent", { p_email: email, p_consent_version: version, p_source: source });
        if (r.error?.code === "54000") return { limited: r.error.message };
        if (r.error || typeof r.data !== "string") return { closed: true };
        return { id: r.data };
      },
      // The confirmation email. Nothing else is sent until the reader confirms.
      createSubscription: async (email, _source, consentId) => {
        const message = confirmationEmail(await confirmUrl(ses.linkSecret(), consentId));
        const sent = await ses.sendEmail({ to: email, ...message });
        return sent.ok ? { ok: true, reference: sent.messageId } : { ok: false };
      },
      recordResult: async (id, status, reference) => {
        await admin.rpc("village_brief_record_result", { p_id: id, p_status: status, p_reference: reference });
      },
    });
  });

export type BriefWorkspace =
  | { state: "not_provisioned" }
  | { state: "forbidden" }
  | {
      state: "ready";
      open: boolean;
      mode: BriefMode;
      isGateOwner: boolean;
      providerConfigured: boolean;
      pending: number;
      failed: number;
      counts: { active: number; awaitingConfirmation: number; withdrawn: number; suppressed: number } | null;
      postalAddressSet: boolean;
      issues: { id: string; title: string; slug: string; draft: boolean; publishedAt: string | null; send: { recipients: number; startedAt: string; completedAt: string | null; id: string } | null }[];
      checks: { checked_at: string; addresses_compared: number; withdrawals_recorded: number }[];
    };

// For Secretariat administrators. Operational counts only, never a list of addresses.
export const getBriefWorkspace = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BriefWorkspace> => {
    const client = untyped(context.supabase);
    const admin = await client.rpc("is_secretariat_admin");
    if (isMissingBackend(admin.error)) return { state: "not_provisioned" };
    if (admin.error || admin.data !== true) return { state: "forbidden" };
    const [open, owner, pending, failed, checks] = await Promise.all([
      client.rpc("village_brief_mode"),
      client.rpc("is_village_brief_gate_owner"),
      client.from("newsletter_consents").select("id", { count: "exact", head: true }).eq("provider_status", "pending"),
      client.from("newsletter_consents").select("id", { count: "exact", head: true }).eq("provider_status", "failed"),
      client.from("village_brief_checks").select("checked_at, addresses_compared, withdrawals_recorded").order("checked_at", { ascending: false }).limit(12),
    ]);
    if (isMissingBackend(checks.error)) return { state: "not_provisioned" };
    // Before migration 0016 the mode function does not exist. The 0015 gate then means native.
    let mode: BriefMode = toBriefMode(open.data);
    if (open.error) {
      const legacy = await client.rpc("village_brief_open");
      if (isMissingBackend(legacy.error)) return { state: "not_provisioned" };
      mode = legacy.data === true ? "native" : "closed";
    }
    const { sesConfigured } = await import("@/lib/brief/ses.server");
    // Counts and sends need migration 0019. Before it, the workspace shows neither.
    const [counts, issues, sends] = await Promise.all([
      client.rpc("village_brief_counts"),
      client.from("content_items").select("id, title, slug, status, published_at").eq("kind", "brief_issue").in("status", ["published", "draft"]).order("published_at", { ascending: false }).limit(12),
      client.from("village_brief_sends").select("id, issue_id, recipients, started_at, completed_at"),
    ]);
    const c = Array.isArray(counts.data) ? (counts.data[0] as { active: number; awaiting_confirmation: number; withdrawn: number; suppressed: number } | undefined) : undefined;
    const sendRows = (sends.error ? [] : (sends.data ?? [])) as { id: string; issue_id: string; recipients: number; started_at: string; completed_at: string | null }[];
    return {
      state: "ready",
      open: mode !== "closed",
      mode,
      isGateOwner: owner.data === true,
      providerConfigured: sesConfigured(),
      pending: pending.count ?? 0,
      failed: failed.count ?? 0,
      counts: c ? { active: c.active, awaitingConfirmation: c.awaiting_confirmation, withdrawn: c.withdrawn, suppressed: c.suppressed } : null,
      postalAddressSet: Boolean(briefSender.postalAddress),
      issues: sends.error ? [] : ((issues.data ?? []) as { id: string; title: string; slug: string; status: string; published_at: string | null }[]).map((i) => {
        const send = sendRows.find((r) => r.issue_id === i.id);
        return { id: i.id, title: i.title, slug: i.slug, draft: i.status === "draft", publishedAt: i.published_at, send: send ? { id: send.id, recipients: send.recipients, startedAt: send.started_at, completedAt: send.completed_at } : null };
      }),
      checks: (checks.data ?? []) as { checked_at: string; addresses_compared: number; withdrawals_recorded: number }[],
    };
  });

// Opening is refused by the database for anyone but the designated gate owner.
export const setBriefGate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ open: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const r = await untyped(context.supabase).rpc("village_brief_set_gate", { p_open: data.open });
    if (r.error) throw new Error(permissionMessage(r.error, "Only Secretariat administrators can change this setting."));
    return { value: r.data as string };
  });

// The monthly withdrawal check: addresses pasted from beehiiv's list of unsubscribes.
export const recordBriefWithdrawals = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ list: z.string().max(2_000_000) }).parse(input))
  .handler(async ({ data, context }) => {
    const addresses = parseAddressList(data.list);
    const r = await untyped(context.supabase).rpc("village_brief_record_withdrawals", { p_emails: addresses });
    if (r.error) throw new Error(permissionMessage(r.error, "The withdrawal check could not be recorded."));
    return { compared: addresses.length, recorded: r.data as number };
  });

// Choosing how readers subscribe. Any mode but closed is refused by the database for anyone but
// the designated gate owner. Needs migration 0016.
export const setBriefMode = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ mode: z.enum(briefModes) }).parse(input))
  .handler(async ({ data, context }) => {
    const r = await untyped(context.supabase).rpc("village_brief_set_mode", { p_mode: data.mode });
    if (r.error) throw new Error(isMissingBackend(r.error) ? "Choosing a mode needs migration 0016 to be applied." : permissionMessage(r.error, "Only Secretariat administrators can change this setting."));
    return { mode: toBriefMode(r.data) };
  });

// Confirming and unsubscribing, from the signed links in the emails. The link is checked here
// first, so the database is only asked about a record the link was made for.
const linkSchema = z.object({ id: z.string().regex(/^[0-9a-f-]{36}$/), t: z.string().min(10).max(100) });

export const confirmBriefSubscription = createServerFn({ method: "POST" })
  .inputValidator((input) => linkSchema.parse(input))
  .handler(async ({ data }): Promise<{ state: "confirmed" | "invalid" }> => {
    const { linkSecret } = await import("@/lib/brief/ses.server");
    if (!(await verifyLinkToken(linkSecret(), "confirm", data.id, data.t))) return { state: "invalid" };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const r = await untyped(supabaseAdmin).rpc("village_brief_confirm", { p_id: data.id });
    return { state: !r.error && r.data === true ? "confirmed" : "invalid" };
  });

export const unsubscribeFromBrief = createServerFn({ method: "POST" })
  .inputValidator((input) => linkSchema.parse(input))
  .handler(async ({ data }): Promise<{ state: "unsubscribed" | "invalid" }> => {
    const { linkSecret } = await import("@/lib/brief/ses.server");
    if (!(await verifyLinkToken(linkSecret(), "unsubscribe", data.id, data.t))) return { state: "invalid" };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const r = await untyped(supabaseAdmin).rpc("village_brief_unsubscribe", { p_id: data.id });
    return { state: !r.error && r.data === true ? "unsubscribed" : "invalid" };
  });

// Sending an issue. Only Secretariat administrators, checked by the database with their own token.
// Tests may use a draft the editor can read. Real sends need a published issue, which the
// database also enforces.
async function loadIssue(client: SupabaseClient, id: string, allowDraft = false): Promise<IssueContent | null> {
  const r = await untyped(client).from("content_items").select("title, summary, body, slug, details").eq("id", id).eq("kind", "brief_issue").in("status", allowDraft ? ["published", "draft"] : ["published"]).maybeSingle();
  if (!r.data) return null;
  const row = r.data as IssueContent & { details?: { email?: IssueEmailEdition } | null };
  return { title: row.title, summary: row.summary, body: row.body, slug: row.slug, email: row.details?.email ?? null };
}

function sendingReady(ses: { sesConfigured: () => boolean }): string | null {
  if (!ses.sesConfigured()) return "Sending is not set up yet. The Amazon SES keys and link secret must be added to Lovable Cloud.";
  if (!briefSender.postalAddress) return "Add the Society's postal address to briefSender before sending an issue.";
  return null;
}

// A test copy, marked as a test, to the signed-in administrator's own address or to one address
// the administrator types in and authorises. It never touches the subscriber list.
export const sendBriefTest = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ issueId: z.string().uuid(), to: z.string().trim().toLowerCase().email().max(254).optional() }).parse(input))
  .handler(async ({ data, context }) => {
    const client = untyped(context.supabase);
    const admin = await client.rpc("is_secretariat_admin");
    if (admin.error || admin.data !== true) throw new Error("Only Secretariat administrators send the Brief.");
    const ses = await import("@/lib/brief/ses.server");
    const blocked = sendingReady(ses);
    if (blocked) throw new Error(blocked);
    const email = data.to ?? (typeof context.claims["email"] === "string" ? context.claims["email"] : "");
    if (!email) throw new Error("Your account has no email address to send the test to.");
    const issue = await loadIssue(client, data.issueId, true);
    if (!issue) throw new Error("This issue could not be found.");
    const message = issueEmail(issue, { read: `${siteOrigin}/newsletter/${issue.slug}`, unsubscribe: `${siteOrigin}/newsletter/unsubscribe` });
    const sent = await ses.sendEmail({ to: email, subject: `[Test] ${message.subject}`, html: message.html, text: message.text });
    if (!sent.ok) throw new Error("The test email could not be sent. Check the Amazon SES settings.");
    return { to: email };
  });

// Starts the real send: one delivery for each confirmed, active subscriber. Refused for drafts and
// for an issue already sent.
export const startBriefSend = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ issueId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const ses = await import("@/lib/brief/ses.server");
    const blocked = sendingReady(ses);
    if (blocked) throw new Error(blocked);
    const r = await untyped(context.supabase).rpc("village_brief_start_send", { p_issue: data.issueId });
    if (r.error) throw new Error(r.error.code === "23505" ? "This issue has already been sent." : permissionMessage(r.error, "The send could not be started."));
    return { sendId: r.data as string };
  });

// Sends the next batch, within the account's sending rate, and says how many remain. The
// workspace calls this until nothing remains, and can resume an interrupted send.
export const continueBriefSend = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ sendId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const client = untyped(context.supabase);
    const isAdmin = await client.rpc("is_secretariat_admin");
    if (isAdmin.error || isAdmin.data !== true) throw new Error("Only Secretariat administrators send the Brief.");
    const ses = await import("@/lib/brief/ses.server");
    const blocked = sendingReady(ses);
    if (blocked) throw new Error(blocked);
    const send = await client.from("village_brief_sends").select("issue_id").eq("id", data.sendId).maybeSingle();
    if (send.error || !send.data) throw new Error("This send was not found.");
    const issue = await loadIssue(client, (send.data as { issue_id: string }).issue_id);
    if (!issue) throw new Error("Only a published Brief issue can be sent.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const admin = untyped(supabaseAdmin);
    const batch = await admin.rpc("village_brief_next_deliveries", { p_send: data.sendId, p_limit: 40 });
    if (batch.error) throw new Error("The next batch could not be read.");
    const rows = (batch.data ?? []) as { consent_id: string; email: string }[];
    let sent = 0, failed = 0, paused = false;
    for (const row of rows) {
      const links = { read: `${siteOrigin}/newsletter/${issue.slug}`, unsubscribe: await unsubscribeUrl(ses.linkSecret(), row.consent_id) };
      const message = issueEmail(issue, links);
      const result = await ses.sendEmail({ to: row.email, ...message, headers: unsubscribeHeaders(await oneClickUrl(ses.linkSecret(), row.consent_id)) });
      // Throttled or a passing failure at Amazon: stop here and leave the rest queued.
      if (!result.ok && result.retry) { paused = true; break; }
      await admin.rpc("village_brief_record_delivery", { p_send: data.sendId, p_consent: row.consent_id, p_status: result.ok ? "sent" : "failed", p_message_id: result.ok ? result.messageId : null });
      if (result.ok) sent++; else failed++;
      // Stay well inside the account's 14 emails a second.
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const remaining = await admin.from("village_brief_deliveries").select("consent_id", { count: "exact", head: true }).eq("send_id", data.sendId).eq("status", "queued");
    return { sent, failed, paused, remaining: remaining.count ?? 0 };
  });
