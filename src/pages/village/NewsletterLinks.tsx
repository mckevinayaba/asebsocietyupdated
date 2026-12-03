import { useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router";
import { confirmBriefSubscription, unsubscribeFromBrief } from "@/lib/brief.functions";
import { briefDescription } from "@/lib/brief/brief";

// The pages behind the links in The Village Brief's emails. Each asks the reader to press a button
// rather than acting when the page opens, because email security scanners open links on their own.
function readLink(): { id: string; t: string } | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") ?? "", t = params.get("t") ?? "";
  return /^[0-9a-f-]{36}$/.test(id) && t.length >= 10 && t.length <= 100 ? { id, t } : null;
}

function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="wrap max-w-[40rem] pb-24 pt-14 lg:pt-20">
      <Link to="/newsletter" className="block font-display text-[1.25rem] italic">{briefDescription.title}</Link>
      <h1 className="mt-6 font-display text-[2.25rem] leading-[1.1]">{title}</h1>
      <div className="mt-6 space-y-5 text-[1.0625rem] leading-relaxed">{children}</div>
    </article>
  );
}

export function NewsletterConfirmPage() {
  const confirm = useServerFn(confirmBriefSubscription);
  const [state, setState] = useState<"idle" | "working" | "confirmed" | "invalid">("idle");
  const run = async () => {
    const link = readLink();
    if (!link) { setState("invalid"); return; }
    setState("working");
    try { setState((await confirm({ data: link })).state); } catch { setState("invalid"); }
  };
  if (state === "confirmed") return (
    <Shell title="You are subscribed.">
      <p>Thank you. The Village Brief will arrive in your inbox. Every issue has a link to unsubscribe at any time.</p>
      <p className="font-display text-[1.375rem] italic text-umber">{briefDescription.signature}</p>
      <Link to="/newsletter" className="tlink">Read past issues <span className="arr" aria-hidden="true">→</span></Link>
    </Shell>
  );
  if (state === "invalid") return (
    <Shell title="This link has expired or is not valid.">
      <p>Confirmation links work once, for seven days. You can subscribe again from the newsletter page, and we will send a new link.</p>
      <Link to="/newsletter" className="tlink">The Village Brief <span className="arr" aria-hidden="true">→</span></Link>
    </Shell>
  );
  return (
    <Shell title="Confirm your subscription.">
      <p>Press the button to confirm that you would like to receive The Village Brief at the address this email was sent to.</p>
      <button type="button" onClick={() => void run()} disabled={state === "working"} className="btn btn-primary min-h-[52px]">{state === "working" ? "Confirming…" : "Confirm my subscription"}</button>
    </Shell>
  );
}

export function NewsletterUnsubscribePage() {
  const unsubscribe = useServerFn(unsubscribeFromBrief);
  const [state, setState] = useState<"idle" | "working" | "unsubscribed" | "invalid">("idle");
  const run = async () => {
    const link = readLink();
    if (!link) { setState("invalid"); return; }
    setState("working");
    try { setState((await unsubscribe({ data: link })).state); } catch { setState("invalid"); }
  };
  if (state === "unsubscribed") return (
    <Shell title="You have unsubscribed.">
      <p>You will not receive The Village Brief again. Nothing else about you has changed, and your ASEB Society account, if you have one, is not affected.</p>
      <Link to="/newsletter" className="tlink">The Village Brief <span className="arr" aria-hidden="true">→</span></Link>
    </Shell>
  );
  if (state === "invalid") return (
    <Shell title="This link is not valid.">
      <p>Please use the unsubscribe link in the most recent issue you received, or write to <a href="mailto:aseb@asebsociety.org" className="underline underline-offset-4">aseb@asebsociety.org</a> and we will remove your address.</p>
    </Shell>
  );
  return (
    <Shell title="Unsubscribe from The Village Brief.">
      <p>Press the button and you will receive no more issues.</p>
      <button type="button" onClick={() => void run()} disabled={state === "working"} className="btn btn-primary min-h-[52px]">{state === "working" ? "Unsubscribing…" : "Unsubscribe"}</button>
    </Shell>
  );
}
