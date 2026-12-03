import { createFileRoute } from "@tanstack/react-router";
import { verifyLinkToken } from "@/lib/brief/sigv4";

// One-click unsubscribe (RFC 8058). Mail providers such as Gmail POST here when a reader presses
// their own Unsubscribe button. The signed link is checked before the database is asked.
export const Route = createFileRoute("/api/brief/unsubscribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        const id = url.searchParams.get("id") ?? "", t = url.searchParams.get("t") ?? "";
        const { linkSecret } = await import("@/lib/brief/ses.server");
        if (!(await verifyLinkToken(linkSecret(), "unsubscribe", id, t))) return new Response("Not a valid unsubscribe link.", { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = await (supabaseAdmin as any).rpc("village_brief_unsubscribe", { p_id: id });
        return r.error ? new Response("Please try again.", { status: 503 }) : new Response("Unsubscribed.", { status: 200 });
      },
    },
  },
});
