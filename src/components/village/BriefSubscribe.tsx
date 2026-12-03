import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useLocation } from "@/lib/router";
import { subscribeToBrief } from "@/lib/brief.functions";
import { briefCard, briefChannel, briefChannels, briefDescription, type BriefChannel } from "@/lib/brief/brief";
import { villageBriefMode } from "@/lib/community-data";

// How readers can subscribe right now. The database decides the mode (only the Founder can open
// it), and the page also needs an accessible Privacy Notice. Anything not ready is closed.
export function useBriefChannel(): { loading: boolean; channel: BriefChannel } {
  const mode = useQuery({ queryKey: ["village-brief-mode"], queryFn: villageBriefMode, staleTime: 5 * 60_000, retry: false });
  return { loading: mode.isLoading, channel: briefChannel(mode.data ?? "closed") };
}

export function useBriefOpen() {
  const { loading, channel } = useBriefChannel();
  return { isLoading: loading, data: channel.kind !== "closed" };
}

function PrivacyLink() {
  return briefChannels.privacyNoticePath
    ? <Link to={briefChannels.privacyNoticePath} className="font-semibold text-ink underline decoration-signal decoration-1 underline-offset-4 hover:text-ember">Privacy Notice</Link>
    : <>Privacy Notice</>;
}

// The card's opening: eyebrow, headline, line and benefits. Shared by every state so the card
// keeps its shape whether subscriptions are open or not.
function CardHead({ headline, line }: { headline: string; line: string }) {
  return (
    <>
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-umber">{briefCard.eyebrow}</p>
      <h2 className="mt-3 font-display text-[1.75rem] leading-[1.15] sm:text-[2rem]">{headline}</h2>
      <p className="mt-3 text-[1rem] leading-relaxed text-stone">{line}</p>
    </>
  );
}

