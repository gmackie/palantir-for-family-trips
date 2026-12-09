-- Run with psql -X --file=packages/db/scripts/apply-oauth-provider-1-7-26.sql
-- after verifying the destination and obtaining the migration owner's approval.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path = public, pg_catalog;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '2min';
SELECT pg_catalog.pg_advisory_xact_lock(1660630159, 17);

DO $check$
DECLARE
  legacy_count integer;
BEGIN
  IF pg_catalog.to_regclass('public."user"') IS NULL
    OR pg_catalog.to_regclass('public.session') IS NULL
    OR pg_catalog.to_regclass('public.account') IS NULL
    OR pg_catalog.to_regclass('public.verification') IS NULL
  THEN
    RAISE EXCEPTION 'The four base Better Auth tables must already exist';
  END IF;

  SELECT count(*) INTO legacy_count
  FROM pg_catalog.unnest(ARRAY[
    'public.oauth_client',
    'public.oauth_refresh_token',
    'public.oauth_access_token',
    'public.oauth_consent'
  ]) AS names(name)
  WHERE pg_catalog.to_regclass(name) IS NOT NULL;

  IF legacy_count NOT IN (0, 4)
    OR pg_catalog.to_regclass('public.oauth_resource') IS NOT NULL
    OR pg_catalog.to_regclass('public.oauth_client_resource') IS NOT NULL
    OR pg_catalog.to_regclass('public.oauth_client_assertion') IS NOT NULL
  THEN
    RAISE EXCEPTION 'Expected no OAuth tables or the four 0015 tables only; inspect schema before proceeding';
  END IF;
END
$check$;

SELECT pg_catalog.to_regclass('public.oauth_client') IS NULL AS needs_0015 \gset
\if :needs_0015
\ir ../drizzle/0015_oauth_provider.sql
\endif
\ir ../drizzle/0016_oauth_provider_1_7_26.sql
COMMIT;
