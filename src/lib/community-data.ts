// Browser reads for public and community content. Uses the shared browser client, so row level
// security decides what each visitor sees: visitors get public live content, signed-in people
// also get community content and their own work.
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toBriefMode, type BriefMode } from "@/lib/brief/brief";
import { isMissingBackend, publicColumns, type Author, type ContentKind, type ContentRow, type Engagement } from "@/lib/community";
import { fieldRolesMissing, profileFieldRoles } from "@/lib/field-roles";

// The community tables are added by migration 0007. Until Lovable regenerates the database types,
// they are reached through an untyped view of the same client. Row level security is unchanged.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = () => supabase as unknown as SupabaseClient<any>;

export class BackendUnavailable extends Error {
  constructor() { super("The community service could not be reached. Please try again."); }
}

function check<T>(result: { data: T | null; error: { code?: string; message?: string } | null }): T {
  if (isMissingBackend(result.error)) throw new BackendUnavailable();
  if (result.error) throw new Error(result.error.message || "The request could not be completed.");
  return result.data as T;
}

export type FeedItem = ContentRow & { author?: Author | undefined; engagement?: Engagement | undefined };

async function decorate(rows: ContentRow[]): Promise<FeedItem[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [authors, engagement] = await Promise.all([
    db().rpc("content_authors", { ids }),
    db().rpc("content_engagement", { ids }),
  ]);
  const byAuthor = new Map((check<Author[]>(authors) ?? []).map((a) => [a.content_id, a]));
  const byEngagement = new Map((check<Engagement[]>(engagement) ?? []).map((e) => [e.content_id, { ...e, appreciations: Number(e.appreciations), useful: Number(e.useful), responses: Number(e.responses) }]));
  return rows.map((row) => ({ ...row, author: byAuthor.get(row.id), engagement: byEngagement.get(row.id) }));
}

export async function listLive(options: { kinds: ContentKind[]; limit?: number; category?: string; chapterId?: string; parentId?: string; featured?: boolean; country?: string }): Promise<FeedItem[]> {
  let query = db().from("content_items").select(publicColumns).in("kind", options.kinds).in("status", ["published", "scheduled"]).eq("hidden_by_moderator", false)
    .lte("published_at", new Date().toISOString()).order("published_at", { ascending: false }).limit(options.limit ?? 30);
  if (options.category) query = query.eq("voices_category", options.category);
  if (options.chapterId) query = query.eq("chapter_id", options.chapterId);
  if (options.parentId) query = query.eq("parent_id", options.parentId);
  else query = query.is("parent_id", null);
  if (options.featured) query = query.eq("featured", true);
  if (options.country) query = query.eq("country", options.country);
  return decorate(check<ContentRow[]>(await query) ?? []);
}

export async function getBySlug(slug: string): Promise<FeedItem | null> {
  const row = check<ContentRow | null>(await db().from("content_items").select(publicColumns).eq("slug", slug).maybeSingle());
  if (!row) return null;
  return (await decorate([row]))[0] ?? null;
}

export async function getById(id: string): Promise<FeedItem | null> {
  const row = check<ContentRow | null>(await db().from("content_items").select(publicColumns).eq("id", id).maybeSingle());
  return row ? (await decorate([row]))[0] ?? null : null;
}

export type Chapter = { id: string; slug: string; position: number; title: string; introduction: string; contribution_call: string; questions: string[]; status: string; current_version: number; updated_at: string };
export async function listChapters(): Promise<Chapter[]> {
  return check<Chapter[]>(await db().from("playbook_chapters").select("*").neq("status", "archived").order("position")) ?? [];
}
export async function getChapter(slug: string): Promise<{ chapter: Chapter; version: { version: number; body: string; note: string; created_at: string } | null } | null> {
  const chapter = check<Chapter | null>(await db().from("playbook_chapters").select("*").eq("slug", slug).maybeSingle());
  if (!chapter) return null;
  const version = check<{ version: number; body: string; note: string; created_at: string } | null>(await db().from("playbook_chapter_versions").select("version,body,note,created_at").eq("chapter_id", chapter.id).eq("published", true).order("version", { ascending: false }).limit(1).maybeSingle());
  return { chapter, version };
}

export type Category = { key: string; name: string; description: string; position: number; active: boolean };
export async function listCategories(): Promise<Category[]> {
  return check<Category[]>(await db().from("voices_categories").select("*").eq("active", true).order("position")) ?? [];
}

export async function communityMode(): Promise<"pre_moderated" | "automated"> {
  const result = await db().rpc("community_mode");
  return check<string>(result) === "automated" ? "automated" : "pre_moderated";
}

