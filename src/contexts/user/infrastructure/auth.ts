import { betterAuth } from 'better-auth';
import { Pool } from 'pg';
import type { AppConfig } from '@/config/app-config';

const timestamps = { createdAt: 'created_at', updatedAt: 'updated_at' };

export function createAuth({ authUrl, authSecret, webOrigin, databaseUrl }: AppConfig) {
  return betterAuth({
    baseURL: authUrl,
    secret: authSecret,
    trustedOrigins: [webOrigin],
    database: new Pool({ connectionString: databaseUrl }),
    advanced: { database: { generateId: () => crypto.randomUUID() } },
    emailAndPassword: { enabled: true },
    user: {
      modelName: 'users',
      fields: { emailVerified: 'email_verified', ...timestamps },
      additionalFields: {
        // `input: false`: otherwise anyone could sign up into someone else's wedding.
        weddingId: { type: 'string', required: false, input: false, fieldName: 'wedding_id' },
      },
    },
    session: {
      modelName: 'sessions',
      fields: {
        userId: 'user_id',
        expiresAt: 'expires_at',
        ipAddress: 'ip_address',
        userAgent: 'user_agent',
        ...timestamps,
      },
    },
    account: {
      modelName: 'accounts',
      fields: {
        userId: 'user_id',
        accountId: 'account_id',
        providerId: 'provider_id',
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
        idToken: 'id_token',
        accessTokenExpiresAt: 'access_token_expires_at',
        refreshTokenExpiresAt: 'refresh_token_expires_at',
        ...timestamps,
      },
    },
    verification: {
      modelName: 'verifications',
      fields: { expiresAt: 'expires_at', ...timestamps },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
