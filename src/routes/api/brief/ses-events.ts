import { createFileRoute } from "@tanstack/react-router";
import { sameSecret } from "@/lib/brief/sigv4";

// Bounce and complaint notices from Amazon SES, delivered by Amazon SNS. Three checks run before
// anything happens: the secret key in the address (BRIEF_SNS_KEY), Amazon's message signature, and
// the Society's own topic. Permanent bounces stop delivery to that address. A complaint also counts
// as unsubscribing. Repeated notices are harmless because suppression keeps the first timestamp.
// Nothing here logs the key, the full address, or subscriber addresses.
export const Route = createFileRoute("/api/brief/ses-events")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ses = await import("@/lib/brief/ses.server");
        const key = new URL(request.url).searchParams.get("key") ?? "";
        if (ses.snsKey().length < 32 || !sameSecret(key, ses.snsKey())) return new Response("Not found.", { status: 404 });
        const raw = (await request.text()).slice(0, 200_000);
        const sns = await import("@/lib/brief/sns-verify");
        const verified = await sns.verifySnsMessage(raw, sns.fetchSnsCertificate);
        if (!verified.ok) {
          console.warn(`[ses-events] rejected: ${verified.reason}`);
          return new Response("Rejected.", { status: 403 });
        }
        const envelope = verified.envelope;
        if (envelope.Type === "SubscriptionConfirmation") {
          const url = sns.trustedSubscribeUrl(envelope);
          if (!url) return new Response("Rejected.", { status: 403 });
          const res = await fetch(url, { signal: AbortSignal.timeout(10_000), redirect: "manual" }).catch(() => null);
          return res?.ok ? new Response("Subscribed.", { status: 200 }) : new Response("Confirmation failed.", { status: 502 });
        }
        if (envelope.Type !== "Notification") return new Response("Ignored.", { status: 200 });
        const notice = ses.parseSesNotice(raw);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const admin = supabaseAdmin as any;
        for (const email of notice.bounces) await admin.rpc("village_brief_suppress", { p_email: email, p_reason: "bounce" });
        for (const email of notice.complaints) await admin.rpc("village_brief_suppress", { p_email: email, p_reason: "complaint" });
        return new Response("Recorded.", { status: 200 });
      },
    },
  },
});