export type PublicProfile = { id: string; name: string; headline: string; primary_role: string; field_roles: string[]; organisation: string; country: string; countries_of_operation: string[]; expertise: string[]; bio: string; links: string[] };
export async function publicProfiles(options: { ids?: string[]; search?: string; limit?: number; role?: string } = {}): Promise<PublicProfile[]> {
  const args = { ids: options.ids ?? null, search: options.search || null, max_rows: options.limit ?? 40 };
  let result = await db().rpc("public_profiles", options.role ? { ...args, field_role: options.role } : args);
  // Before migration 0018 the directory cannot filter by role in the database. Filter by main role.
  let byMainRole = false;
  if (options.role && fieldRolesMissing(result.error)) { result = await db().rpc("public_profiles", args); byMainRole = true; }
  const rows = (check<PublicProfile[]>(result) ?? []).map((p) => ({ ...p, field_roles: profileFieldRoles(p) }));
  return byMainRole ? rows.filter((p) => p.primary_role === options.role) : rows;
}
export async function profileContent(profileId: string): Promise<FeedItem[]> {
  const ids = check<string[]>(await db().rpc("profile_content", { profile: profileId, max_rows: 40 })) ?? [];
  if (!ids.length) return [];
  const rows = check<ContentRow[]>(await db().from("content_items").select(publicColumns).in("id", ids).order("published_at", { ascending: false })) ?? [];
  return decorate(rows);
}
export async function followerCount(profileId: string): Promise<number> {
  return Number(check<number>(await db().rpc("follower_count", { profile_id: profileId })) ?? 0);
}

// Signed URLs for private photographs. Row level security on storage decides whether one can
// be created: owners and staff always, others only once a live public item uses the file.
export async function mediaUrls(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { data, error } = await supabase.storage.from("community-media").createSignedUrls(paths, 60 * 60 * 6);
  if (error || !data) return {};
  return Object.fromEntries(data.filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl as string]));
}

// ---- The Lexicon (migration 0014). Public projections only: published working references. ----
export type LexiconReference = { label: string; href?: string; note?: string };
export type LexiconTerm = {
  slug: string; term: string; concept: string; theme: string; language: string; status: string; version: number;
  definition: string; explanation: string; example: string; why_it_matters: string; usage_note: string;
  references_list: LexiconReference[]; related_concepts: string[]; published_at: string | null;
  last_reviewed_on: string | null; next_review_on: string | null; chapters: string[];
};
export type LexiconHistoryEntry = { version: number; definition: string; change_note: string; published_at: string | null; current: boolean };
export type LexiconCredit = { display_name: string; profile_id: string | null };

// Before migration 0014 is applied the projection does not exist. Treat that as "nothing is
// published" so the Lexicon shows its honest empty state rather than an error.
const notProvisioned = (error: { code?: string } | null) => error?.code === "PGRST202" || error?.code === "42883";
export async function listLexicon(language: "en" | "fr" | "pt" = "en"): Promise<LexiconTerm[]> {
  const result = await db().rpc("lexicon_public_terms", { p_language: language });
  if (notProvisioned(result.error)) return [];
  return check<LexiconTerm[]>(result) ?? [];
}
export async function lexiconHistory(slug: string): Promise<LexiconHistoryEntry[]> {
  return check<LexiconHistoryEntry[]>(await db().rpc("lexicon_public_history", { p_slug: slug })) ?? [];
}
export async function lexiconCredits(slug: string): Promise<LexiconCredit[]> {
  return check<LexiconCredit[]>(await db().rpc("lexicon_public_credits", { p_slug: slug })) ?? [];
}
export async function lexiconSuggestionsOpen(): Promise<boolean> {
  const result = await db().rpc("lexicon_suggestions_open");
  if (result.error) return false;
  return result.data === true;
}

// Whether Village Brief subscriptions are open (migration 0015). Closed whenever it cannot be read,
// including before the migration is applied.
export async function villageBriefOpen(): Promise<boolean> {
  return (await villageBriefMode()) !== "closed";
}

// How readers subscribe (migration 0016). Before 0016 is applied, an open gate from 0015 means the
// native form. Anything that cannot be read is closed.
export async function villageBriefMode(): Promise<BriefMode> {
  const result = await db().rpc("village_brief_mode");
  if (!result.error) return toBriefMode(result.data);
  const legacy = await db().rpc("village_brief_open");
  return !legacy.error && legacy.data === true ? "native" : "closed";
}