function Benefits() {
  return (
    <ul className="mt-6 space-y-2.5" aria-label="What you receive">
      {briefCard.benefits.map((b) => (
        <li key={b} className="flex items-baseline gap-3 text-[0.9375rem] leading-snug">
          <span aria-hidden="true" className="h-px w-4 shrink-0 translate-y-[-0.3em] bg-signal" />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}

function CardFoot() {
  return (
    <div className="mt-7 border-t border-hairline pt-5">
      <p className="font-display text-[1.25rem] italic leading-none text-umber">{briefDescription.signature}</p>
      <p className="mt-3 text-[0.8125rem] text-stone">{briefCard.footer}</p>
    </div>
  );
}

const cardFrame = "relative border border-hairline border-t-[3px] border-t-signal bg-ivory p-6 sm:p-8 lg:p-9";

// The whole subscription experience for the newsletter page, in whichever mode the Founder chose.
// Only this component ever loads beehiiv's script, and only in embedded mode. Who processes the
// subscription, and where, is set out in the Privacy Notice linked from the card.
export function BriefSubscription() {
  const { loading, channel } = useBriefChannel();
  if (loading) return <div className={`${cardFrame} min-h-[28rem]`} aria-busy="true" />;
  if (channel.kind === "closed") return (
    <div className={cardFrame}>
      <CardHead headline="Subscriptions open soon" line="Please check back shortly. No email addresses are collected until subscriptions open." />
      <Benefits />
      <CardFoot />
    </div>
  );
  return (
    <div className={cardFrame}>
      <CardHead headline={briefCard.headline} line={briefCard.line} />
      <Benefits />
      <div className="mt-7">
        {channel.kind === "embedded" ? <BeehiivEmbed channel={channel} />
          : channel.kind === "hosted" ? <a href={channel.url} target="_blank" rel="noopener" className="btn btn-primary min-h-[52px] w-full">Subscribe, free <span className="arr" aria-hidden="true">↗</span></a>
          : <BriefSubscribeForm />}
      </div>
      {channel.kind !== "native" && (
        <p className="mt-4 text-[0.8125rem] leading-relaxed text-stone">{briefCard.consent} <PrivacyLink />.</p>
      )}
      <CardFoot />
    </div>
  );
}

// beehiiv's official embedded form. The loader is added once per mount inside this container and
// removed on unmount, so route changes never leave copies behind. If it cannot load, readers are
// told and, where configured, offered beehiiv's hosted page instead.
let attributionAdded = false;
export function BeehiivEmbed({ channel }: { channel: Extract<BriefChannel, { kind: "embedded" }> }) {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "slow" | "failed">("loading");
  useEffect(() => {
    const container = host.current;
    if (!container || container.querySelector("script[data-beehiiv-form]")) return;
    setStatus("loading");
    const script = document.createElement("script");
    script.async = true;
    script.src = channel.loaderSrc;
    script.setAttribute("data-beehiiv-form", channel.formId);
    script.addEventListener("error", () => setStatus("failed"));
    container.appendChild(script);
    if (channel.attributionSrc && !attributionAdded && !document.querySelector(`script[src="${channel.attributionSrc}"]`)) {
      const attribution = document.createElement("script");
      attribution.async = true;
      attribution.src = channel.attributionSrc;
      document.head.appendChild(attribution);
      attributionAdded = true;
    }
    const rendered = () => Array.from(container.children).some((child) => child.tagName !== "SCRIPT");
    const observer = new MutationObserver(() => { if (rendered()) setStatus("ready"); });
    observer.observe(container, { childList: true, subtree: true });
    const timer = window.setTimeout(() => setStatus((s) => (s === "loading" ? "slow" : s)), 10_000);
    return () => { observer.disconnect(); window.clearTimeout(timer); container.replaceChildren(); };
  }, [channel.formId, channel.loaderSrc, channel.attributionSrc]);
  return (
    <div>
      <div ref={host} className="min-h-[9rem] w-full [&_iframe]:w-full [&_iframe]:max-w-full" data-testid="beehiiv-embed" />
      {status === "loading" && <p className="text-[0.875rem] text-stone" role="status">Loading the subscription form…</p>}
      {(status === "failed" || status === "slow") && (
        <div className="border-l-2 border-ember pl-4 text-[0.9375rem]" role="alert">
          <p>{status === "failed" ? "The subscription form could not load." : "The subscription form is taking longer than usual."} A browser extension that blocks scripts can cause this.</p>
          {channel.fallbackUrl
            ? <p className="mt-2"><a href={channel.fallbackUrl} target="_blank" rel="noopener" className="underline underline-offset-4">Open the subscription page instead</a></p>
            : <p className="mt-2">Please try again later.</p>}
        </div>
      )}
    </div>
  );
}

// The Society's own form, for native mode, sent through the Society's Amazon SES account. No beehiiv embed, script or
// branding. Separate from account sign-up: signing in never subscribes anyone, and subscribing
// never creates an account.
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
      <label className="flex items-start gap-3 text-[0.875rem] leading-relaxed text-stone" htmlFor={`${id}-consent`}>
        <input id={`${id}-consent`} type="checkbox" className="mt-1.5 h-4 w-4 shrink-0" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{briefCard.consent} <PrivacyLink />.</span>
      </label>
      <button type="submit" disabled={state === "sending"} className="btn btn-primary min-h-[52px] w-full">{state === "sending" ? "Sending…" : "Subscribe"}</button>
      {message && <p role="alert" className="text-[0.9375rem] text-ember">{message}</p>}
    </form>
  );
}

const DISMISS_KEY = "aseb-brief-invite-dismissed";

// A quiet invitation that points to /newsletter. It never loads beehiiv's script and never carries
// a form, so no page loads more than one copy. Never a popup, overlay or sticky bar. Shown only
// while readers can actually subscribe, and a reader can dismiss it on their device.
export function BriefInvite({ variant = "inline" }: { variant?: "inline" | "aside" | "band" }) {
  const open = useBriefOpen();
  const titleId = useId();
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => { try { setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1"); } catch { setDismissed(false); } }, []);
  if (!open.data || dismissed) return null;
  const dismiss = () => { setDismissed(true); try { window.localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ } };
  const notNow = <button type="button" onClick={dismiss} className="shrink-0 text-[0.8125rem] text-stone underline underline-offset-4 hover:text-ink">Not now</button>;
  if (variant === "aside") return (
    <aside aria-labelledby={titleId} className="border-t border-hairline pt-5">
      <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-umber">Newsletter</p>
      <p id={titleId} className="mt-2 font-display text-[1.25rem]">{briefDescription.title}</p>
      <p className="mt-1 text-[0.875rem] leading-relaxed text-stone">{briefDescription.line}</p>
      <div className="mt-3 flex items-center gap-4"><Link to="/newsletter" className="tlink">Subscribe, free <span className="arr" aria-hidden="true">→</span></Link>{notNow}</div>
    </aside>
  );
  return (
    <aside aria-labelledby={titleId} className={variant === "band" ? "border-y border-hairline bg-paper" : "border-y border-hairline bg-paper px-5 py-6 sm:px-6"}>
      <div className={variant === "band" ? "wrap flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between" : "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"}>
        <div>
          <p id={titleId} className="font-display text-[1.375rem] lg:text-[1.5rem]">{briefDescription.title}</p>
          <p className="mt-1 max-w-prose text-[0.9375rem] text-stone">{briefDescription.line}</p>
        </div>
        <div className="flex shrink-0 items-center gap-4"><Link to="/newsletter" className="btn btn-primary min-h-[44px]">Subscribe, free</Link>{notNow}</div>
      </div>
    </aside>
  );
}
