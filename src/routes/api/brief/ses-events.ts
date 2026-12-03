import { createFileRoute } from "@tanstack/react-router";
import { sameSecret } from "@/lib/brief/sigv4";

// Bounce and complaint notices from Amazon SES, delivered by Amazon SNS. The address carries a
// secret key (BRIEF_SNS_KEY), so only the SNS subscription the Founder sets up can reach it.
// Permanent bounces stop delivery to that address. A complaint also counts as unsubscribing.
export const Route = createFileRoute("/api/brief/ses-events")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ses = await import("@/lib/brief/ses.server");
        const key = new URL(request.url).searchParams.get("key") ?? "";
        if (ses.snsKey().length < 32 || !sameSecret(key, ses.snsKey())) return new Response("Not found.", { status: 404 });
        const raw = (await request.text()).slice(0, 200_000);
        const notice = ses.parseSesNotice(raw);
        if (notice.subscribeUrl) {
          await fetch(notice.subscribeUrl, { signal: AbortSignal.timeout(10_000), redirect: "error" }).catch(() => null);
          return new Response("Subscribed.", { status: 200 });
        }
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
