import { betterAuth } from 'better-auth';
import { Pool } from 'pg';
import type { AppConfig } from '@/config/app-config';
import type { Mailer } from '@/shared/application/mailer';
import { confirmationMail, existingAccountMail, passwordResetMail } from './auth-mails';

const MAIL_LIMIT = { window: 60, max: 5 };
const LINK_LIFETIME_SECONDS = 60 * 60;

const timestamps = { createdAt: 'created_at', updatedAt: 'updated_at' };

export function createAuth(
  { authUrl, authSecret, webOrigin, databaseUrl }: AppConfig,
  mailer: Mailer,
) {
  return betterAuth({
    baseURL: authUrl,
    secret: authSecret,
    trustedOrigins: [webOrigin],
    database: new Pool({ connectionString: databaseUrl }),
    advanced: {
      database: { generateId: () => crypto.randomUUID() },
      // Waiting for the mail server would tell, by the response time, which emails have an account.
      backgroundTasks: { handler: (task) => void task },
    },
    rateLimit: { customRules: { '/sign-up/email': MAIL_LIMIT, '/sign-in/email': MAIL_LIMIT } },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      onExistingUserSignUp: ({ user }) =>
        mailer.send(existingAccountMail(user.email, `${webOrigin}/mot-de-passe-oublie`)),
      resetPasswordTokenExpiresIn: LINK_LIFETIME_SECONDS,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: ({ user, url }) =>
        mailer.send(
          passwordResetMail(user.email, withCallback(url, `${webOrigin}/nouveau-mot-de-passe`)),
        ),
    },
    emailVerification: {
      sendOnSignIn: true,
      expiresIn: LINK_LIFETIME_SECONDS,
      // No session from the link alone: only the person who chose the password gets in.
      autoSignInAfterVerification: false,
      sendVerificationEmail: ({ user, url }) =>
        mailer.send(
          confirmationMail(user.email, withCallback(url, `${webOrigin}/connexion?confirmation=1`)),
        ),
    },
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

function withCallback(url: string, callbackUrl: string): string {
  const link = new URL(url);
  link.searchParams.set('callbackURL', callbackUrl);
  return link.href;
}

export type Auth = ReturnType<typeof createAuth>;
