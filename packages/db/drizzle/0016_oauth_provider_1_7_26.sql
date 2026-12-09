-- Better Auth OAuth provider 1.7.26. The four existing tables come from 0015.
-- Use apply-oauth-provider-1-7-26.sql for the supported starting states.
ALTER TABLE public.oauth_client
  ADD COLUMN client_discovery_id text,
  ADD COLUMN client_credentials_scopes text[] DEFAULT '{}',
  ADD COLUMN backchannel_logout_uri text,
  ADD COLUMN backchannel_logout_session_required boolean,
  ADD COLUMN application_type text,
  ADD COLUMN jwks text,
  ADD COLUMN jwks_uri text,
  ADD COLUMN dpop_bound_access_tokens boolean DEFAULT false;

CREATE TABLE public.oauth_resource (
  id text PRIMARY KEY,
  identifier text NOT NULL,
  name text NOT NULL,
  access_token_ttl integer,
  refresh_token_ttl integer,
  signing_algorithm text,
  signing_key_id text,
  allowed_scopes text[],
  custom_claims jsonb,
  dpop_bound_access_tokens_required boolean DEFAULT false,
  disabled boolean DEFAULT false,
  created_at timestamp,
  updated_at timestamp,
  policy_version integer DEFAULT 1,
  metadata jsonb,
  CONSTRAINT oauth_resource_identifier_unique UNIQUE (identifier)
);

CREATE TABLE public.oauth_client_resource (
  id text PRIMARY KEY,
  client_id text NOT NULL,
  resource_id text NOT NULL,
  metadata jsonb,
  created_at timestamp,
  CONSTRAINT oauth_client_resource_client_resource_key UNIQUE (client_id, resource_id),
  CONSTRAINT oauth_client_resource_client_id_oauth_client_client_id_fk
    FOREIGN KEY (client_id) REFERENCES public.oauth_client (client_id) ON DELETE CASCADE,
  CONSTRAINT oauth_client_resource_resource_id_oauth_resource_identifier_fk
    FOREIGN KEY (resource_id) REFERENCES public.oauth_resource (identifier) ON DELETE CASCADE
);

ALTER TABLE public.oauth_refresh_token
  ADD COLUMN authorization_code_id text,
  ADD COLUMN resources text[],
  ADD COLUMN requested_user_info_claims text[],
  ADD COLUMN rotated_at timestamp,
  ADD COLUMN rotation_replay_response text,
  ADD COLUMN rotation_replay_expires_at timestamp,
  ADD COLUMN confirmation jsonb;

ALTER TABLE public.oauth_access_token
  ADD COLUMN authorization_code_id text,
  ADD COLUMN resources text[],
  ADD COLUMN requested_user_info_claims text[],
  ADD COLUMN revoked timestamp,
  ADD COLUMN confirmation jsonb;

ALTER TABLE public.oauth_consent
  ADD COLUMN resources text[],
  ADD COLUMN requested_user_info_claims text[];

CREATE TABLE public.oauth_client_assertion (
  id text PRIMARY KEY,
  expires_at timestamp NOT NULL
);

CREATE INDEX oauth_client_user_id_idx ON public.oauth_client (user_id);
CREATE INDEX oauth_client_resource_resource_id_idx ON public.oauth_client_resource (resource_id);
CREATE INDEX oauth_refresh_token_client_id_idx ON public.oauth_refresh_token (client_id);
CREATE INDEX oauth_refresh_token_session_id_idx ON public.oauth_refresh_token (session_id);
CREATE INDEX oauth_refresh_token_user_id_idx ON public.oauth_refresh_token (user_id);
CREATE INDEX oauth_refresh_token_authorization_code_id_idx ON public.oauth_refresh_token (authorization_code_id);
CREATE INDEX oauth_access_token_client_id_idx ON public.oauth_access_token (client_id);
CREATE INDEX oauth_access_token_session_id_idx ON public.oauth_access_token (session_id);
CREATE INDEX oauth_access_token_user_id_idx ON public.oauth_access_token (user_id);
CREATE INDEX oauth_access_token_authorization_code_id_idx ON public.oauth_access_token (authorization_code_id);
CREATE INDEX oauth_access_token_refresh_id_idx ON public.oauth_access_token (refresh_id);
CREATE INDEX oauth_consent_client_id_idx ON public.oauth_consent (client_id);
CREATE INDEX oauth_consent_user_id_idx ON public.oauth_consent (user_id);
