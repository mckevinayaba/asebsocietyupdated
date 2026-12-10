import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router";
import { continueBriefSend, getBriefWorkspace, recordBriefWithdrawals, sendBriefTest, setBriefMode, startBriefSend } from "@/lib/brief.functions";
import { decideContent, deleteDraft } from "@/lib/community.functions";
import { briefChannels, briefOpenModes, type BriefMode } from "@/lib/brief/brief";

const modeLabel: Record<BriefMode, string> = { closed: "Closed", embedded: "beehiiv embedded form", hosted: "beehiiv hosted page", native: "Society form, sent through Amazon SES" };

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// The Secretariat's Village Brief tools. Every action is checked again in the database, so this
// interface grants nothing by itself. It never lists subscriber addresses.
export function BriefWorkspace() {
  const fetchWorkspace = useServerFn(getBriefWorkspace);
  const setMode = useServerFn(setBriefMode);
  const recordWithdrawals = useServerFn(recordBriefWithdrawals);
  const testSend = useServerFn(sendBriefTest);
  const decide = useServerFn(decideContent);
  const removeDraft = useServerFn(deleteDraft);
  const startSend = useServerFn(startBriefSend);
  const continueSend = useServerFn(continueBriefSend);
  const [progress, setProgress] = useState("");
  const queryClient = useQueryClient();
  const ws = useQuery({ queryKey: ["brief-workspace"], queryFn: () => fetchWorkspace(), retry: false });
  const [list, setList] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["brief-workspace"] });

  if (ws.isLoading) return <p className="mt-6 text-stone">Loading the Village Brief…</p>;
  const data = ws.data;
  if (!data || data.state === "not_provisioned") return <p className="mt-6 text-stone">The Village Brief needs migration 0015 to be applied.</p>;
  if (data.state === "forbidden") return <div className="mt-6 space-y-3"><p className="text-stone">Subscription tools are for Secretariat administrators.</p><Link to="/contribute?kind=brief_issue" className="btn btn-line">Write an issue</Link></div>;
  const lastCheck = data.checks[0];
  const daysSince = lastCheck ? Math.floor((Date.now() - new Date(lastCheck.checked_at).getTime()) / 86_400_000) : null;

  const choose = async (mode: BriefMode) => {
    if (!window.confirm(`Use the ${modeLabel[mode]} for Village Brief subscriptions? Readers will continue to be able to subscribe straight away.`)) return;
    setBusy(true); setMessage("");
    try { await setMode({ data: { mode } }); await refresh(); } catch (e) { setMessage(e instanceof Error ? e.message : "Not allowed."); } finally { setBusy(false); }
  };
  // What each mode still needs before readers would see a form.
  const notice = briefChannels.privacyNoticePath ? [] : ["the Privacy Notice address"];
  const missing: Record<BriefMode, string[]> = {
    closed: [],
    embedded: notice,
    hosted: [...notice, ...(briefChannels.hostedUrl ? [] : ["beehiiv's hosted subscribe page address"])],
    native: [...notice, ...(briefChannels.nativeNoticeApproved ? [] : ["approval of Privacy Notice version 1.1"]), ...(data.providerConfigured ? [] : ["the Amazon SES keys and link secret"])],
  };
  const check = async () => {
    setBusy(true); setMessage("");
    try {
      const r = await recordWithdrawals({ data: { list } });
      setMessage(`Compared ${r.compared} unsubscribed addresses. ${r.recorded} withdrawals recorded.`);
      setList(""); await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "The check could not be recorded."); } finally { setBusy(false); }
  };

  // Sends in batches until nothing remains. Safe to run again: it resumes where it stopped.
  const deliver = async (sendId: string) => {
    let total = 0;
    for (let round = 0; round < 2000; round++) {
      const r = await continueSend({ data: { sendId } });
      total += r.sent;
      setProgress(`${total} sent${r.failed ? `, ${r.failed} failed in the last batch` : ""}. ${r.remaining} remaining.`);
      if (r.remaining === 0) break;
      if (r.paused) await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  };
  const test = async (issueId: string, toOther = false) => {
    let to: string | undefined;
    if (toOther) {
      const typed = window.prompt("Send one test copy to which address? Only send to someone who has agreed to receive it.")?.trim();
      if (!typed) return;
      if (!window.confirm(`Send one test copy to ${typed}? This address has agreed to receive it.`)) return;
      to = typed;
    }
    setBusy(true); setMessage("");
    try { const r = await testSend({ data: { issueId, to } }); setMessage(`A test copy was sent to ${r.to}. Check it before sending to subscribers.`); }
    catch (e) { setMessage(e instanceof Error ? e.message : "The test could not be sent."); } finally { setBusy(false); }
  };
  const publish = async (issueId: string, title: string) => {
    if (!window.confirm(`Publish "${title}"? Anyone with the link will be able to read and share the complete issue. This does not send an email campaign.`)) return;
    setBusy(true); setMessage("");
    try {
      await decide({ data: { contentId: issueId, decision: "published", messageToAuthor: "", privateNote: "Published from the Village Brief workspace." } });
      setMessage("The issue is now public. Its permanent link can be shared, and no campaign has been sent.");
      await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "The issue could not be published."); }
    finally { setBusy(false); }
  };
  const unpublish = async (issueId: string, title: string) => {
    if (!window.confirm(`Unpublish "${title}"? It leaves the public site and returns to a private draft.`)) return;
    setBusy(true); setMessage("");
    try { await decide({ data: { contentId: issueId, decision: "unpublished", messageToAuthor: "", privateNote: "Unpublished from the Village Brief workspace." } }); setMessage("The issue is a private draft again."); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "The issue could not be unpublished."); } finally { setBusy(false); }
  };
  const remove = async (issueId: string, title: string) => {
    if (!window.confirm(`Delete the draft "${title}"? This cannot be undone.`)) return;
    setBusy(true); setMessage("");
    try { await removeDraft({ data: { id: issueId } }); setMessage("The draft was deleted."); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "The draft could not be deleted."); } finally { setBusy(false); }
  };
  const send = async (issueId: string, title: string) => {
    const active = data.counts?.active ?? 0;
    if (!window.confirm(`Send "${title}" to ${active} confirmed subscriber${active === 1 ? "" : "s"}? An issue can only be sent once.`)) return;
    setBusy(true); setMessage(""); setProgress("Starting…");
    try { const { sendId } = await startSend({ data: { issueId } }); await deliver(sendId); setMessage("The issue has been sent."); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "The send stopped. You can resume it."); await refresh(); } finally { setBusy(false); }
  };
  const resume = async (sendId: string) => {
    setBusy(true); setMessage("");
    try { await deliver(sendId); setMessage("The send is complete."); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "The send stopped. You can resume it."); } finally { setBusy(false); }
  };

  return (
    <div className="mt-6 space-y-8">
      <section className="border border-hairline bg-ivory p-5" aria-labelledby="brief-gate-title">
        <h2 id="brief-gate-title" className="font-semibold">Subscriptions: {modeLabel[data.mode]}</h2>
        <p className="mt-1 text-[0.875rem] text-stone">Subscriptions remain open permanently. They collect email addresses under the Privacy Notice at /newsletter/privacy. In the beehiiv modes, beehiiv holds the list and sends the Brief. With the Society form, the Society holds the list itself and sends through its own Amazon SES account, and nobody receives an issue until they confirm by email. Only the Founder can choose between the available subscription services. There is no close control, and the database refuses closure requests from application users. Every change is audited.</p>
        {missing[data.mode].length > 0 && <p className="mt-2 border-l-2 border-ember pl-3 text-[0.875rem]" role="alert">Readers see "not open yet" until {missing[data.mode].join(" and ")} {missing[data.mode].length > 1 ? "are" : "is"} added.</p>}
        <fieldset className="mt-4" disabled={busy}>
          <legend className="field-label">How readers subscribe</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {briefOpenModes.filter((m) => data.isGateOwner || m === data.mode).map((m) => (
              <button key={m} type="button" aria-pressed={data.mode === m} disabled={!data.isGateOwner} onClick={() => void choose(m)} className={`btn min-h-[44px] justify-start px-3 text-left text-[0.875rem] ${data.mode === m ? "btn-primary" : "btn-line"}`}>
                {modeLabel[m]}{missing[m].length > 0 ? " (not ready)" : ""}
              </button>
            ))}
          </div>
          {!data.isGateOwner && <p className="mt-2 text-[0.8125rem] text-stone">Only the Founder can change the subscription service. Subscriptions cannot be closed.</p>}
        </fieldset>
        {data.mode === "native" && (data.pending > 0 || data.failed > 0) && <p className="mt-3 text-[0.875rem]">{data.pending} confirmation emails waiting · {data.failed} could not be sent</p>}
      </section>

      {data.counts && (
        <section aria-labelledby="brief-list-title">
          <h2 id="brief-list-title" className="font-semibold">The Society's own list</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([["Confirmed subscribers", data.counts.active], ["Awaiting confirmation", data.counts.awaitingConfirmation], ["Unsubscribed", data.counts.withdrawn], ["Bounced or complained", data.counts.suppressed]] as const).map(([k, v]) => (
              <div key={k} className="border border-hairline bg-ivory p-3"><dt className="text-[0.8125rem] text-stone">{k}</dt><dd className="numeral mt-1 text-[1.5rem]">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-[0.8125rem] text-stone">Counts of addresses, never the addresses themselves.</p>
        </section>
      )}

      <section aria-labelledby="brief-check-title">
        <h2 id="brief-check-title" className="font-semibold">Monthly withdrawal check</h2>
        <p className="mt-1 max-w-prose text-[0.875rem] text-stone">This check covers subscriptions made through the Society's own form (native mode). beehiiv keeps the consent evidence for the embedded and hosted forms. Once a month, export the unsubscribed list from beehiiv and paste the addresses here. Matching consent records are marked as withdrawn. Nothing is deleted. Consent, access and deletion requests are handled by Sally, in the consent record and in beehiiv.</p>
        <p className="mt-2 text-[0.875rem]">{lastCheck ? <>Last check {fmt(lastCheck.checked_at)}, {lastCheck.withdrawals_recorded} recorded{daysSince !== null && daysSince > 31 ? <span className="font-semibold text-ember"> · overdue</span> : null}</> : "No check recorded yet."}</p>
        <label className="mt-3 block"><span className="field-label">Unsubscribed addresses from beehiiv</span><textarea className="field-input py-3" rows={5} value={list} onChange={(e) => setList(e.target.value)} placeholder="Paste the exported list or column of email addresses" /></label>
        <button type="button" disabled={busy || !list.trim()} onClick={() => void check()} className="btn btn-primary mt-3 min-h-[44px]">Record this month's check</button>
        {data.checks.length > 0 && <ol className="mt-4 space-y-1 text-[0.8125rem] text-stone">{data.checks.map((c) => <li key={c.checked_at}>{fmt(c.checked_at)} · {c.addresses_compared} compared · {c.withdrawals_recorded} recorded</li>)}</ol>}
      </section>

      <section className="border-t border-hairline pt-6" aria-labelledby="brief-issues-title">
        <h2 id="brief-issues-title" className="font-semibold">Issues</h2>
        <p className="mt-1 max-w-prose text-[0.875rem] text-stone">Write an issue, have it published through the editorial queue, then send it here. Send a test to yourself first. The real send goes only to confirmed subscribers who have not unsubscribed or bounced, and an issue can never be sent twice.</p>
        {!data.providerConfigured && <p className="mt-2 border-l-2 border-ember pl-3 text-[0.875rem]">Sending needs the Amazon SES keys and link secret in Lovable Cloud.</p>}
        {!data.postalAddressSet && <p className="mt-2 border-l-2 border-ember pl-3 text-[0.875rem]">Sending needs the Society's postal address for the email footer.</p>}
        {data.issues.length > 0 && (
          <ul className="mt-4 divide-y divide-hairline border-y border-hairline">
            {data.issues.map((issue) => (
              <li key={issue.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link to={`/newsletter/${issue.slug}`} className="font-semibold underline-offset-4 hover:underline">{issue.title}</Link>
                  <p className="text-[0.8125rem] text-stone">{issue.send ? (issue.send.completedAt ? `Sent to ${issue.send.recipients} on ${fmt(issue.send.completedAt)}` : `Sending started ${fmt(issue.send.startedAt)}, not finished`) : issue.draft ? "Draft, not published. Tests only." : issue.publishedAt ? `Published ${fmt(issue.publishedAt)}, not sent` : "Not sent"}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {issue.draft && <button type="button" disabled={busy} onClick={() => void publish(issue.id, issue.title)} className="btn btn-primary min-h-[40px] text-[0.875rem]">Publish issue</button>}
                  {issue.draft && !issue.send && <button type="button" disabled={busy} onClick={() => void remove(issue.id, issue.title)} className="btn btn-line min-h-[40px] text-[0.875rem]">Delete draft</button>}
                  {!issue.draft && !issue.send && <button type="button" disabled={busy} onClick={() => void unpublish(issue.id, issue.title)} className="btn btn-line min-h-[40px] text-[0.875rem]">Unpublish</button>}
                  {!issue.send && <button type="button" disabled={busy} onClick={() => void test(issue.id)} className="btn btn-line min-h-[40px] text-[0.875rem]">Send a test to me</button>}
                  {!issue.send && <button type="button" disabled={busy} onClick={() => void test(issue.id, true)} className="btn btn-line min-h-[40px] text-[0.875rem]">Test to another address</button>}
                  {!issue.send && !issue.draft && <button type="button" disabled={busy || !data.providerConfigured || !data.postalAddressSet} onClick={() => void send(issue.id, issue.title)} className="btn btn-primary min-h-[40px] text-[0.875rem]">Send to subscribers</button>}
                  {issue.send && !issue.send.completedAt && <button type="button" disabled={busy} onClick={() => void resume(issue.send!.id)} className="btn btn-primary min-h-[40px] text-[0.875rem]">Resume sending</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {progress && <p role="status" className="mt-3 text-[0.875rem]">{progress}</p>}
        <Link to="/contribute?kind=brief_issue" className="btn btn-line mt-4">Write an issue</Link>
      </section>
      {message && <p role="status" className="text-[0.9375rem]">{message}</p>}
    </div>
  );
}
