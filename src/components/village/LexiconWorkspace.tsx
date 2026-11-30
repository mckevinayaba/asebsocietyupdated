import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router";
import { createLexiconVersion, getLexiconWorkspace, publishLexiconVersion, saveLexiconDraft, setLexiconChapters, setLexiconStatus, setLexiconSuggestions, type LexiconTermRow, type LexiconVersionRow } from "@/lib/community.functions";
import { lexiconStatusLabel, lexiconThemes } from "@/content/lexicon";

type Fields = Pick<LexiconVersionRow, "definition" | "explanation" | "example" | "why_it_matters" | "usage_note" | "references_list" | "related_concepts" | "change_note" | "editorial_note" | "based_on">;
const toFields = (v: LexiconVersionRow): Fields => ({ definition: v.definition, explanation: v.explanation, example: v.example, why_it_matters: v.why_it_matters, usage_note: v.usage_note, references_list: v.references_list, related_concepts: v.related_concepts, change_note: v.change_note, editorial_note: v.editorial_note, based_on: v.based_on });
const nextYear = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10); };

// The editors' Lexicon. Every action is checked again in the database (can_edit_content()), so
// this interface grants nothing by itself.
export function LexiconWorkspace() {
  const fetchWorkspace = useServerFn(getLexiconWorkspace);
  const queryClient = useQueryClient();
  const ws = useQuery({ queryKey: ["lexicon-workspace"], queryFn: () => fetchWorkspace(), retry: false });
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const publish = useServerFn(publishLexiconVersion);
  const setStatus = useServerFn(setLexiconStatus);
  const setGate = useServerFn(setLexiconSuggestions);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["lexicon-workspace"] });

  if (ws.isLoading) return <p className="mt-6 text-stone">Loading the Lexicon…</p>;
  const data = ws.data;
  if (!data || data.state === "not_provisioned") return <p className="mt-6 text-stone">The Lexicon needs migration 0014 to be applied.</p>;
  if (data.state === "forbidden") return <p className="mt-6 text-stone">The Lexicon is managed by editors.</p>;
  const latest = (termId: string) => data.versions.find((v) => v.term_id === termId);
  const theme = (t: LexiconTermRow) => data.concepts.find((c) => c.id === t.concept_id)?.theme ?? "";
  const awaiting = data.terms.filter((t) => t.published_version === null && latest(t.id)?.state === "ready");
  const term = data.terms.find((t) => t.id === selected) ?? null;

  const publishApproved = async () => {
    if (!window.confirm(`Publish ${awaiting.length} reviewed working references now? Each becomes public as a working reference with a review date in twelve months.`)) return;
    setMessage("");
    try {
      for (const t of awaiting) {
        await publish({ data: { termId: t.id, version: latest(t.id)!.version, expected: null } });
        await setStatus({ data: { termId: t.id, status: "working_reference", nextReview: nextYear() } });
      }
      setMessage(`${awaiting.length} terms published.`);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Publishing stopped. Check each term."); }
    await refresh();
  };

  return (
    <div className="mt-6 space-y-8">
      <section className="border border-hairline bg-ivory p-5" aria-labelledby="gate-title">
        <h2 id="gate-title" className="font-semibold">Member suggestions: {data.suggestionsOpen ? "open" : "closed"}</h2>
        <p className="mt-1 text-[0.875rem] text-stone">Keep closed until the Privacy Notice is approved and an Information Officer is appointed. While closed, the database refuses new suggestions from every route. Only Secretariat administrators can change this, and every change is audited.</p>
        <button type="button" className="btn btn-line mt-3 min-h-[40px] px-3 text-[0.8125rem]" onClick={async () => { if (!data.suggestionsOpen && !window.confirm("Open Lexicon suggestions? Confirm the Privacy Notice is approved and an Information Officer is appointed.")) return; setMessage(""); try { await setGate({ data: { open: !data.suggestionsOpen } }); await refresh(); } catch (e) { setMessage(e instanceof Error ? e.message : "Not allowed."); } }}>{data.suggestionsOpen ? "Close suggestions" : "Open suggestions"}</button>
      </section>

      {awaiting.length > 0 && (
        <section className="border-l-2 border-signal pl-4">
          <p className="text-[0.9375rem]"><strong>{awaiting.length}</strong> reviewed terms are ready and not yet published.</p>
          <button type="button" className="btn btn-primary mt-3 min-h-[44px]" onClick={() => void publishApproved()}>Publish the reviewed set</button>
        </section>
      )}
      {message && <p className="text-[0.9375rem]" role="status">{message}</p>}

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <nav aria-label="Lexicon terms" className="space-y-5">
          {lexiconThemes.map((th) => (
            <div key={th.key}>
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-umber">{th.label}</p>
              <ul className="mt-2 border-t border-hairline">
                {data.terms.filter((t) => theme(t) === th.key).map((t) => (
                  <li key={t.id}><button type="button" aria-current={selected === t.id} onClick={() => setSelected(t.id)} className={`flex w-full items-baseline justify-between gap-3 border-b border-hairline py-2.5 text-left ${selected === t.id ? "font-semibold" : ""}`}>
                    <span>{t.term}</span><span className="text-[0.75rem] text-stone">{lexiconStatusLabel[t.status]}{t.published_version ? ` · v${t.published_version} live` : ""} · v{latest(t.id)?.version} {latest(t.id)?.state}</span>
                  </button></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div>{term ? <TermEditor key={term.id} term={term} data={data} onChanged={refresh} /> : <p className="text-stone">Choose a term to review its versions.</p>}</div>
      </div>
    </div>
  );
}

type Ready = Extract<Awaited<ReturnType<typeof getLexiconWorkspace>>, { state: "ready" }>;

function TermEditor({ term, data, onChanged }: { term: LexiconTermRow; data: Ready; onChanged: () => Promise<void> | void }) {
  const versions = data.versions.filter((v) => v.term_id === term.id);
  const draft = versions.find((v) => v.state === "draft" || v.state === "ready");
  const published = versions.find((v) => v.state === "published");
  const [fields, setFields] = useState<Fields | null>(draft ? toFields(draft) : null);
  const [status, setStatusValue] = useState(term.status);
  const [review, setReview] = useState(term.next_review_on ?? "");
  const [chapters, setChapters] = useState<string[]>(data.links.filter((l) => l.term_id === term.id).map((l) => l.chapter_id));
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { setFields(draft ? toFields(draft) : null); }, [draft?.version]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = useServerFn(saveLexiconDraft);
  const create = useServerFn(createLexiconVersion);
  const publish = useServerFn(publishLexiconVersion);
  const setStatus = useServerFn(setLexiconStatus);
  const link = useServerFn(setLexiconChapters);
  const run = async (key: string, fn: () => Promise<unknown>) => { setBusy(key); setError(""); try { await fn(); await onChanged(); } catch (e) { setError(e instanceof Error ? e.message : "That action could not be completed."); } finally { setBusy(""); } };
  const field = (key: keyof Fields, label: string, rows = 3) => fields && (
    <label className="block"><span className="field-label">{label}</span><textarea className="field-input py-3" rows={rows} value={String(fields[key] ?? "")} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} /></label>
  );
  const accepted = data.suggestions.filter((s) => s.status === "accepted");
  return (
    <section className="space-y-6" aria-labelledby="term-title">
      <div>
        <h2 id="term-title" className="font-display text-[1.75rem]">{term.term}</h2>
        <p className="text-[0.875rem] text-stone">{lexiconStatusLabel[term.status]} · {term.published_version ? `version ${term.published_version} is public` : "not public"} · {term.status !== "draft" && term.published_version ? <Link to={`/playbook/lexicon/${term.slug}`} className="underline underline-offset-4">View public page</Link> : `/playbook/lexicon/${term.slug}`}</p>
      </div>
      {error && <p className="text-sm text-ember" role="alert">{error}</p>}

      {fields && draft ? (
        <div className="space-y-4 border border-hairline bg-ivory p-5">
          <p className="font-semibold">Version {draft.version} · {draft.state === "ready" ? "ready for publication" : "draft"}{published ? ` · version ${published.version} stays public until this is published` : ""}</p>
          {field("definition", "Working definition", 3)}
          {field("explanation", "In plain language", 3)}
          {field("example", "Practical example", 3)}
          {field("why_it_matters", "Why it matters", 2)}
          {field("usage_note", "Context and usage notes, including contextual variations", 3)}
          {field("change_note", "What changed in this version (public)", 2)}
          {field("editorial_note", "Editorial note (staff only, never public)", 2)}
          {accepted.length > 0 && (
            <fieldset><legend className="field-label">Credit accepted suggestions in this version</legend>
              {accepted.map((s) => <label key={s.id} className="flex gap-2 text-[0.9375rem]"><input type="checkbox" checked={fields.based_on.includes(s.id)} onChange={(e) => setFields({ ...fields, based_on: e.target.checked ? [...fields.based_on, s.id] : fields.based_on.filter((x) => x !== s.id) })} />{s.title}</label>)}
            </fieldset>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!!busy} className="btn btn-line min-h-[40px] px-3 text-[0.8125rem]" onClick={() => run("save", () => save({ data: { termId: term.id, version: draft.version, fields, ready: false } }))}>Save draft</button>
            <button type="button" disabled={!!busy} className="btn btn-line min-h-[40px] px-3 text-[0.8125rem]" onClick={() => run("ready", () => save({ data: { termId: term.id, version: draft.version, fields, ready: true } }))}>Mark ready for publication</button>
            <button type="button" disabled={!!busy || draft.state !== "ready"} className="btn btn-primary min-h-[40px] px-3 text-[0.8125rem]" onClick={() => { if (window.confirm(`Publish version ${draft.version} of ${term.term}?`)) void run("publish", () => publish({ data: { termId: term.id, version: draft.version, expected: term.published_version } })); }}>Publish version {draft.version}</button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={!!busy || !published} className="btn btn-line" onClick={() => run("new", () => create({ data: { termId: term.id, fields: { ...toFields(published!), change_note: "", editorial_note: "" } } }))}>Start a new version from the published text</button>
      )}

      <div className="grid gap-4 border-t border-hairline pt-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block"><span className="field-label">Status</span><select className="field-input" value={status} onChange={(e) => setStatusValue(e.target.value)}>{["draft", "working_reference", "under_review", "retired"].map((s) => <option key={s} value={s}>{lexiconStatusLabel[s]}</option>)}</select></label>
        <label className="block"><span className="field-label">Next review</span><input type="date" className="field-input" value={review} onChange={(e) => setReview(e.target.value)} /></label>
        <button type="button" disabled={!!busy} className="btn btn-line min-h-[44px]" onClick={() => run("status", () => setStatus({ data: { termId: term.id, status: status as "draft", nextReview: review || null } }))}>Save status</button>
      </div>
      <p className="text-[0.8125rem] text-stone">A term cannot leave draft until a version is published. Returning a term to draft hides it without deleting anything.</p>

      <fieldset className="border-t border-hairline pt-5"><legend className="field-label">Related Playbook chapters</legend>
        <div className="grid gap-1 sm:grid-cols-2">{data.chapters.map((c) => <label key={c.id} className="flex gap-2 text-[0.875rem]"><input type="checkbox" checked={chapters.includes(c.id)} onChange={(e) => setChapters(e.target.checked ? [...chapters, c.id] : chapters.filter((x) => x !== c.id))} />{c.title}</label>)}</div>
        <button type="button" disabled={!!busy} className="btn btn-line mt-3 min-h-[40px] px-3 text-[0.8125rem]" onClick={() => run("chapters", () => link({ data: { termId: term.id, chapterIds: chapters } }))}>Save chapter links</button>
      </fieldset>

      <section className="border-t border-hairline pt-5"><h3 className="font-semibold">Versions</h3>
        <ol className="mt-2 space-y-1 text-[0.875rem]">{versions.map((v) => <li key={v.version}>Version {v.version} · {v.state}{v.published_at ? ` · published ${new Date(v.published_at).toLocaleDateString("en-GB")}` : ""}{v.change_note ? ` · ${v.change_note}` : ""}</li>)}</ol>
      </section>
    </section>
  );
}
