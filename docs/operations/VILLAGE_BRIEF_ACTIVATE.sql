-- The Village Brief: switch subscriptions on (beehiiv embedded form).
-- Run in the Lovable Cloud SQL editor, one step at a time, after a verified backup.
-- Authorised by the Founder & Chief Executive Officer on 1 December 2026.

-- STEP 1. Check what is already applied. Every column should say true before you continue.
SELECT
  to_regclass('public.partnership_enquiries') IS NOT NULL
    AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'partnership_enquiries' AND column_name = 'origin_recorded') AS migration_0013,
  to_regclass('public.lexicon_terms') IS NOT NULL AS migration_0014,
  to_regclass('public.newsletter_consents') IS NOT NULL AS migration_0015,
  to_regprocedure('public.village_brief_mode()') IS NOT NULL AS migration_0016;
-- Any false: open drizzle/migrations/ in the repository and run the matching file
-- (0013_distinguish_investment_enquiries.sql, 0014_playbook_lexicon.sql,
--  0015_village_brief.sql, 0016_village_brief_subscription_modes.sql), in that order,
-- skipping any that already show true. Then run STEP 1 again.

-- STEP 2. Make your account the only one that can open or change the mode.
-- Replace the address with the email you sign in to asebsociety.org with.
INSERT INTO public.village_brief_gate_owner (id, owner_id)
SELECT 1, id FROM auth.users WHERE email = 'YOUR-SIGN-IN-EMAIL@example.org'
ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, designated_at = now();
-- Expect "INSERT 0 1". "INSERT 0 0" means the email did not match an account.

-- STEP 3. Open subscriptions with beehiiv's embedded form.
-- (Or sign in and choose "beehiiv embedded form" in /editorial -> Village Brief.)
UPDATE public.platform_settings SET value = 'embedded', updated_at = now()
WHERE key = 'village_brief_subscriptions';
SELECT public.village_brief_mode();   -- should return: embedded

-- To close again at any time:
-- UPDATE public.platform_settings SET value = 'closed', updated_at = now() WHERE key = 'village_brief_subscriptions';
