import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useLocation } from "@/lib/router";
import { subscribeToBrief } from "@/lib/brief.functions";
import { briefConsentText, briefDescription } from "@/lib/brief/brief";
import { villageBriefOpen } from "@/lib/community-data";

// Whether the Founder has opened subscriptions. The database decides. This only decides what the
// page offers, and it treats anything it cannot read as closed.
export function useBriefOpen() {
  return useQuery({ queryKey: ["village-brief-open"], queryFn: villageBriefOpen, staleTime: 5 * 60_000, retry: false });
}

// The Society's own form. No beehiiv embed, script or branding. Separate from account sign-up:
// signing in never subscribes anyone, and subscribing never creates an account.
export function BriefSubscribeForm({ compact = false }: { compact?: boolean }) {
  const { pathname } = useLocation();
  const subscribe = useServerFn(subscribeToBrief);
  const id = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!consent) { setState("error"); setMessage("Please confirm you would like to receive the Brief."); return; }
    setState("sending"); setMessage("");
    try {
      const result = await subscribe({ data: { email, consent: true, source: pathname, website } });
      if (result.state === "subscribed") { setState("done"); return; }
      setState("error");
      setMessage(result.state === "closed" ? "Subscriptions are not open yet." : result.state === "limited" ? result.message : "Your subscription did not go through. Please try again later.");
    } catch {
      setState("error"); setMessage("Please check your email address and try again.");
    }
  };

  if (state === "done") return (
    <div role="status" className="border-l-2 border-signal pl-4">
      <p className="font-semibold">Please check your inbox.</p>
      <p className="mt-1 text-[0.9375rem] text-stone">We have asked you to confirm your subscription by email. You will receive nothing until you confirm.</p>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate aria-label="Subscribe to The Village Brief" className={compact ? "max-w-xl space-y-3" : "space-y-4"}>
      <div>
        <label className="block flex-1" htmlFor={`${id}-email`}>
          <span className="field-label">Email address</span>
          <input id={`${id}-email`} type="email" required autoComplete="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {/* Hidden from people. Automated sign-ups tend to fill it in. */}
        <label className="hidden" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>
      <label className="flex items-start gap-3 text-[0.9375rem] leading-relaxed" htmlFor={`${id}-consent`}>
        <input id={`${id}-consent`} type="checkbox" className="mt-1.5 h-4 w-4 shrink-0" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        {/* Link the approved Privacy Notice here when it is published. The form cannot be shown before then. */}
        <span>{briefConsentText}</span>
      </label>
      <button type="submit" disabled={state === "sending"} className="btn btn-primary min-h-[48px]">{state === "sending" ? "Sending…" : "Subscribe"}</button>
      {message && <p role="alert" className="text-[0.9375rem] text-ember">{message}</p>}
    </form>
  );
}

const DISMISS_KEY = "aseb-brief-invite-dismissed";

// A quiet invitation placed inline at the end of content. Never a popup, overlay or sticky bar,
// and shown only while subscriptions are open. A reader can dismiss it on their device.
export function BriefInvite() {
  const open = useBriefOpen();
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => { try { setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1"); } catch { setDismissed(false); } }, []);
  if (!open.data || dismissed) return null;
  const dismiss = () => { setDismissed(true); try { window.localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ } };
  return (
    <aside aria-labelledby="brief-invite-title" className="border-y border-hairline bg-paper px-5 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p id="brief-invite-title" className="font-display text-[1.375rem]">{briefDescription.title}</p>
          <p className="mt-1 text-[0.9375rem] text-stone">{briefDescription.line} <Link to="/newsletter" className="underline underline-offset-4">Past issues</Link></p>
        </div>
        <button type="button" onClick={dismiss} className="shrink-0 text-[0.8125rem] text-stone underline underline-offset-4 hover:text-ink">Not now</button>
      </div>
      <div className="mt-4"><BriefSubscribeForm compact /></div>
    </aside>
  );
}
