import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router";
import { getBriefWorkspace, recordBriefWithdrawals, setBriefGate } from "@/lib/brief.functions";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// The Secretariat's Village Brief tools. Every action is checked again in the database, so this
// interface grants nothing by itself. It never lists subscriber addresses.
export function BriefWorkspace() {
  const fetchWorkspace = useServerFn(getBriefWorkspace);
  const setGate = useServerFn(setBriefGate);
  const recordWithdrawals = useServerFn(recordBriefWithdrawals);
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

  const toggle = async () => {
    if (!data.open && !window.confirm("Open Village Brief subscriptions? Confirm that the Privacy Notice is approved and published, and that an Information Officer is appointed.")) return;
    setBusy(true); setMessage("");
    try { await setGate({ data: { open: !data.open } }); await refresh(); } catch (e) { setMessage(e instanceof Error ? e.message : "Not allowed."); } finally { setBusy(false); }
  };
  const check = async () => {
    setBusy(true); setMessage("");
    try {
      const r = await recordWithdrawals({ data: { list } });
      setMessage(`Compared ${r.compared} unsubscribed addresses. ${r.recorded} withdrawals recorded.`);
      setList(""); await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "The check could not be recorded."); } finally { setBusy(false); }
  };

  return (
    <div className="mt-6 space-y-8">
      <section className="border border-hairline bg-ivory p-5" aria-labelledby="brief-gate-title">
        <h2 id="brief-gate-title" className="font-semibold">Subscriptions: {data.open ? "open" : "closed"}</h2>
        <p className="mt-1 text-[0.875rem] text-stone">Keep closed until the Privacy Notice is approved and an Information Officer is appointed. While closed, no email address is stored or sent to beehiiv by any route. Only the Founder can open subscriptions. Any Secretariat administrator can close them. Every change is audited.</p>
        {!data.providerConfigured && <p className="mt-2 border-l-2 border-ember pl-3 text-[0.875rem]" role="alert">The beehiiv key or publication ID is not configured on the server. Subscriptions cannot go through until the project owner adds them.</p>}
        {(data.open || data.isGateOwner) && <button type="button" disabled={busy} onClick={() => void toggle()} className="btn btn-line mt-3 min-h-[40px] px-3 text-[0.8125rem]">{data.open ? "Close subscriptions" : "Open subscriptions"}</button>}
        {(data.pending > 0 || data.failed > 0) && <p className="mt-3 text-[0.875rem]">{data.pending} waiting for beehiiv · {data.failed} did not go through</p>}
      </section>

      <section aria-labelledby="brief-check-title">
        <h2 id="brief-check-title" className="font-semibold">Monthly withdrawal check</h2>
        <p className="mt-1 max-w-prose text-[0.875rem] text-stone">Once a month, export the unsubscribed list from beehiiv and paste the addresses here. Matching consent records are marked as withdrawn. Nothing is deleted. Consent, access and deletion requests are handled by Sally, in the consent record and in beehiiv.</p>
        <p className="mt-2 text-[0.875rem]">{lastCheck ? <>Last check {fmt(lastCheck.checked_at)}, {lastCheck.withdrawals_recorded} recorded{daysSince !== null && daysSince > 31 ? <span className="font-semibold text-ember"> · overdue</span> : null}</> : "No check recorded yet."}</p>
        <label className="mt-3 block"><span className="field-label">Unsubscribed addresses from beehiiv</span><textarea className="field-input py-3" rows={5} value={list} onChange={(e) => setList(e.target.value)} placeholder="Paste the exported list or column of email addresses" /></label>
        <button type="button" disabled={busy || !list.trim()} onClick={() => void check()} className="btn btn-primary mt-3 min-h-[44px]">Record this month's check</button>
        {data.checks.length > 0 && <ol className="mt-4 space-y-1 text-[0.8125rem] text-stone">{data.checks.map((c) => <li key={c.checked_at}>{fmt(c.checked_at)} · {c.addresses_compared} compared · {c.withdrawals_recorded} recorded</li>)}</ol>}
      </section>

      <section className="border-t border-hairline pt-6">
        <h2 className="font-semibold">Issues</h2>
        <p className="mt-1 max-w-prose text-[0.875rem] text-stone">After each issue is sent from beehiiv, an editor adds the web copy. It goes to the editorial queue and appears in the archive at /newsletter once published.</p>
        <Link to="/contribute?kind=brief_issue" className="btn btn-line mt-3">Write an issue</Link>
      </section>
      {message && <p role="status" className="text-[0.9375rem]">{message}</p>}
    </div>
  );
}
