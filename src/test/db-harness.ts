// Shared PGlite harness: applies every migration in drizzle/migrations to an in-memory PostgreSQL
// with a minimal stand-in for the Supabase auth schema, API roles and default privileges.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

export type Db = PGlite;

// Applies every migration, or only those before `stopBefore` (for example "0013") so a test can
// write rows that exist before a migration, then call applyRemaining().
export async function createDatabase(options: { stopBefore?: string } = {}): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(`
    CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE SCHEMA auth;
    GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
    CREATE TABLE auth.users (id uuid PRIMARY KEY, email text, email_confirmed_at timestamptz, created_at timestamptz DEFAULT now(), last_sign_in_at timestamptz, raw_user_meta_data jsonb DEFAULT '{}');
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.uid', true), '')::uuid $$;
    GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
    -- Minimal stand-in for Supabase Storage.
    CREATE SCHEMA storage;
    GRANT USAGE ON SCHEMA storage TO anon, authenticated, service_role;
    CREATE TABLE storage.buckets (id text PRIMARY KEY, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    CREATE TABLE storage.objects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), bucket_id text REFERENCES storage.buckets(id), name text, owner uuid DEFAULT auth.uid());
    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    GRANT SELECT, INSERT, DELETE ON storage.objects TO anon, authenticated;
    CREATE FUNCTION storage.foldername(name text) RETURNS text[] LANGUAGE sql IMMUTABLE AS $$ SELECT (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    GRANT EXECUTE ON FUNCTION storage.foldername(text) TO anon, authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
  `);
  // In Lovable Cloud the community-media bucket is created with the storage tool rather than by
  // migration 0008, with these settings. The harness creates it the same way before 0008 runs.
  await db.exec(`INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES ('community-media', 'community-media', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])`);
  const dir = path.resolve(__dirname, "../../drizzle/migrations");
  for (const file of migrationFiles()) {
    if (options.stopBefore && file >= options.stopBefore) break;
    await db.exec(readFileSync(path.join(dir, file), "utf8"));
  }
  return db;
}

function migrationFiles(): string[] {
  const dir = path.resolve(__dirname, "../../drizzle/migrations");
  return readdirSync(dir).filter((name) => name.endsWith(".sql")).sort();
}

export async function applyRemaining(db: PGlite, from: string) {
  const dir = path.resolve(__dirname, "../../drizzle/migrations");
  for (const file of migrationFiles().filter((f) => f >= from)) await db.exec(readFileSync(path.join(dir, file), "utf8"));
}

export async function asRole(db: PGlite, role: "anon" | "authenticated", uid: string, sql: string) {
  await db.exec(`RESET ROLE; SELECT set_config('request.uid', '${uid}', false); SET ROLE ${role};`);
  try {
    const result = await db.query<Record<string, unknown>>(sql);
    return { rows: result.rows, error: null as string | null };
  } catch (error) {
    return { rows: [] as Record<string, unknown>[], error: (error as Error).message };
  } finally {
    await db.exec("RESET ROLE");
  }
}

// The trusted server: the service role, with no signed-in user.
export async function asService(db: PGlite, sql: string) {
  await db.exec(`RESET ROLE; SELECT set_config('request.uid', '', false); SET ROLE service_role;`);
  try {
    const result = await db.query<Record<string, unknown>>(sql);
    return { rows: result.rows, error: null as string | null };
  } catch (error) {
    return { rows: [] as Record<string, unknown>[], error: (error as Error).message };
  } finally {
    await db.exec("RESET ROLE");
  }
}
