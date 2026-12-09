import { index, pgTable, unique } from "drizzle-orm/pg-core";

export const userRoleEnum = ["user", "admin"] as const;
export type UserRole = (typeof userRoleEnum)[number];

export const user = pgTable("user", (t) => ({
  id: t.text().primaryKey(),
  name: t.text().notNull(),
  email: t.text().notNull().unique(),
  emailVerified: t.boolean().notNull(),
  image: t.text(),
  role: t.text().$type<UserRole>().notNull().default("user"),
  createdAt: t.timestamp().notNull(),
  updatedAt: t.timestamp().notNull(),
}));

export const session = pgTable("session", (t) => ({
  id: t.text().primaryKey(),
  expiresAt: t.timestamp().notNull(),
  token: t.text().notNull().unique(),
  createdAt: t.timestamp().notNull(),
  updatedAt: t.timestamp().notNull(),
  ipAddress: t.text(),
  userAgent: t.text(),
  userId: t
    .text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
}));

export const account = pgTable("account", (t) => ({
  id: t.text().primaryKey(),
  accountId: t.text().notNull(),
  providerId: t.text().notNull(),
  userId: t
    .text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: t.text(),
  refreshToken: t.text(),
  idToken: t.text(),
  accessTokenExpiresAt: t.timestamp(),
  refreshTokenExpiresAt: t.timestamp(),
  scope: t.text(),
  password: t.text(),
  createdAt: t.timestamp().notNull(),
  updatedAt: t.timestamp().notNull(),
}));

export const verification = pgTable("verification", (t) => ({
  id: t.text().primaryKey(),
  identifier: t.text().notNull(),
  value: t.text().notNull(),
  expiresAt: t.timestamp().notNull(),
  createdAt: t.timestamp(),
  updatedAt: t.timestamp(),
}));

// The 1.7.26 OAuth provider backs the remote MCP endpoint. Retain the legacy
// public/type columns so the 1.6.17 Worker can keep using this database.
export const oauthClient = pgTable(
  "oauth_client",
  (t) => ({
    id: t.text().primaryKey(),
    clientId: t.text().notNull().unique(),
    clientSecret: t.text(),
    clientDiscoveryId: t.text(),
    disabled: t.boolean().default(false),
    skipConsent: t.boolean(),
    enableEndSession: t.boolean(),
    subjectType: t.text(),
    scopes: t.text().array(),
    clientCredentialsScopes: t.text().array().default([]),
    userId: t.text().references(() => user.id, { onDelete: "cascade" }),
    createdAt: t.timestamp(),
    updatedAt: t.timestamp(),
    name: t.text(),
    uri: t.text(),
    icon: t.text(),
    contacts: t.text().array(),
    tos: t.text(),
    policy: t.text(),
    softwareId: t.text(),
    softwareVersion: t.text(),
    softwareStatement: t.text(),
    redirectUris: t.text().array().notNull(),
    postLogoutRedirectUris: t.text().array(),
    backchannelLogoutUri: t.text(),
    backchannelLogoutSessionRequired: t.boolean(),
    tokenEndpointAuthMethod: t.text(),
    applicationType: t.text(),
    jwks: t.text(),
    jwksUri: t.text(),
    grantTypes: t.text().array(),
    responseTypes: t.text().array(),
    public: t.boolean(),
    type: t.text(),
    requirePKCE: t.boolean(),
    dpopBoundAccessTokens: t.boolean().default(false),
    referenceId: t.text(),
    metadata: t.jsonb(),
  }),
  (t) => [index("oauth_client_user_id_idx").on(t.userId)],
);

export const oauthResource = pgTable("oauth_resource", (t) => ({
  id: t.text().primaryKey(),
  identifier: t.text().notNull().unique(),
  name: t.text().notNull(),
  accessTokenTtl: t.integer(),
  refreshTokenTtl: t.integer(),
  signingAlgorithm: t.text(),
  signingKeyId: t.text(),
  allowedScopes: t.text().array(),
  customClaims: t.jsonb(),
  dpopBoundAccessTokensRequired: t.boolean().default(false),
  disabled: t.boolean().default(false),
  createdAt: t.timestamp(),
  updatedAt: t.timestamp(),
  policyVersion: t.integer().default(1),
  metadata: t.jsonb(),
}));

