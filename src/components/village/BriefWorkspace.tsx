import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router";
import { getBriefWorkspace, recordBriefWithdrawals, setBriefMode } from "@/lib/brief.functions";
import { briefChannels, type BriefMode } from "@/lib/brief/brief";

const modeLabel: Record<BriefMode, string> = { closed: "Closed", embedded: "beehiiv embedded form", hosted: "beehiiv hosted page", native: "Society form through the beehiiv API" };

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// The Secretariat's Village Brief tools. Every action is checked again in the database, so this
// interface grants nothing by itself. It never lists subscriber addresses.
export function BriefWorkspace() {
  const fetchWorkspace = useServerFn(getBriefWorkspace);
  const setMode = useServerFn(setBriefMode);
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

  const choose = async (mode: BriefMode) => {
    if (mode !== "closed" && !window.confirm(`Open Village Brief subscriptions using the ${modeLabel[mode]}? Confirm that the Privacy Notice is approved and published, and that an Information Officer is appointed.`)) return;
    setBusy(true); setMessage("");
    try { await setMode({ data: { mode } }); await refresh(); } catch (e) { setMessage(e instanceof Error ? e.message : "Not allowed."); } finally { setBusy(false); }
  };
  // What each mode still needs before readers would see a form.
  const notice = briefChannels.privacyNoticePath ? [] : ["the Privacy Notice address"];
  const missing: Record<BriefMode, string[]> = {
    closed: [],
    embedded: notice,
    hosted: [...notice, ...(briefChannels.hostedUrl ? [] : ["beehiiv's hosted subscribe page address"])],
    native: [...notice, ...(data.providerConfigured ? [] : ["the beehiiv API key and publication ID"])],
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
        <h2 id="brief-gate-title" className="font-semibold">Subscriptions: {modeLabel[data.mode]}</h2>
        <p className="mt-1 text-[0.875rem] text-stone">Keep closed until the Privacy Notice is approved and an Information Officer is appointed. While closed, no form is shown, beehiiv's script is not loaded and no address is collected. Only the Founder can open subscriptions, in any mode. Any Secretariat administrator can close them. Every change is audited. beehiiv holds the subscriber list in every mode, so changing mode never asks readers to subscribe again.</p>
        {missing[data.mode].length > 0 && <p className="mt-2 border-l-2 border-ember pl-3 text-[0.875rem]" role="alert">Readers see "not open yet" until {missing[data.mode].join(" and ")} {missing[data.mode].length > 1 ? "are" : "is"} added.</p>}
        <fieldset className="mt-4" disabled={busy}>
          <legend className="field-label">How readers subscribe</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(["closed", "embedded", "hosted", "native"] as BriefMode[]).filter((m) => m === "closed" || data.isGateOwner).map((m) => (
              <button key={m} type="button" aria-pressed={data.mode === m} onClick={() => void choose(m)} className={`btn min-h-[44px] justify-start px-3 text-left text-[0.875rem] ${data.mode === m ? "btn-primary" : "btn-line"}`}>
                {modeLabel[m]}{missing[m].length > 0 && m !== "closed" ? " (not ready)" : ""}
              </button>
            ))}
          </div>
          {!data.isGateOwner && <p className="mt-2 text-[0.8125rem] text-stone">Only the Founder's account sees the options that open subscriptions.</p>}
        </fieldset>
        {data.mode === "native" && (data.pending > 0 || data.failed > 0) && <p className="mt-3 text-[0.875rem]">{data.pending} waiting for beehiiv · {data.failed} did not go through</p>}
      </section>

      <section aria-labelledby="brief-check-title">
        <h2 id="brief-check-title" className="font-semibold">Monthly withdrawal check</h2>
        <p className="mt-1 max-w-prose text-[0.875rem] text-stone">This check covers subscriptions made through the Society's own form (native mode). beehiiv keeps the consent evidence for the embedded and hosted forms. Once a month, export the unsubscribed list from beehiiv and paste the addresses here. Matching consent records are marked as withdrawn. Nothing is deleted. Consent, access and deletion requests are handled by Sally, in the consent record and in beehiiv.</p>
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
