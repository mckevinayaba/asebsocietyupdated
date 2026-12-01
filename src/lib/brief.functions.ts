// The Village Brief on the server (migration 0015). The browser never talks to beehiiv or to the
// consent record directly: subscribing goes through subscribeToBrief, and the Secretariat's tools
// run with the signed-in person's own token, so the database checks every role.
import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isMissingBackend } from "@/lib/community";
import { parseAddressList, runSubscription, subscribeSchema, type SubscribeOutcome } from "@/lib/brief/brief";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const untyped = (client: unknown) => client as SupabaseClient<any>;
type DbError = { code?: string; message?: string } | null;
const permissionMessage = (error: DbError, fallback: string) =>
  error?.code === "42501" && error.message && !/row-level security|permission denied/i.test(error.message) ? error.message : fallback;

// Public. Anyone may subscribe once the Founder has opened the gate. Nobody else is ever subscribed.
export const subscribeToBrief = createServerFn({ method: "POST" })
  .inputValidator((input) => subscribeSchema.parse(input))
  .handler(async ({ data }): Promise<SubscribeOutcome> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { beehiivConfigured, createBeehiivSubscription } = await import("@/lib/brief/beehiiv.server");
    const admin = untyped(supabaseAdmin);
    return runSubscription(data, {
      gateOpen: async () => {
        const r = await admin.rpc("village_brief_open");
        return !r.error && r.data === true;
      },
      providerConfigured: beehiivConfigured,
      recordConsent: async (email, version, source) => {
        const r = await admin.rpc("village_brief_record_consent", { p_email: email, p_consent_version: version, p_source: source });
        if (r.error?.code === "54000") return { limited: r.error.message };
        if (r.error || typeof r.data !== "string") return { closed: true };
        return { id: r.data };
      },
      createSubscription: createBeehiivSubscription,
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
      isGateOwner: boolean;
      providerConfigured: boolean;
      pending: number;
      failed: number;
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
      client.rpc("village_brief_open"),
      client.rpc("is_village_brief_gate_owner"),
      client.from("newsletter_consents").select("id", { count: "exact", head: true }).eq("provider_status", "pending"),
      client.from("newsletter_consents").select("id", { count: "exact", head: true }).eq("provider_status", "failed"),
      client.from("village_brief_checks").select("checked_at, addresses_compared, withdrawals_recorded").order("checked_at", { ascending: false }).limit(12),
    ]);
    if (isMissingBackend(open.error) || isMissingBackend(checks.error)) return { state: "not_provisioned" };
    const { beehiivConfigured } = await import("@/lib/brief/beehiiv.server");
    return {
      state: "ready",
      open: open.data === true,
      isGateOwner: owner.data === true,
      providerConfigured: beehiivConfigured(),
      pending: pending.count ?? 0,
      failed: failed.count ?? 0,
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