export const oauthClientResource = pgTable(
  "oauth_client_resource",
  (t) => ({
    id: t.text().primaryKey(),
    clientId: t
      .text()
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    resourceId: t
      .text()
      .notNull()
      .references(() => oauthResource.identifier, { onDelete: "cascade" }),
    metadata: t.jsonb(),
    createdAt: t.timestamp(),
  }),
  (t) => [
    unique("oauth_client_resource_client_resource_key").on(
      t.clientId,
      t.resourceId,
    ),
    index("oauth_client_resource_resource_id_idx").on(t.resourceId),
  ],
);

export const oauthRefreshToken = pgTable(
  "oauth_refresh_token",
  (t) => ({
    id: t.text().primaryKey(),
    token: t.text().notNull().unique(),
    clientId: t
      .text()
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    sessionId: t.text().references(() => session.id, { onDelete: "set null" }),
    userId: t
      .text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    referenceId: t.text(),
    authorizationCodeId: t.text(),
    resources: t.text().array(),
    requestedUserInfoClaims: t.text().array(),
    expiresAt: t.timestamp().notNull(),
    createdAt: t.timestamp().notNull(),
    revoked: t.timestamp(),
    rotatedAt: t.timestamp(),
    rotationReplayResponse: t.text(),
    rotationReplayExpiresAt: t.timestamp(),
    authTime: t.timestamp(),
    confirmation: t.jsonb(),
    scopes: t.text().array().notNull(),
  }),
  (t) => [
    index("oauth_refresh_token_client_id_idx").on(t.clientId),
    index("oauth_refresh_token_session_id_idx").on(t.sessionId),
    index("oauth_refresh_token_user_id_idx").on(t.userId),
    index("oauth_refresh_token_authorization_code_id_idx").on(
      t.authorizationCodeId,
    ),
  ],
);

export const oauthAccessToken = pgTable(
  "oauth_access_token",
  (t) => ({
    id: t.text().primaryKey(),
    token: t.text().notNull().unique(),
    clientId: t
      .text()
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    sessionId: t.text().references(() => session.id, { onDelete: "set null" }),
    userId: t.text().references(() => user.id, { onDelete: "cascade" }),
    referenceId: t.text(),
    authorizationCodeId: t.text(),
    resources: t.text().array(),
    requestedUserInfoClaims: t.text().array(),
    refreshId: t
      .text()
      .references(() => oauthRefreshToken.id, { onDelete: "cascade" }),
    expiresAt: t.timestamp().notNull(),
    createdAt: t.timestamp().notNull(),
    revoked: t.timestamp(),
    confirmation: t.jsonb(),
    scopes: t.text().array().notNull(),
  }),
  (t) => [
    index("oauth_access_token_client_id_idx").on(t.clientId),
    index("oauth_access_token_session_id_idx").on(t.sessionId),
    index("oauth_access_token_user_id_idx").on(t.userId),
    index("oauth_access_token_authorization_code_id_idx").on(
      t.authorizationCodeId,
    ),
    index("oauth_access_token_refresh_id_idx").on(t.refreshId),
  ],
);

export const oauthConsent = pgTable(
  "oauth_consent",
  (t) => ({
    id: t.text().primaryKey(),
    clientId: t
      .text()
      .notNull()
      .references(() => oauthClient.clientId, { onDelete: "cascade" }),
    userId: t.text().references(() => user.id, { onDelete: "cascade" }),
    referenceId: t.text(),
    resources: t.text().array(),
    requestedUserInfoClaims: t.text().array(),
    scopes: t.text().array().notNull(),
    createdAt: t.timestamp().notNull(),
    updatedAt: t.timestamp().notNull(),
  }),
  (t) => [
    index("oauth_consent_client_id_idx").on(t.clientId),
    index("oauth_consent_user_id_idx").on(t.userId),
  ],
);

export const oauthClientAssertion = pgTable("oauth_client_assertion", (t) => ({
  id: t.text().primaryKey(),
  expiresAt: t.timestamp().notNull(),
}));
